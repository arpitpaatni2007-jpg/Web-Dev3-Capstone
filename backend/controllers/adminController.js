const User = require("../models/User");
const Company = require("../models/Company");
const Job = require("../models/Job");
const Application = require("../models/Application");
const CandidateProfile = require("../models/CandidateProfile");
const Notification = require("../models/Notification");
const Report = require("../models/Report");
const notify = require("../utils/notify");

const getStats = async (req, res) => {
  const [candidates, employers, companies, pendingCompanies, jobs, openJobs, applications, openReports] =
    await Promise.all([
      User.countDocuments({ role: "candidate" }),
      User.countDocuments({ role: "employer" }),
      Company.countDocuments(),
      Company.countDocuments({ verificationStatus: "pending" }),
      Job.countDocuments(),
      Job.countDocuments({ status: "open", deadline: { $gte: new Date() } }),
      Application.countDocuments(),
      Report.countDocuments({ status: "open" }),
    ]);

  const statusBreakdown = await Application.aggregate([{ $group: { _id: "$status", count: { $sum: 1 } } }]);
  const typeBreakdown = await Job.aggregate([{ $group: { _id: "$type", count: { $sum: 1 } } }]);
  const recentUsers = await User.find().sort({ createdAt: -1 }).limit(5);

  res.json({
    success: true,
    stats: { candidates, employers, companies, pendingCompanies, jobs, openJobs, applications, openReports },
    statusBreakdown,
    typeBreakdown,
    recentUsers,
  });
};

const getUsers = async (req, res) => {
  const filter = { role: { $ne: "admin" } };
  if (req.query.role) filter.role = req.query.role;
  if (req.query.q) {
    const regex = new RegExp(req.query.q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
    filter.$or = [{ name: regex }, { email: regex }];
  }
  const users = await User.find(filter).sort({ createdAt: -1 });
  res.json({ success: true, users });
};

const toggleUserStatus = async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user || user.role === "admin") {
    res.status(404);
    throw new Error("User not found");
  }
  user.isActive = !user.isActive;
  await user.save();
  res.json({ success: true, message: `User ${user.isActive ? "activated" : "deactivated"}`, user });
};

const deleteUser = async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user || user.role === "admin") {
    res.status(404);
    throw new Error("User not found");
  }

  if (user.role === "employer") {
    const jobIds = await Job.find({ postedBy: user._id }).distinct("_id");
    await Application.deleteMany({ job: { $in: jobIds } });
    await Report.deleteMany({ job: { $in: jobIds } });
    await Job.deleteMany({ postedBy: user._id });
    await Company.deleteOne({ owner: user._id });
  } else {
    await Application.deleteMany({ candidate: user._id });
    await CandidateProfile.deleteOne({ user: user._id });
  }

  await Notification.deleteMany({ user: user._id });
  await user.deleteOne();
  res.json({ success: true, message: "User and related data deleted" });
};

const getAllCompanies = async (req, res) => {
  const filter = {};
  if (req.query.status) filter.verificationStatus = req.query.status;
  const companies = await Company.find(filter).populate("owner", "name email isActive").sort({ createdAt: -1 }).lean();

  const jobCounts = await Job.aggregate([{ $group: { _id: "$company", count: { $sum: 1 } } }]);
  const result = companies.map((company) => ({
    ...company,
    jobCount: (jobCounts.find((item) => item._id.toString() === company._id.toString()) || {}).count || 0,
  }));

  res.json({ success: true, companies: result });
};

const verifyCompany = async (req, res) => {
  const { status } = req.body;
  if (!["pending", "verified", "rejected"].includes(status)) {
    res.status(400);
    throw new Error("Invalid verification status");
  }
  const company = await Company.findByIdAndUpdate(req.params.id, { verificationStatus: status }, { returnDocument: "after" });
  if (!company) {
    res.status(404);
    throw new Error("Company not found");
  }
  await notify(company.owner, `Your company "${company.name}" is now ${status}`, "/employer/company");
  res.json({ success: true, message: `Company marked as ${status}`, company });
};

const getAllJobs = async (req, res) => {
  const filter = {};
  if (req.query.status) filter.status = req.query.status;
  const jobs = await Job.find(filter).populate("company", "name verificationStatus").sort({ createdAt: -1 }).lean();
  const counts = await Application.aggregate([{ $group: { _id: "$job", count: { $sum: 1 } } }]);
  const result = jobs.map((job) => ({
    ...job,
    applicantCount: (counts.find((item) => item._id.toString() === job._id.toString()) || {}).count || 0,
  }));
  res.json({ success: true, jobs: result });
};

const setJobStatus = async (req, res) => {
  const { status } = req.body;
  if (!["open", "closed"].includes(status)) {
    res.status(400);
    throw new Error("Invalid job status");
  }
  const job = await Job.findByIdAndUpdate(req.params.id, { status }, { returnDocument: "after" });
  if (!job) {
    res.status(404);
    throw new Error("Job not found");
  }
  res.json({ success: true, message: `Job ${status}`, job });
};

const getReports = async (req, res) => {
  const reports = await Report.find()
    .populate({ path: "job", select: "title status company", populate: { path: "company", select: "name" } })
    .populate("reportedBy", "name email")
    .sort({ status: 1, createdAt: -1 });
  res.json({ success: true, reports });
};

const resolveReport = async (req, res) => {
  const report = await Report.findByIdAndUpdate(req.params.id, { status: "resolved" }, { returnDocument: "after" });
  if (!report) {
    res.status(404);
    throw new Error("Report not found");
  }
  res.json({ success: true, message: "Report resolved", report });
};

module.exports = {
  getStats,
  getUsers,
  toggleUserStatus,
  deleteUser,
  getAllCompanies,
  verifyCompany,
  getAllJobs,
  setJobStatus,
  getReports,
  resolveReport,
};
