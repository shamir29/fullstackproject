const Group = require("../models/Group");
const User = require("../models/User");
const { createActivity } = require("./activityController");

// Create group
exports.createGroup = async (req, res) => {
  try {
    const { groupName, memberEmails, memberNames, category, description } = req.body;

    if (!groupName) {
      return res.status(400).json({ message: "Group name is required" });
    }

    const members = [req.user._id];
    
    // Add by email if provided
    if (memberEmails && memberEmails.length > 0) {
      const users = await User.find({ email: { $in: memberEmails } });
      users.forEach(user => {
        if (!members.includes(user._id)) {
          members.push(user._id);
        }
      });
    }

    // Create temporary users for names without registration
    if (memberNames && memberNames.length > 0) {
      for (const name of memberNames) {
        // Create guest user with temporary email
        const tempEmail = `${name.toLowerCase().replace(/\s/g, '')}@guest.temp`;
        let user = await User.findOne({ email: tempEmail });
        
        if (!user) {
          user = await User.create({
            name,
            email: tempEmail,
            password: "guest_user_no_login"
          });
        }
        
        if (!members.includes(user._id)) {
          members.push(user._id);
        }
      }
    }

    const group = await Group.create({
      groupName,
      createdBy: req.user._id,
      members,
      category: category || "Other",
      description
    });

    const populatedGroup = await Group.findById(group._id)
      .populate("createdBy", "name email")
      .populate("members", "name email");

    await createActivity(
      req.user._id,
      "group_created",
      `${req.user.name} created group "${groupName}"`,
      group._id
    );

    res.status(201).json(populatedGroup);
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// Get all groups for user
exports.getGroups = async (req, res) => {
  try {
    const groups = await Group.find({ members: req.user._id })
      .populate("createdBy", "name email")
      .populate("members", "name email")
      .sort({ createdAt: -1 });

    res.json(groups);
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// Get single group
exports.getGroup = async (req, res) => {
  try {
    const group = await Group.findById(req.params.id)
      .populate("createdBy", "name email")
      .populate("members", "name email");

    if (!group) {
      return res.status(404).json({ message: "Group not found" });
    }

    const isMember = group.members.some(member => 
      member._id.toString() === req.user._id.toString()
    );

    if (!isMember) {
      return res.status(403).json({ message: "Access denied" });
    }

    res.json(group);
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// Add member to group
exports.addMember = async (req, res) => {
  try {
    const { email } = req.body;
    const group = await Group.findById(req.params.id);

    if (!group) {
      return res.status(404).json({ message: "Group not found" });
    }

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    if (group.members.includes(user._id)) {
      return res.status(400).json({ message: "User already in group" });
    }

    group.members.push(user._id);
    await group.save();

    const updatedGroup = await Group.findById(group._id)
      .populate("createdBy", "name email")
      .populate("members", "name email");

    await createActivity(
      req.user._id,
      "member_added",
      `${req.user.name} added ${user.name} to the group`,
      group._id
    );

    res.json(updatedGroup);
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// Update group
exports.updateGroup = async (req, res) => {
  try {
    const { groupName, category, description } = req.body;
    const group = await Group.findById(req.params.id);

    if (!group) {
      return res.status(404).json({ message: "Group not found" });
    }

    if (group.createdBy.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "Only creator can update group" });
    }

    if (groupName) group.groupName = groupName;
    if (category) group.category = category;
    if (description !== undefined) group.description = description;

    await group.save();

    const updated = await Group.findById(group._id)
      .populate("createdBy", "name email")
      .populate("members", "name email");

    res.json(updated);
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// Remove member from group
exports.removeMember = async (req, res) => {
  try {
    const { memberId } = req.body;
    const group = await Group.findById(req.params.id);

    if (!group) {
      return res.status(404).json({ message: "Group not found" });
    }

    if (group.createdBy.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "Only creator can remove members" });
    }

    group.members = group.members.filter(m => m.toString() !== memberId);
    await group.save();

    const updated = await Group.findById(group._id)
      .populate("createdBy", "name email")
      .populate("members", "name email");

    res.json(updated);
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// Leave group
exports.leaveGroup = async (req, res) => {
  try {
    const group = await Group.findById(req.params.id);

    if (!group) {
      return res.status(404).json({ message: "Group not found" });
    }

    if (group.createdBy.toString() === req.user._id.toString()) {
      return res.status(400).json({ message: "Creator cannot leave group. Delete it instead." });
    }

    group.members = group.members.filter(m => m.toString() !== req.user._id.toString());
    await group.save();

    res.json({ message: "Left group successfully" });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// Delete group
exports.deleteGroup = async (req, res) => {
  try {
    const group = await Group.findById(req.params.id);

    if (!group) {
      return res.status(404).json({ message: "Group not found" });
    }

    if (group.createdBy.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "Only creator can delete group" });
    }

    await Group.findByIdAndDelete(req.params.id);
    res.json({ message: "Group deleted" });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};
