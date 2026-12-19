module.exports = (req, res, next) => {
  if (Number(req.params.id) !== req.musicianId) {
    return res
      .status(403)
      .json({ message: "You can only change your own profile." });
  }
  return next();
};
