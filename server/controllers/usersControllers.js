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
  if (req.params.id === undefined || !req.params.id) {
    const err = new Error("DELETE requires valid user ID.");
    err.status = 400;
    next(err);
  } else {
    return req.session.destroy(() => {
      res.clearCookie("connect.sid");
      res.json(removed);
    });
  }
};

exports.editUserDetails = async (req, res, next) => {
  const profile = prepareProfileFields(req.body);
  if (!profile) {
    return res.status(400).json({
      message: "Use an HTTPS photo URL and select up to four genres.",
    });
  }
  console.log("req.body", req.body);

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

  if (
    !req.body.name &&
    !req.body.address &&
    !req.body.city &&
    !req.body.country &&
    !req.body.phone &&
    !req.body.email &&
    !req.body.instrument &&
    !req.body.bio
  ) {
    const err = new Error(
      "PUT request requires name, address, city, country, phone, email, instrument and bio attributes",
    );
    err.status = 400;
    next(err);
  } else {
    const updatedArray = await User.update(req.params.id, changes);
    if (!updatedArray) {
      const err = new Error("Please provide a valid id.");
      err.status = 400;
      next(err);
    } else {
      res.json(updatedArray);
    }
  }
};
