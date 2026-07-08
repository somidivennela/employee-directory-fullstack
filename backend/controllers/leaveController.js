const mongoose = require("mongoose");
const LeaveRequest = require("../models/LeaveRequest.js");

const getLeaveRequests = async (req, res) => {
  try {
    const leaveRequests = await LeaveRequest.find();
    res.json(leaveRequests);
  } catch (error) {
    console.error("Error fetching leave requests:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};

const createLeaveRequest = async (req, res) => {
  try {
    const leaveRequest = await LeaveRequest.create(req.body);
    res.status(201).json(leaveRequest);
  } catch (error) {
    console.error("Error creating leave request:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};

const updateLeaveRequest = async (req, res) => {
  try {
    const { id } = req.params;
    let updatedLeave = await LeaveRequest.findOneAndUpdate({ id }, req.body, {
      new: true,
    });

    if (!updatedLeave && mongoose.Types.ObjectId.isValid(id)) {
      updatedLeave = await LeaveRequest.findByIdAndUpdate(id, req.body, {
        new: true,
      });
    }

    if (!updatedLeave) {
      return res.status(404).json({ message: "Leave request not found" });
    }

    res.json(updatedLeave);
  } catch (error) {
    console.error("Error updating leave request:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};

const deleteLeaveRequest = async (req, res) => {
  try {
    const { id } = req.params;
    let deletedLeave = await LeaveRequest.findOneAndDelete({ id });

    if (!deletedLeave && mongoose.Types.ObjectId.isValid(id)) {
      deletedLeave = await LeaveRequest.findByIdAndDelete(id);
    }

    if (!deletedLeave) {
      return res.status(404).json({ message: "Leave request not found" });
    }

    res.json({ message: "Leave request deleted successfully" });
  } catch (error) {
    console.error("Error deleting leave request:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};

module.exports = {
  getLeaveRequests,
  createLeaveRequest,
  updateLeaveRequest,
  deleteLeaveRequest,
};
