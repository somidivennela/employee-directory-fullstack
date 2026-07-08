const express = require("express");
const router = express.Router();
const {
  getLeaveRequests,
  createLeaveRequest,
  updateLeaveRequest,
  deleteLeaveRequest,
} = require("../controllers/leaveController");

router.get("/", getLeaveRequests);
router.post("/", createLeaveRequest);
router.put("/:id", updateLeaveRequest);
router.delete("/:id", deleteLeaveRequest);

module.exports = router;
