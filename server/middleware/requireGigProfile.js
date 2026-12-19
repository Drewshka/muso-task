module.exports = (req, res, next) => {
  const profileId = Number(req.session && req.session.userId);

  if (!Number.isSafeInteger(profileId) || profileId < 1) {
    return res.status(401).json({ message: "Sign in to continue." });
  }

  req.musicianId = profileId;
  return next();
};
