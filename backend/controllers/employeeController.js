const mongoose = require("mongoose");
const Employee = require("../models/Employee.js");

const getEmployees = async (req, res) => {
  console.log("Employees route called");
  try {
    const employees = await Employee.find();
    res.json(employees);
  } catch (error) {
    console.error("Error fetching employees:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};

const createEmployee = async (req, res) => {
  try {
    const employee = await Employee.create(req.body);
    res.status(201).json(employee);
  } catch (error) {
    console.error("Error creating employee:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};

const deleteEmployee = async (req, res) => {
  try {
    const { id } = req.params;
    let deletedEmployee = await Employee.findOneAndDelete({ id });

    if (!deletedEmployee && mongoose.Types.ObjectId.isValid(id)) {
      deletedEmployee = await Employee.findByIdAndDelete(id);
    }

    if (!deletedEmployee) {
      return res.status(404).json({ message: "Employee not found" });
    }
    res.json({ message: "Employee deleted successfully" });
  } catch (error) {
    console.error("Error deleting employee:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};

const updateEmployee = async (req, res) => {
  try {
    const { id } = req.params;
    let updatedEmployee = await Employee.findOneAndUpdate({ id }, req.body, {
      new: true,
    });

    if (!updatedEmployee && mongoose.Types.ObjectId.isValid(id)) {
      updatedEmployee = await Employee.findByIdAndUpdate(id, req.body, {
        new: true,
      });
    }

    if (!updatedEmployee) {
      return res.status(404).json({ message: "Employee not found" });
    }
    res.json(updatedEmployee);
  } catch (error) {
    console.error("Error updating employee:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};

module.exports = {
  getEmployees,
  createEmployee,
  deleteEmployee,
  updateEmployee,
};
