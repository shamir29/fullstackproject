const router = require("express").Router();
const { getProfile, updateProfile, changePassword } = require("../controllers/userController");
const auth = require("../middleware/auth");

router.get("/profile", auth, getProfile);
router.put("/profile", auth, updateProfile);
router.put("/password", auth, changePassword);

module.exports = router;
