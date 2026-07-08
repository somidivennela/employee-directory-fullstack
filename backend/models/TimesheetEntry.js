const mongoose = require("mongoose");

const timesheetEntrySchema = new mongoose.Schema(
  {
    id: {
      type: String,
      required: true,
    },
    employeeId: {
      type: String,
      required: true,
    },
    date: {
      type: Date,
      required: true,
    },
    project: {
      type: String,
      required: true,
    },
    hoursWorked: {
      type: Number,
      required: true,
      min: 0,
    },
    description: {
      type: String,
      required: true,
    },
    status: {
      type: String,
      enum: ["Draft", "Submitted", "Approved", "Rejected"],
      default: "Draft",
      required: true,
    },
  },
  {
    timestamps: true,
  },
);

module.exports = mongoose.model("TimesheetEntry", timesheetEntrySchema);
