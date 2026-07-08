const mongoose = require("mongoose");
const Certification = require("../models/Certification.js");

const getCertifications = async (req, res) => {
  try {
    const certifications = await Certification.find();
    res.json(certifications);
  } catch (error) {
    console.error("Error fetching certifications:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};

const createCertification = async (req, res) => {
  try {
    const certification = await Certification.create(req.body);
    res.status(201).json(certification);
  } catch (error) {
    console.error("Error creating certification:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};

const updateCertification = async (req, res) => {
  try {
    const { id } = req.params;
    let updatedCertification = await Certification.findOneAndUpdate(
      { id },
      req.body,
      { new: true },
    );

    if (!updatedCertification && mongoose.Types.ObjectId.isValid(id)) {
      updatedCertification = await Certification.findByIdAndUpdate(
        id,
        req.body,
        {
          new: true,
        },
      );
    }

    if (!updatedCertification) {
      return res.status(404).json({ message: "Certification not found" });
    }

    res.json(updatedCertification);
  } catch (error) {
    console.error("Error updating certification:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};

const deleteCertification = async (req, res) => {
  try {
    const { id } = req.params;
    let deletedCertification = await Certification.findOneAndDelete({ id });

    if (!deletedCertification && mongoose.Types.ObjectId.isValid(id)) {
      deletedCertification = await Certification.findByIdAndDelete(id);
    }

    if (!deletedCertification) {
      return res.status(404).json({ message: "Certification not found" });
    }

    res.json({ message: "Certification deleted successfully" });
  } catch (error) {
    console.error("Error deleting certification:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};

module.exports = {
  getCertifications,
  createCertification,
  updateCertification,
  deleteCertification,
};
