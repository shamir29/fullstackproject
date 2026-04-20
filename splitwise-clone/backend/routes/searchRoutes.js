const router = require("express").Router();
const { searchUsers } = require("../controllers/searchController");
const auth = require("../middleware/auth");

router.get("/users", auth, searchUsers);

module.exports = router;
