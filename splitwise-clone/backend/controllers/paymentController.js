const Razorpay = require("razorpay");
const QRCode = require("qrcode");
const Transaction = require("../models/Transaction");
const crypto = require("crypto");

const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID || "rzp_test_dummy",
  key_secret: process.env.RAZORPAY_KEY_SECRET || "dummy_secret"
});

// Create payment order
exports.createPaymentOrder = async (req, res) => {
  try {
    const { amount, toUserId, groupId } = req.body;

    const options = {
      amount: amount * 100, // Convert to paise
      currency: "INR",
      receipt: `receipt_${Date.now()}`,
      notes: {
        fromUserId: req.user._id.toString(),
        toUserId,
        groupId
      }
    };

    const order = await razorpay.orders.create(options);

    res.json({
      orderId: order.id,
      amount: order.amount,
      currency: order.currency,
      keyId: process.env.RAZORPAY_KEY_ID
    });
  } catch (error) {
    res.status(500).json({ message: "Payment order creation failed", error: error.message });
  }
};

// Generate UPI QR Code
exports.generateQRCode = async (req, res) => {
  try {
    const { amount, toUserName, toUserUpiId } = req.body;

    // Use provided UPI ID or fallback to default
    const upiId = toUserUpiId || "merchant@upi";
    const upiString = `upi://pay?pa=${upiId}&pn=${encodeURIComponent(toUserName)}&am=${amount}&cu=INR&tn=Splitwise Payment`;

    // Generate QR code
    const qrCode = await QRCode.toDataURL(upiString);

    res.json({
      qrCode,
      upiString,
      amount
    });
  } catch (error) {
    res.status(500).json({ message: "QR code generation failed", error: error.message });
  }
};

// Verify payment
exports.verifyPayment = async (req, res) => {
  try {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature, toUserId, groupId, amount } = req.body;

    const sign = razorpay_order_id + "|" + razorpay_payment_id;
    const expectedSign = crypto
      .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET || "dummy_secret")
      .update(sign.toString())
      .digest("hex");

    if (razorpay_signature === expectedSign) {
      // Payment verified, create transaction
      const transaction = await Transaction.create({
        fromUser: req.user._id,
        toUser: toUserId,
        amount: amount / 100, // Convert from paise
        groupId,
        status: "completed",
        paymentMethod: "razorpay",
        notes: `Payment ID: ${razorpay_payment_id}`
      });

      const populatedTransaction = await Transaction.findById(transaction._id)
        .populate("fromUser", "name email")
        .populate("toUser", "name email");

      res.json({
        success: true,
        message: "Payment verified successfully",
        transaction: populatedTransaction
      });
    } else {
      res.status(400).json({ success: false, message: "Invalid signature" });
    }
  } catch (error) {
    res.status(500).json({ message: "Payment verification failed", error: error.message });
  }
};

// Get payment history
exports.getPaymentHistory = async (req, res) => {
  try {
    const transactions = await Transaction.find({
      $or: [
        { fromUser: req.user._id },
        { toUser: req.user._id }
      ],
      paymentMethod: "razorpay"
    })
      .populate("fromUser", "name email")
      .populate("toUser", "name email")
      .populate("groupId", "groupName")
      .sort({ timestamp: -1 });

    res.json(transactions);
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch payment history", error: error.message });
  }
};
