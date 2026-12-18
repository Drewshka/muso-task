module.exports = (req, res, next) => {
  const profileId = Number(process.env.DEV_GIG_OWNER_ID);
  const localAddresses = ["127.0.0.1", "::1", "::ffff:127.0.0.1"];
  if (
    process.env.NODE_ENV === "production" ||
    !localAddresses.includes(req.socket.remoteAddress) ||
    !Number.isSafeInteger(profileId) ||
    profileId < 1
  ) {
    return res.status(403).json({ message: "This action requires a local development profile." });
  }
  req.musicianId = profileId;
  return next();
};
