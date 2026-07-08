const mongoose = require("mongoose");

const leaveBalanceSchema = new mongoose.Schema(
  {
    employeeId: {
      type: String,
      required: true,
      unique: true,
    },
    vacation: {
      type: Number,
      default: 15,
      required: true,
      min: 0,
    },
    sick: {
      type: Number,
      default: 10,
      required: true,
      min: 0,
    },
    personal: {
      type: Number,
      default: 5,
      required: true,
      min: 0,
    },
  },
  {
    timestamps: true,
  },
);

module.exports = mongoose.model("LeaveBalance", leaveBalanceSchema);
