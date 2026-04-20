const Expense = require("../models/Expense");
const Group = require("../models/Group");
const { createActivity } = require("./activityController");

// Create expense
exports.createExpense = async (req, res) => {
  try {
    const { groupId, description, amount, splitType, splitBetween, category, notes, receipt, currency } = req.body;

    if (!groupId || !description || !amount) {
      return res.status(400).json({ message: "Missing required fields" });
    }

    const group = await Group.findById(groupId);
    if (!group) {
      return res.status(404).json({ message: "Group not found" });
    }

    const isMember = group.members.some(member => 
      member.toString() === req.user._id.toString()
    );

    if (!isMember) {
      return res.status(403).json({ message: "Not a group member" });
    }

    let splits = [];

    if (splitType === "equal") {
      const members = splitBetween || group.members;
      const splitAmount = amount / members.length;
      
      splits = members.map(memberId => ({
        user: memberId,
        amount: Math.round(splitAmount * 100) / 100
      }));
    } else if (splitType === "exact") {
      splits = splitBetween;
    } else if (splitType === "percentage") {
      splits = splitBetween.map(split => ({
        user: split.user,
        amount: Math.round((amount * split.percentage / 100) * 100) / 100
      }));
    }

    const expense = await Expense.create({
      groupId,
      description,
      amount,
      paidBy: req.user._id,
      splitBetween: splits,
      splitType: splitType || "equal",
      category: category || "Other",
      notes,
      receipt,
      currency: currency || "INR"
    });

    const populatedExpense = await Expense.findById(expense._id)
      .populate("paidBy", "name email")
      .populate("splitBetween.user", "name email");

    await createActivity(
      req.user._id,
      "expense_created",
      `${req.user.name} added expense "${description}" for ₹${amount}`,
      groupId
    );

    res.status(201).json(populatedExpense);
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// Get expenses for a group
exports.getExpenses = async (req, res) => {
  try {
    const { groupId } = req.params;

    const expenses = await Expense.find({ groupId })
      .populate("paidBy", "name email")
      .populate("splitBetween.user", "name email")
      .sort({ createdAt: -1 });

    res.json(expenses);
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// Get all expenses for user
exports.getUserExpenses = async (req, res) => {
  try {
    const expenses = await Expense.find({
      $or: [
        { paidBy: req.user._id },
        { "splitBetween.user": req.user._id }
      ]
    })
      .populate("paidBy", "name email")
      .populate("splitBetween.user", "name email")
      .populate("groupId", "groupName")
      .sort({ createdAt: -1 })
      .limit(20);

    res.json(expenses);
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// Update expense
exports.updateExpense = async (req, res) => {
  try {
    const { id } = req.params;
    const { description, amount, category, notes } = req.body;

    const expense = await Expense.findById(id);
    if (!expense) {
      return res.status(404).json({ message: "Expense not found" });
    }

    if (expense.paidBy.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "Not authorized" });
    }

    if (description) expense.description = description;
    if (amount) expense.amount = amount;
    if (category) expense.category = category;
    if (notes !== undefined) expense.notes = notes;

    await expense.save();

    const updated = await Expense.findById(id)
      .populate("paidBy", "name email")
      .populate("splitBetween.user", "name email");

    await createActivity(
      req.user._id,
      "expense_updated",
      `${req.user.name} updated expense "${description}"`,
      expense.groupId
    );

    res.json(updated);
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// Delete expense
exports.deleteExpense = async (req, res) => {
  try {
    const { id } = req.params;

    const expense = await Expense.findById(id);
    if (!expense) {
      return res.status(404).json({ message: "Expense not found" });
    }

    if (expense.paidBy.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "Not authorized" });
    }

    await Expense.findByIdAndDelete(id);

    await createActivity(
      req.user._id,
      "expense_deleted",
      `${req.user.name} deleted expense "${expense.description}"`,
      expense.groupId
    );

    res.json({ message: "Expense deleted" });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};
