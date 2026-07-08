const LeaveBalance = require("../models/LeaveBalance.js");

const getLeaveBalances = async (req, res) => {
  try {
    const balances = await LeaveBalance.find();
    res.json(balances);
  } catch (error) {
    console.error("Error fetching leave balances:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};

const getLeaveBalance = async (req, res) => {
  try {
    const { employeeId } = req.params;
    const balance = await LeaveBalance.findOne({ employeeId });
    if (!balance) {
      return res.json({
        employeeId,
        vacation: 15,
        sick: 10,
        personal: 5,
      });
    }
    res.json(balance);
  } catch (error) {
    console.error("Error fetching leave balance:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};

const updateLeaveBalance = async (req, res) => {
  try {
    const { employeeId } = req.params;
    const updates = req.body;
    const balance = await LeaveBalance.findOneAndUpdate(
      { employeeId },
      updates,
      {
        new: true,
        upsert: true,
        setDefaultsOnInsert: true,
      },
    );

    res.json(balance);
  } catch (error) {
    console.error("Error updating leave balance:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};

module.exports = {
  getLeaveBalances,
  getLeaveBalance,
  updateLeaveBalance,
};
