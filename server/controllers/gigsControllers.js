const Gig = require("../models/gigsModel");

exports.listGigs = async (req, res) => {
  const result = await Gig.getAll();
  res.json(result);
};

exports.postGig = async (req, res, next) => {
  const { posting_type = "general", instrument_needed, pay_cad } = req.body;

  if (!["general", "substitute"].includes(posting_type)) {
    return res.status(400).json({ message: "Choose a valid posting type." });
  }

  if (
    posting_type === "substitute" &&
    (typeof instrument_needed !== "string" ||
      !instrument_needed.trim() ||
      instrument_needed.trim().length > 80 ||
      !Number.isFinite(pay_cad) ||
      pay_cad < 0 ||
      pay_cad > 999999.99)
  ) {
    return res.status(400).json({
      message:
        "Enter an instrument and a valid amount in CAD. Use 0 for unpaid.",
    });
  }
  const { latitude, longitude } = req.body;
  const hasCoordinates = latitude != null || longitude != null;

  if (
    hasCoordinates &&
    (!Number.isFinite(latitude) ||
      !Number.isFinite(longitude) ||
      latitude < -90 ||
      latitude > 90 ||
      longitude < -180 ||
      longitude > 180)
  ) {
    return res.status(400).json({
      message: "Provide a valid latitude and longitude together.",
    });
  }

  if (
    !req.body.userID ||
    !req.body.gigName ||
    !req.body.description ||
    !req.body.category ||
    !req.body.venue ||
    !req.body.address ||
    !req.body.date ||
    !req.body.time
  ) {
    const err = new Error(
      "POST request requires userID, user name, gig name, description, category, status, venue, address, date and time attributes.",
    );
    err.status = 400;
    next(err);
  } else {
    try {
      const updatedGigs = await Gig.add({
        ...req.body,
        posting_type,
        instrument_needed:
          posting_type === "substitute" ? instrument_needed.trim() : null,
        pay_cad: posting_type === "substitute" ? pay_cad : null,
      });
      res.json(updatedGigs);
    } catch (error) {
      next(error);
    }
  }
};

exports.getSingleGig = async (req, res, next) => {
  const gig = await Gig.getOneById(req.params.id);
  if (!gig) {
    const err = new Error("Please provide a valid ID.");
    err.status = 400;
    next(err);
  } else {
    res.json(gig);
  }
};

exports.getGigsByUser = async (req, res, next) => {
  const userID = req.params.id;
  let filteredGig = await Gig.getGigsByUser(userID);
  if (filteredGig === [] || filteredGig === undefined) {
    const err = new Error("That user doesn't exist");
    err.status = 404;
    next(err);
  } else {
    res.json(filteredGig);
  }
};

exports.deleteGig = async (req, res, next) => {
  const updatedArray = await Gig.remove(req.params.id);
  if (!updatedArray) {
    const err = new Error("Please provide a valid ID.");
    err.status = 400;
    next(err);
  } else {
    res.json(updatedArray);
  }
};

exports.editGigDetails = async (req, res, next) => {
  console.log("req.body", req.body);
  if (
    !req.body.gigName &&
    !req.body.description &&
    !req.body.category &&
    !req.body.status &&
    !req.body.venue &&
    !req.body.address &&
    !req.body.date &&
    !req.body.time
  ) {
    const err = new Error(
      "PUT request requires userID, user name, gig name, description, category, status, venue, address, date and time attributes",
    );
    err.status = 400;
    next(err);
  } else {
    const updatedArray = await Gig.update(req.params.id, req.body);
    if (!updatedArray) {
      const err = new Error("Please provide a valid id.");
      err.status = 400;
      next(err);
    } else {
      res.json(Gig.update(req.params.id, req.body));
    }
  }
};
