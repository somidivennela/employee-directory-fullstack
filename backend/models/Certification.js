const mongoose = require("mongoose");

const certificationSchema = new mongoose.Schema(
  {
    id: {
      type: String,
      required: true,
    },
    employeeId: {
      type: String,
      required: true,
    },
    certificationName: {
      type: String,
      required: true,
    },
    issuingOrganization: {
      type: String,
      required: true,
    },
    issueDate: {
      type: Date,
      required: true,
    },
    expiryDate: {
      type: Date,
    },
    credentialId: {
      type: String,
    },
    credentialUrl: {
      type: String,
    },
  },
  {
    timestamps: true,
  },
);

module.exports = mongoose.model("Certification", certificationSchema);
