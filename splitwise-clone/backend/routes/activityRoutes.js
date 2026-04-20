const router = require("express").Router();
const { getUserActivities, getGroupActivities } = require("../controllers/activityController");
const auth = require("../middleware/auth");

router.get("/user", auth, getUserActivities);
router.get("/group/:groupId", auth, getGroupActivities);

module.exports = router;
