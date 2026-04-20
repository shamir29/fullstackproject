const mongoose = require("mongoose");

const expenseSchema = new mongoose.Schema({
  groupId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Group",
    required: true
  },
  description: {
    type: String,
    required: true,
    trim: true
  },
  amount: {
    type: Number,
    required: true
  },
  paidBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true
  },
  splitBetween: [{
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User"
    },
    amount: {
      type: Number,
      required: true
    }
  }],
  splitType: {
    type: String,
    enum: ["equal", "exact", "percentage"],
    default: "equal"
  },
  category: {
    type: String,
    default: "Other"
  },
  receipt: String,
  notes: String,
  isRecurring: {
    type: Boolean,
    default: false
  },
  recurringFrequency: String,
  currency: {
    type: String,
    default: "INR"
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model("Expense", expenseSchema);
