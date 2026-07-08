const express = require("express");
const router = express.Router();
const {
  getLeaveBalances,
  getLeaveBalance,
  updateLeaveBalance,
} = require("../controllers/leaveBalanceController");

router.get("/", getLeaveBalances);
router.get("/:employeeId", getLeaveBalance);
router.put("/:employeeId", updateLeaveBalance);

module.exports = router;
