const Gig = require("../models/gigsModel");

exports.createResponse = async (req, res, next) => {
  const note = typeof req.body.note === "string" ? req.body.note.trim() : "";
  const demoUrl = typeof req.body.demoUrl === "string" ? req.body.demoUrl.trim() : "";
  if (!note || note.length > 500) {
    return res.status(400).json({ message: "Enter a note of 1 to 500 characters." });
  }
  if (req.body.demoUrl != null && typeof req.body.demoUrl !== "string") {
    return res.status(400).json({ message: "Enter a valid HTTPS demo link." });
  }
  if (demoUrl) {
    try {
      const url = new URL(demoUrl);
      if (demoUrl.length > 2048 || url.protocol !== "https:" || url.username || url.password) {
        return res.status(400).json({ message: "Enter a valid HTTPS demo link." });
      }
    } catch {
      return res.status(400).json({ message: "Enter a valid HTTPS demo link." });
    }
  }

  try {
    const result = await Gig.addResponse(req.params.id, req.musicianId, note, demoUrl || null);
    return res.status(result.status).json({ message: result.message });
  } catch (error) {
    if (error.code === "ER_DUP_ENTRY") {
      return res.status(409).json({ message: "You already responded to this gig." });
    }
    return next(error);
  }
};

exports.listResponses = async (req, res, next) => {
  try {
    const responses = await Gig.listResponses(req.params.id, req.musicianId);
    if (responses === null) {
      return res.status(404).json({ message: "No gig owned by your local profile was found." });
    }
    return res.json(responses);
  } catch (error) {
    return next(error);
  }
};
