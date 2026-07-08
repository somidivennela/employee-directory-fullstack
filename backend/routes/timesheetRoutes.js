const express = require("express");
const router = express.Router();
const {
  getTimesheets,
  createTimesheet,
  updateTimesheet,
  deleteTimesheet,
} = require("../controllers/timesheetController");

router.get("/", getTimesheets);
router.post("/", createTimesheet);
router.put("/:id", updateTimesheet);
router.delete("/:id", deleteTimesheet);

module.exports = router;
