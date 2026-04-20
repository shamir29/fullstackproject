const Activity = require("../models/Activity");
const Group = require("../models/Group");

// Create activity
const createActivity = async (userId, action, description, groupId = null, metadata = {}) => {
  try {
    await Activity.create({
      userId,
      action,
      description,
      groupId,
      metadata
    });
  } catch (error) {
    console.error("Error creating activity:", error);
  }
};

// Get user activities
exports.getUserActivities = async (req, res) => {
  try {
    const activities = await Activity.find({ userId: req.user._id })
      .populate("userId", "name email")
      .populate("groupId", "groupName")
      .sort({ createdAt: -1 })
      .limit(50);

    res.json(activities);
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// Get group activities
exports.getGroupActivities = async (req, res) => {
  try {
    const { groupId } = req.params;

    const group = await Group.findById(groupId);
    if (!group) {
      return res.status(404).json({ message: "Group not found" });
    }

    const activities = await Activity.find({ groupId })
      .populate("userId", "name email")
      .sort({ createdAt: -1 })
      .limit(50);

    res.json(activities);
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

module.exports.createActivity = createActivity;
