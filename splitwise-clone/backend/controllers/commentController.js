const Comment = require("../models/Comment");
const Expense = require("../models/Expense");

// Add comment to expense
exports.addComment = async (req, res) => {
  try {
    const { expenseId, text } = req.body;

    const expense = await Expense.findById(expenseId);
    if (!expense) {
      return res.status(404).json({ message: "Expense not found" });
    }

    const comment = await Comment.create({
      expenseId,
      userId: req.user._id,
      text
    });

    const populatedComment = await Comment.findById(comment._id)
      .populate("userId", "name email avatar");

    res.status(201).json(populatedComment);
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// Get comments for expense
exports.getComments = async (req, res) => {
  try {
    const { expenseId } = req.params;

    const comments = await Comment.find({ expenseId })
      .populate("userId", "name email avatar")
      .sort({ createdAt: -1 });

    res.json(comments);
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// Delete comment
exports.deleteComment = async (req, res) => {
  try {
    const { id } = req.params;

    const comment = await Comment.findById(id);
    if (!comment) {
      return res.status(404).json({ message: "Comment not found" });
    }

    if (comment.userId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "Not authorized" });
    }

    await Comment.findByIdAndDelete(id);
    res.json({ message: "Comment deleted" });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};
