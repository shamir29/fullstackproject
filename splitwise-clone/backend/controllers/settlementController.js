const Transaction = require("../models/Transaction");
const Group = require("../models/Group");

// Settle debt
exports.settleDebt = async (req, res) => {
  try {
    const { toUserId, amount, groupId } = req.body;

    if (!toUserId || !amount || !groupId) {
      return res.status(400).json({ message: "Missing required fields" });
    }

    // Verify group membership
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

    // Create settlement transaction
    const transaction = await Transaction.create({
      fromUser: req.user._id,
      toUser: toUserId,
      amount,
      groupId,
      status: "completed"
    });

    const populatedTransaction = await Transaction.findById(transaction._id)
      .populate("fromUser", "name email")
      .populate("toUser", "name email")
      .populate("groupId", "groupName");

    res.status(201).json(populatedTransaction);
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// Get settlement history for a group
exports.getSettlements = async (req, res) => {
  try {
    const { groupId } = req.params;

    const transactions = await Transaction.find({ groupId })
      .populate("fromUser", "name email")
      .populate("toUser", "name email")
      .sort({ timestamp: -1 });

    res.json(transactions);
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// Get user's settlement history
exports.getUserSettlements = async (req, res) => {
  try {
    const transactions = await Transaction.find({
      $or: [
        { fromUser: req.user._id },
        { toUser: req.user._id }
      ]
    })
      .populate("fromUser", "name email")
      .populate("toUser", "name email")
      .populate("groupId", "groupName")
      .sort({ timestamp: -1 })
      .limit(20);

    res.json(transactions);
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};
