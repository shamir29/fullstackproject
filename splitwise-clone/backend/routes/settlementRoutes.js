const router = require("express").Router();
const { settleDebt, getSettlements, getUserSettlements } = require("../controllers/settlementController");
const auth = require("../middleware/auth");

router.post("/", auth, settleDebt);
router.get("/group/:groupId", auth, getSettlements);
router.get("/user", auth, getUserSettlements);

module.exports = router;
