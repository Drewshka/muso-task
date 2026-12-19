const User = require("../models/usersModel");
const Gig = require("../models/usersModel");

function prepareProfileFields(body) {
  const profile = { ...body };

  if (body.profile_photo_url !== undefined) {
    const url = body.profile_photo_url;

    if (url === null || url === "") {
      profile.profile_photo_url = null;
    } else {
      try {
        if (
          typeof url !== "string" ||
          url.length > 2048 ||
          new URL(url).protocol !== "https:"
        ) {
          return null;
        }
      } catch {
        return null;
      }

      profile.profile_photo_url = url;
    }
  }

  if (body.music_genres !== undefined) {
    const genres = body.music_genres;

    if (
      !Array.isArray(genres) ||
      genres.length > 4 ||
      genres.some(
        (genre) =>
          typeof genre !== "string" ||
          !genre.trim() ||
          genre.trim().length > 40,
      )
    ) {
      return null;
    }

    profile.music_genres = JSON.stringify([
      ...new Set(genres.map((genre) => genre.trim())),
    ]);
  }

  return profile;
}

exports.listUsers = async (req, res) => {
  const result = await User.getAllUsers();
  res.json(result);
};

exports.listGigs = async (req, res) => {
  const result = await Gig.getAllGigs();
  res.json(result);
};

exports.postUser = async (req, res, next) => {
  const profile = prepareProfileFields(req.body);
  if (!profile) {
    return res.status(400).json({
      message: "Use an HTTPS photo URL and select up to four genres.",
    });
  }
  if (
    !req.body.name ||
    !req.body.address ||
    !req.body.city ||
    !req.body.country ||
    !req.body.phone ||
    !req.body.email ||
    !req.body.instrument ||
    !req.body.bio
  ) {
    const err = new Error(
      "POST request requires name, address, city, country, phone, email, instrument and bio attributes.",
    );
    err.status = 400;
    next(err);
  } else {
    let updatedUsers = await User.add(profile);
    res.json(updatedUsers);
  }
};

exports.getSingleUser = async (req, res, next) => {
  const user = await User.getOneById(req.params.id);
  if (!user) {
    const err = new Error("Please provide a valid ID.");
    err.status = 400;
    next(err);
  } else {
    res.json(user);
  }
};

exports.deleteUserAndGigs = async (req, res, next) => {
  try {
    const removed = await User.removeAccount(req.params.id);
    if (!removed) {
      return res.status(404).json({ message: "Profile not found." });
    }

    // The account no longer exists, so end its session.
    return req.session.destroy((error) => {
      if (error) return next(error);
      res.clearCookie("connect.sid");
      return res.json({ deleted: true });
    });
  } catch (error) {
    return next(error);
  }
};

exports.editUserDetails = async (req, res, next) => {
  const profile = prepareProfileFields(req.body);
  if (!profile) {
    return res.status(400).json({
      message: "Use an HTTPS photo URL and select up to four genres.",
    });
  }

  const editableUserFields = [
    "name",
    "address",
    "city",
    "country",
    "phone",
    "email",
    "instrument",
    "bio",
    "profile_photo_url",
    "music_genres",
  ];

  const changes = Object.fromEntries(
    editableUserFields
      .filter((field) => Object.prototype.hasOwnProperty.call(profile, field))
      .map((field) => [field, profile[field]]),
  );

  if (!Object.keys(changes).length) {
    return res
      .status(400)
      .json({ message: "Provide at least one field to update." });
  }

  try {
    const updated = await User.update(req.params.id, changes);
    return res.json(updated);
  } catch (error) {
    return next(error);
  }
};
