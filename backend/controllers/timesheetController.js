const mongoose = require("mongoose");
const TimesheetEntry = require("../models/TimesheetEntry.js");

const getTimesheets = async (req, res) => {
  try {
    const timesheets = await TimesheetEntry.find();
    res.json(timesheets);
  } catch (error) {
    console.error("Error fetching timesheets:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};

const createTimesheet = async (req, res) => {
  try {
    const timesheet = await TimesheetEntry.create(req.body);
    res.status(201).json(timesheet);
  } catch (error) {
    console.error("Error creating timesheet:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};

const updateTimesheet = async (req, res) => {
  try {
    const { id } = req.params;
    let updatedTimesheet = await TimesheetEntry.findOneAndUpdate(
      { id },
      req.body,
      { new: true },
    );

    if (!updatedTimesheet && mongoose.Types.ObjectId.isValid(id)) {
      updatedTimesheet = await TimesheetEntry.findByIdAndUpdate(id, req.body, {
        new: true,
      });
    }

    if (!updatedTimesheet) {
      return res.status(404).json({ message: "Timesheet entry not found" });
    }

    res.json(updatedTimesheet);
  } catch (error) {
    console.error("Error updating timesheet:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};

const deleteTimesheet = async (req, res) => {
  try {
    const { id } = req.params;
    let deletedTimesheet = await TimesheetEntry.findOneAndDelete({ id });

    if (!deletedTimesheet && mongoose.Types.ObjectId.isValid(id)) {
      deletedTimesheet = await TimesheetEntry.findByIdAndDelete(id);
    }

    if (!deletedTimesheet) {
      return res.status(404).json({ message: "Timesheet entry not found" });
    }

    res.json({ message: "Timesheet entry deleted successfully" });
  } catch (error) {
    console.error("Error deleting timesheet:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};

module.exports = {
  getTimesheets,
  createTimesheet,
  updateTimesheet,
  deleteTimesheet,
};
