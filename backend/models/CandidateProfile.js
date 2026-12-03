const mongoose = require("mongoose");

const educationSchema = new mongoose.Schema({
  institution: { type: String, required: true, trim: true },
  degree: { type: String, required: true, trim: true },
  field: { type: String, trim: true },
  startYear: Number,
  endYear: Number,
  grade: { type: String, trim: true },
});

const experienceSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true },
  company: { type: String, required: true, trim: true },
  startDate: { type: String, trim: true },
  endDate: { type: String, trim: true },
  description: { type: String, trim: true },
});

const candidateProfileSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, unique: true },
    headline: { type: String, trim: true, maxlength: 120 },
    phone: { type: String, trim: true },
    location: { type: String, trim: true },
    about: { type: String, trim: true, maxlength: 1000 },
    cgpa: { type: Number, min: 0, max: 10, default: 0 },
    graduationYear: Number,
    experienceYears: { type: Number, min: 0, default: 0 },
    skills: [{ type: String, trim: true }],
    education: [educationSchema],
    experience: [experienceSchema],
    resumeUrl: { type: String, default: "" },
    resumeName: { type: String, default: "" },
    links: {
      portfolio: { type: String, trim: true, default: "" },
      github: { type: String, trim: true, default: "" },
      linkedin: { type: String, trim: true, default: "" },
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("CandidateProfile", candidateProfileSchema);
