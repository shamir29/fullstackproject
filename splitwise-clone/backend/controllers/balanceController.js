const { calculateGroupBalance, calculateUserBalance } = require("../utils/balanceCalculator");
const { simplifyDebts } = require("../utils/debtSimplification");
const Group = require("../models/Group");
const User = require("../models/User");

// Get balance for a group
exports.getGroupBalance = async (req, res) => {
  try {
    const { groupId } = req.params;

    const group = await Group.findById(groupId).populate("members", "name email");
    if (!group) {
      return res.status(404).json({ message: "Group not found" });
    }

    const balances = await calculateGroupBalance(groupId);
    const simplifiedTransactions = simplifyDebts(balances);

    // Format response with user details
    const balanceDetails = await Promise.all(
      Object.entries(balances).map(async ([userId, balance]) => {
        const user = await User.findById(userId).select("name email");
        return {
          user: {
            id: userId,
            name: user.name,
            email: user.email
          },
          balance: Math.round(balance * 100) / 100
        };
      })
    );

    // Add user details to simplified transactions
    const transactionsWithDetails = await Promise.all(
      simplifiedTransactions.map(async (transaction) => {
        const fromUser = await User.findById(transaction.from).select("name email");
        const toUser = await User.findById(transaction.to).select("name email");
        
        return {
          from: {
            id: transaction.from,
            name: fromUser.name,
            email: fromUser.email
          },
          to: {
            id: transaction.to,
            name: toUser.name,
            email: toUser.email
          },
          amount: transaction.amount
        };
      })
    );

    res.json({
      groupId,
      groupName: group.groupName,
      balances: balanceDetails,
      simplifiedTransactions: transactionsWithDetails
    });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// Get user's total balance
exports.getUserBalance = async (req, res) => {
  try {
    const balance = await calculateUserBalance(req.user._id);
    
    res.json({
      userId: req.user._id,
      userName: req.user.name,
      ...balance
    });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};
