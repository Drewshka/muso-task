const express = require("express"),
  router = express.Router(),
  {
    listUsers,
    getSingleUser,
    postUser,
    editUserDetails,
    deleteUserAndGigs,
  } = require("../controllers/usersControllers");
const requireGigProfile = require("../middleware/requireGigProfile");
const requireSelf = require("../middleware/requireSelf");

//*Users login/logout code moved to auth routes

router.get("/", listUsers);
router.get("/:id", getSingleUser);
router.post("/", postUser);
router.put("/:id", requireGigProfile, requireSelf, editUserDetails);
router.delete("/:id", requireGigProfile, requireSelf, deleteUserAndGigs);

module.exports = router;
