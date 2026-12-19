const express = require("express"),
  router = express.Router(),
  {
    listGigs,
    getGigProfile,
    getSingleGig,
    postGig,
    deleteGig,
    editGigDetails,
    getGigsByUser,
    setGigAvailability,
  } = require("../controllers/gigsControllers");

const requireGigProfile = require("../middleware/requireGigProfile");
const {
  createResponse,
  listResponses,
} = require("../controllers/gigResponsesController");

router.get("/", listGigs);
router.get("/:id/responses", requireGigProfile, listResponses);
router.post("/:id/responses", requireGigProfile, createResponse);
router.get("/locations", require("../controllers/gigLocationsController"));
router.get("/local-profile", requireGigProfile, getGigProfile);
router.get("/:id", getSingleGig);
router.get("/users/:id", getGigsByUser);
router.get(
  "/locations",
  requireGigProfile,
  require("../controllers/gigLocationsController"),
);
router.post("/", requireGigProfile, postGig);
router.post("/", postGig);
router.delete("/:id", requireGigProfile, deleteGig);
router.put("/:id", requireGigProfile, editGigDetails);
router.patch("/:id/status", requireGigProfile, setGigAvailability);

module.exports = router;
