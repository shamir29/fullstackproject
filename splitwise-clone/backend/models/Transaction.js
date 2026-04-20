const mongoose = require("mongoose");

const transactionSchema = new mongoose.Schema({
  fromUser: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true
  },
  toUser: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true
  },
  amount: {
    type: Number,
    required: true
  },
  groupId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Group",
    required: true
  },
  status: {
    type: String,
    enum: ["pending", "completed", "confirmed"],
    default: "completed"
  },
  paymentMethod: {
    type: String,
    enum: ["cash", "upi", "bank_transfer", "other"],
    default: "cash"
  },
  notes: String,
  timestamp: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model("Transaction", transactionSchema);
