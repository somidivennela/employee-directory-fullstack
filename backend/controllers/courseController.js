const mongoose = require("mongoose");
const Course = require("../models/Course.js");

const getCourses = async (req, res) => {
  try {
    const courses = await Course.find();
    res.json(courses);
  } catch (error) {
    console.error("Error fetching courses:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};

const createCourse = async (req, res) => {
  try {
    const course = await Course.create(req.body);
    res.status(201).json(course);
  } catch (error) {
    console.error("Error creating course:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};

const updateCourse = async (req, res) => {
  try {
    const { id } = req.params;
    let updatedCourse = await Course.findOneAndUpdate({ id }, req.body, {
      new: true,
    });

    if (!updatedCourse && mongoose.Types.ObjectId.isValid(id)) {
      updatedCourse = await Course.findByIdAndUpdate(id, req.body, {
        new: true,
      });
    }

    if (!updatedCourse) {
      return res.status(404).json({ message: "Course not found" });
    }

    res.json(updatedCourse);
  } catch (error) {
    console.error("Error updating course:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};

const deleteCourse = async (req, res) => {
  try {
    const { id } = req.params;
    let deletedCourse = await Course.findOneAndDelete({ id });

    if (!deletedCourse && mongoose.Types.ObjectId.isValid(id)) {
      deletedCourse = await Course.findByIdAndDelete(id);
    }

    if (!deletedCourse) {
      return res.status(404).json({ message: "Course not found" });
    }

    res.json({ message: "Course deleted successfully" });
  } catch (error) {
    console.error("Error deleting course:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};

module.exports = {
  getCourses,
  createCourse,
  updateCourse,
  deleteCourse,
};
