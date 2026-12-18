const express = require("express"),
  router = express.Router(),
  {
    listGigs,
    getSingleGig,
    postGig,
    deleteGig,
    editGigDetails,
    getGigsByUser,
    setGigAvailability,
  } = require("../controllers/gigsControllers");

router.get("/", listGigs);
router.get("/locations", require("../controllers/gigLocationsController"));
router.get("/:id", getSingleGig);
router.get("/users/:id", getGigsByUser);
router.post("/", postGig);
router.delete("/:id", deleteGig);
router.put("/:id", editGigDetails);
router.patch("/:id/status", setGigAvailability);

module.exports = router;
