const Expense = require("../models/Expense");
const Transaction = require("../models/Transaction");

// Calculate net balance for all users in a group
const calculateGroupBalance = async (groupId) => {
  const expenses = await Expense.find({ groupId }).populate("paidBy splitBetween.user");
  const transactions = await Transaction.find({ groupId, status: "completed" });

  const balances = {}; // { userId: netBalance }

  // Process expenses
  expenses.forEach(expense => {
    const paidById = expense.paidBy._id.toString();
    
    // Initialize if not exists
    if (!balances[paidById]) balances[paidById] = 0;

    expense.splitBetween.forEach(split => {
      const userId = split.user._id.toString();
      
      if (!balances[userId]) balances[userId] = 0;

      if (userId !== paidById) {
        balances[paidById] += split.amount; // Creditor
        balances[userId] -= split.amount; // Debtor
      }
    });
  });

  // Process settlements
  transactions.forEach(transaction => {
    const fromId = transaction.fromUser.toString();
    const toId = transaction.toUser.toString();

    if (!balances[fromId]) balances[fromId] = 0;
    if (!balances[toId]) balances[toId] = 0;

    balances[fromId] += transaction.amount; // Paid debt
    balances[toId] -= transaction.amount; // Received payment
  });

  return balances;
};

// Calculate user's total balance across all groups
const calculateUserBalance = async (userId) => {
  const expenses = await Expense.find({
    $or: [
      { paidBy: userId },
      { "splitBetween.user": userId }
    ]
  });

  const transactions = await Transaction.find({
    $or: [
      { fromUser: userId },
      { toUser: userId }
    ],
    status: "completed"
  });

  let totalOwed = 0; // Amount owed to user
  let totalOwing = 0; // Amount user owes

  expenses.forEach(expense => {
    const paidById = expense.paidBy.toString();
    const userIdStr = userId.toString();

    if (paidById === userIdStr) {
      expense.splitBetween.forEach(split => {
        if (split.user.toString() !== userIdStr) {
          totalOwed += split.amount;
        }
      });
    } else {
      const userSplit = expense.splitBetween.find(s => s.user.toString() === userIdStr);
      if (userSplit) {
        totalOwing += userSplit.amount;
      }
    }
  });

  transactions.forEach(transaction => {
    const fromId = transaction.fromUser.toString();
    const toId = transaction.toUser.toString();
    const userIdStr = userId.toString();

    if (fromId === userIdStr) {
      totalOwing -= transaction.amount;
    } else if (toId === userIdStr) {
      totalOwed -= transaction.amount;
    }
  });

  return {
    totalOwed: Math.max(0, totalOwed),
    totalOwing: Math.max(0, totalOwing),
    netBalance: totalOwed - totalOwing
  };
};

module.exports = { calculateGroupBalance, calculateUserBalance };
