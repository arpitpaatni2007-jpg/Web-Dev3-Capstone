const mongoose = require("mongoose");

const jobSchema = new mongoose.Schema(
  {
    company: { type: mongoose.Schema.Types.ObjectId, ref: "Company", required: true },
    postedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    title: { type: String, required: [true, "Job title is required"], trim: true, maxlength: 100 },
    description: { type: String, required: [true, "Description is required"], trim: true },
    type: {
      type: String,
      enum: ["Full-time", "Part-time", "Internship", "Contract"],
      required: [true, "Job type is required"],
    },
    workMode: { type: String, enum: ["On-site", "Remote", "Hybrid"], default: "On-site" },
    location: { type: String, required: [true, "Location is required"], trim: true },
    salary: { type: String, trim: true, default: "Not disclosed" },
    skills: [{ type: String, trim: true }],
    minExperience: { type: Number, min: 0, default: 0 },
    minCgpa: { type: Number, min: 0, max: 10, default: 0 },
    eligibility: { type: String, trim: true, default: "" },
    openings: { type: Number, min: 1, default: 1 },
    deadline: { type: Date, required: [true, "Application deadline is required"] },
    status: { type: String, enum: ["open", "closed"], default: "open" },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Job", jobSchema);
