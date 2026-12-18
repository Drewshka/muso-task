const crypto = require("crypto");
const express = require("express");
const rateLimit = require("express-rate-limit");
const nodemailer = require("nodemailer");

// Use the same knex setup your models use. Copy the import line from the
// top of server/models/gigsModel.js if it differs from this one.
const knex = require("knex")(require("../knexfile").development);

const router = express.Router();

const CODE_TTL_MS = 10 * 60 * 1000;
const MAX_ATTEMPTS = 5;

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST || "127.0.0.1",
  port: Number(process.env.SMTP_PORT) || 1025,
  secure: false,
  ignoreTLS: process.env.NODE_ENV !== "production",
});

const requestLimiter = rateLimit({ windowMs: 15 * 60 * 1000, max: 5 });
const verifyLimiter = rateLimit({ windowMs: 15 * 60 * 1000, max: 15 });

function normalizeEmail(value) {
  if (typeof value !== "string") return null;
  const email = value.trim().toLowerCase();
  return email.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
    ? email
    : null;
}

function hashCode(email, code) {
  return crypto
    .createHmac("sha256", process.env.SESSION_SECRET)
    .update(`${email}:${code}`)
    .digest("hex");
}

// 1. Send a code. The response is identical whether or not the email exists.
router.post("/request", requestLimiter, async (req, res, next) => {
  const email = normalizeEmail(req.body.email);
  if (!email) {
    return res.status(400).json({ message: "Enter a valid email address." });
  }

  try {
    const user = await knex("users")
      .whereRaw("LOWER(email) = ?", [email])
      .first();

    if (user) {
      const code = String(crypto.randomInt(0, 1000000)).padStart(6, "0");

      // Invalidate any earlier unused codes for this email.
      await knex("login_codes")
        .where({ email })
        .whereNull("consumed_at")
        .update({ consumed_at: new Date() });

      await knex("login_codes").insert({
        email,
        code_hash: hashCode(email, code),
        expires_at: new Date(Date.now() + CODE_TTL_MS),
      });

      try {
        await transporter.sendMail({
          from: "Muso-task <no-reply@muso-task.local>",
          to: email,
          subject: "Your Muso-task sign-in code",
          text: `Your sign-in code is ${code}. It expires in 10 minutes.\n\nIf you didn't request this, you can ignore this email.`,
        });
      } catch (mailError) {
        console.error("Could not send sign-in email:", mailError.message);
      }
    }

    return res.json({
      message:
        "If that email belongs to a Muso-task profile, a sign-in code is on its way.",
    });
  } catch (error) {
    return next(error);
  }
});

// 2. Verify the code and start a session.
router.post("/verify", verifyLimiter, async (req, res, next) => {
  const fail = () =>
    res.status(401).json({ message: "That code is invalid or has expired." });

  const email = normalizeEmail(req.body.email);
  const code = String(req.body.code || "").trim();
  if (!email || !/^\d{6}$/.test(code)) return fail();

  try {
    const row = await knex("login_codes")
      .where({ email })
      .whereNull("consumed_at")
      .orderBy("id", "desc")
      .first();

    if (
      !row ||
      new Date(row.expires_at) < new Date() ||
      row.attempts >= MAX_ATTEMPTS
    ) {
      return fail();
    }

    const matches = crypto.timingSafeEqual(
      Buffer.from(row.code_hash, "hex"),
      Buffer.from(hashCode(email, code), "hex"),
    );

    if (!matches) {
      await knex("login_codes").where({ id: row.id }).increment("attempts", 1);
      return fail();
    }

    // Single use: only one request can consume the code.
    const consumed = await knex("login_codes")
      .where({ id: row.id })
      .whereNull("consumed_at")
      .update({ consumed_at: new Date() });
    if (!consumed) return fail();

    const user = await knex("users")
      .whereRaw("LOWER(email) = ?", [email])
      .first();
    if (!user) return fail();

    // New session ID on login prevents session fixation.
    return req.session.regenerate((regenError) => {
      if (regenError) return next(regenError);
      req.session.userId = user.id;
      return req.session.save((saveError) =>
        saveError
          ? next(saveError)
          : res.json({ user: { id: user.id, name: user.name } }),
      );
    });
  } catch (error) {
    return next(error);
  }
});

// 3. Who is signed in?
router.get("/me", async (req, res, next) => {
  if (!req.session.userId) return res.json({ user: null });
  try {
    const user = await knex("users")
      .where({ id: req.session.userId })
      .first("id", "name");
    return res.json({ user: user || null });
  } catch (error) {
    return next(error);
  }
});

// 4. Sign out.
router.post("/logout", (req, res) => {
  req.session.destroy(() => {
    res.clearCookie("connect.sid");
    res.sendStatus(204);
  });
});

module.exports = router;
