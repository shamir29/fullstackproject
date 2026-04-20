const router = require("express").Router();
const { getGroupBalance, getUserBalance } = require("../controllers/balanceController");
const auth = require("../middleware/auth");

router.get("/group/:groupId", auth, getGroupBalance);
router.get("/user", auth, getUserBalance);

module.exports = router;
