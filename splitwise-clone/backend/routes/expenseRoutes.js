const router = require("express").Router();
const { createExpense, getExpenses, getUserExpenses, updateExpense, deleteExpense } = require("../controllers/expenseController");
const auth = require("../middleware/auth");

router.post("/", auth, createExpense);
router.get("/group/:groupId", auth, getExpenses);
router.get("/user", auth, getUserExpenses);
router.put("/:id", auth, updateExpense);
router.delete("/:id", auth, deleteExpense);

module.exports = router;
