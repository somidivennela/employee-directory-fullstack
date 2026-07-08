const mongoose = require("mongoose");

const courseSchema = new mongoose.Schema(
  {
    id: {
      type: String,
      required: true,
    },
    employeeId: {
      type: String,
      required: true,
    },
    courseName: {
      type: String,
      required: true,
    },
    provider: {
      type: String,
      required: true,
    },
    status: {
      type: String,
      enum: ["Not Started", "In Progress", "Completed"],
      default: "Not Started",
      required: true,
    },
    startDate: {
      type: Date,
      required: true,
    },
    completionDate: {
      type: Date,
    },
  },
  {
    timestamps: true,
  },
);

module.exports = mongoose.model("Course", courseSchema);
