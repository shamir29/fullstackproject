const router = require("express").Router();
const { createPaymentOrder, generateQRCode, verifyPayment, getPaymentHistory } = require("../controllers/paymentController");
const auth = require("../middleware/auth");

router.post("/create-order", auth, createPaymentOrder);
router.post("/generate-qr", auth, generateQRCode);
router.post("/verify", auth, verifyPayment);
router.get("/history", auth, getPaymentHistory);

module.exports = router;
