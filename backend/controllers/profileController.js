const CandidateProfile = require("../models/CandidateProfile");
const Application = require("../models/Application");
const Job = require("../models/Job");
const User = require("../models/User");

const getMyProfile = async (req, res) => {
  let profile = await CandidateProfile.findOne({ user: req.user._id }).populate("user", "name email");
  if (!profile) {
    profile = await CandidateProfile.create({ user: req.user._id });
    profile = await profile.populate("user", "name email");
  }
  res.json({ success: true, profile });
};

const updateMyProfile = async (req, res) => {
  const allowed = [
    "headline",
    "phone",
    "location",
    "about",
    "cgpa",
    "graduationYear",
    "experienceYears",
    "skills",
    "education",
    "experience",
    "links",
  ];

  const updates = {};
  allowed.forEach((field) => {
    if (req.body[field] !== undefined) updates[field] = req.body[field];
  });

  if (typeof updates.skills === "string") {
    updates.skills = updates.skills.split(",").map((s) => s.trim()).filter(Boolean);
  }

  if (req.body.name) {
    await User.findByIdAndUpdate(req.user._id, { name: req.body.name });
  }

  const profile = await CandidateProfile.findOneAndUpdate({ user: req.user._id }, updates, {
    returnDocument: "after",
    upsert: true,
    runValidators: true,
  }).populate("user", "name email");

  res.json({ success: true, message: "Profile updated", profile });
};

const uploadResume = async (req, res) => {
  if (!req.file) {
    res.status(400);
    throw new Error("Please select a PDF file");
  }

  const profile = await CandidateProfile.findOneAndUpdate(
    { user: req.user._id },
    { resumeUrl: `/uploads/resumes/${req.file.filename}`, resumeName: req.file.originalname },
    { returnDocument: "after", upsert: true }
  ).populate("user", "name email");

  res.json({ success: true, message: "Resume uploaded", profile });
};

const getCandidateProfile = async (req, res) => {
  const { userId } = req.params;

  if (req.user.role === "employer") {
    const myJobIds = await Job.find({ postedBy: req.user._id }).distinct("_id");
    const hasApplied = await Application.exists({ candidate: userId, job: { $in: myJobIds } });
    if (!hasApplied) {
      res.status(403);
      throw new Error("You can only view candidates who applied to your jobs");
    }
  }

  const profile = await CandidateProfile.findOne({ user: userId }).populate("user", "name email createdAt");
  if (!profile) {
    res.status(404);
    throw new Error("Candidate profile not found");
  }

  res.json({ success: true, profile });
};

module.exports = { getMyProfile, updateMyProfile, uploadResume, getCandidateProfile };
