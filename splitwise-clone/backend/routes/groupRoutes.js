const router = require("express").Router();
const { createGroup, getGroups, getGroup, addMember, updateGroup, removeMember, leaveGroup, deleteGroup } = require("../controllers/groupController");
const auth = require("../middleware/auth");

router.post("/", auth, createGroup);
router.get("/", auth, getGroups);
router.get("/:id", auth, getGroup);
router.put("/:id", auth, updateGroup);
router.post("/:id/members", auth, addMember);
router.delete("/:id/members", auth, removeMember);
router.post("/:id/leave", auth, leaveGroup);
router.delete("/:id", auth, deleteGroup);

module.exports = router;
