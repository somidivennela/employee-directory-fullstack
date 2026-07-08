const mongoose = require("mongoose");

const leaveRequestSchema = new mongoose.Schema(
  {
    id: {
      type: String,
      required: true,
    },
    employeeId: {
      type: String,
      required: true,
    },
    leaveType: {
      type: String,
      enum: ["Vacation", "Sick", "Personal", "Other"],
      default: "Vacation",
      required: true,
    },
    startDate: {
      type: Date,
      required: true,
    },
    endDate: {
      type: Date,
      required: true,
    },
    days: {
      type: Number,
      required: true,
      min: 0,
    },
    reason: {
      type: String,
      required: true,
    },
    status: {
      type: String,
      enum: ["Pending", "Approved", "Rejected"],
      default: "Pending",
      required: true,
    },
    approvedBy: {
      type: String,
    },
    approvedDate: {
      type: Date,
    },
  },
  {
    timestamps: true,
  },
);

module.exports = mongoose.model("LeaveRequest", leaveRequestSchema);
