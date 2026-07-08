const express = require("express");
const router = express.Router();
const {
  getEmployees,
  createEmployee,
  deleteEmployee,
  updateEmployee,
} = require("../controllers/employeeController");

router.options("/", (req, res) => {
  const origin = req.headers.origin;
  if (origin) {
    res.header("Access-Control-Allow-Origin", origin);
    res.header("Access-Control-Allow-Methods", "GET,POST,PUT,DELETE,OPTIONS");
    res.header("Access-Control-Allow-Headers", "Content-Type,Authorization");
    res.header("Access-Control-Allow-Credentials", "true");
  }
  return res.sendStatus(204);
});

router.get("/", getEmployees);
router.post("/", createEmployee);
router.delete("/:id", deleteEmployee);
router.put("/:id", updateEmployee);

module.exports = router;
