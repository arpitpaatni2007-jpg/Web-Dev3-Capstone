const mongoose = require("mongoose");

const companySchema = new mongoose.Schema(
  {
    owner: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, unique: true },
    name: { type: String, required: [true, "Company name is required"], trim: true },
    description: { type: String, trim: true, maxlength: 2000, default: "" },
    website: { type: String, trim: true, default: "" },
    logo: { type: String, trim: true, default: "" },
    industry: { type: String, trim: true, default: "" },
    location: { type: String, trim: true, default: "" },
    size: { type: String, trim: true, default: "" },
    recruiterName: { type: String, trim: true, default: "" },
    recruiterDesignation: { type: String, trim: true, default: "" },
    verificationStatus: {
      type: String,
      enum: ["pending", "verified", "rejected"],
      default: "pending",
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Company", companySchema);
