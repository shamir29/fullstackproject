const router = require("express").Router();
const { addComment, getComments, deleteComment } = require("../controllers/commentController");
const auth = require("../middleware/auth");

router.post("/", auth, addComment);
router.get("/:expenseId", auth, getComments);
router.delete("/:id", auth, deleteComment);

module.exports = router;
