const Job = require("../models/Job");
const Company = require("../models/Company");
const Application = require("../models/Application");
const CandidateProfile = require("../models/CandidateProfile");
const Report = require("../models/Report");
const checkEligibility = require("../utils/eligibility");

const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const jobFields = [
  "title",
  "description",
  "type",
  "workMode",
  "location",
  "salary",
  "skills",
  "minExperience",
  "minCgpa",
  "eligibility",
  "openings",
  "deadline",
  "status",
];

const pickJobFields = (body) => {
  const data = {};
  jobFields.forEach((field) => {
    if (body[field] !== undefined) data[field] = body[field];
  });
  if (typeof data.skills === "string") {
    data.skills = data.skills.split(",").map((s) => s.trim()).filter(Boolean);
  }
  return data;
};

const getJobs = async (req, res) => {
  const { q, type, workMode, location, skills, experience, sort } = req.query;
  const page = Math.max(Number(req.query.page) || 1, 1);
  const limit = Math.min(Number(req.query.limit) || 9, 50);

  const filter = { status: "open", deadline: { $gte: new Date() } };

  if (q) {
    const regex = new RegExp(escapeRegex(q), "i");
    filter.$or = [{ title: regex }, { description: regex }, { skills: regex }];
  }
  if (type) filter.type = type;
  if (workMode) filter.workMode = workMode;
  if (location) filter.location = new RegExp(escapeRegex(location), "i");
  if (skills) {
    const list = skills.split(",").map((s) => s.trim()).filter(Boolean);
    filter.skills = { $in: list.map((s) => new RegExp(`^${escapeRegex(s)}$`, "i")) };
  }
  if (experience !== undefined && experience !== "") {
    filter.minExperience = { $lte: Number(experience) };
  }

  const sortBy = sort === "deadline" ? { deadline: 1 } : { createdAt: -1 };

  const [jobs, total] = await Promise.all([
    Job.find(filter)
      .populate("company", "name logo location verificationStatus")
      .sort(sortBy)
      .skip((page - 1) * limit)
      .limit(limit),
    Job.countDocuments(filter),
  ]);

  res.json({ success: true, jobs, total, page, pages: Math.ceil(total / limit) || 1 });
};

const getJobById = async (req, res) => {
  const job = await Job.findById(req.params.id).populate(
    "company",
    "name logo description website location industry size verificationStatus"
  );
  if (!job) {
    res.status(404);
    throw new Error("Job not found");
  }
  const applicantCount = await Application.countDocuments({ job: job._id });
  res.json({ success: true, job, applicantCount });
};

const getMyJobs = async (req, res) => {
  const jobs = await Job.find({ postedBy: req.user._id }).sort({ createdAt: -1 }).lean();

  const counts = await Application.aggregate([
    { $match: { job: { $in: jobs.map((job) => job._id) } } },
    { $group: { _id: { job: "$job", status: "$status" }, count: { $sum: 1 } } },
  ]);

  const result = jobs.map((job) => {
    const stats = { total: 0, Applied: 0, Shortlisted: 0, Interview: 0, Selected: 0, Rejected: 0 };
    counts
      .filter((item) => item._id.job.toString() === job._id.toString())
      .forEach((item) => {
        stats[item._id.status] = item.count;
        stats.total += item.count;
      });
    return { ...job, stats };
  });

  res.json({ success: true, jobs: result });
};

const createJob = async (req, res) => {
  const company = await Company.findOne({ owner: req.user._id });

  if (!company) {
    res.status(400);
    throw new Error("Please create your company profile before posting jobs");
  }
  if (company.verificationStatus === "rejected") {
    res.status(403);
    throw new Error("Your company was rejected by the admin. You cannot post jobs.");
  }

  const data = pickJobFields(req.body);

  if (data.deadline && new Date(data.deadline) < new Date()) {
    res.status(400);
    throw new Error("Deadline must be a future date");
  }

  const job = await Job.create({ ...data, company: company._id, postedBy: req.user._id });
  res.status(201).json({ success: true, message: "Job published successfully", job });
};

const findOwnedJob = async (req, res) => {
  const job = await Job.findById(req.params.id);
  if (!job) {
    res.status(404);
    throw new Error("Job not found");
  }
  if (req.user.role !== "admin" && job.postedBy.toString() !== req.user._id.toString()) {
    res.status(403);
    throw new Error("You can only manage your own job listings");
  }
  return job;
};

const updateJob = async (req, res) => {
  const job = await findOwnedJob(req, res);
  Object.assign(job, pickJobFields(req.body));
  await job.save();
  res.json({ success: true, message: "Job updated successfully", job });
};

const deleteJob = async (req, res) => {
  const job = await findOwnedJob(req, res);
  await Application.deleteMany({ job: job._id });
  await Report.deleteMany({ job: job._id });
  await job.deleteOne();
  res.json({ success: true, message: "Job deleted successfully" });
};

const getEligibility = async (req, res) => {
  const job = await Job.findById(req.params.id);
  if (!job) {
    res.status(404);
    throw new Error("Job not found");
  }
  const profile = await CandidateProfile.findOne({ user: req.user._id });
  const alreadyApplied = await Application.exists({ job: job._id, candidate: req.user._id });
  res.json({ success: true, result: checkEligibility(job, profile), alreadyApplied: Boolean(alreadyApplied) });
};

const reportJob = async (req, res) => {
  const job = await Job.findById(req.params.id);
  if (!job) {
    res.status(404);
    throw new Error("Job not found");
  }
  if (!req.body.reason) {
    res.status(400);
    throw new Error("Please give a reason for the report");
  }
  const existing = await Report.findOne({ job: job._id, reportedBy: req.user._id, status: "open" });
  if (existing) {
    res.status(400);
    throw new Error("You have already reported this listing");
  }
  await Report.create({ job: job._id, reportedBy: req.user._id, reason: req.body.reason });
  res.status(201).json({ success: true, message: "Thanks, the admin team will review this listing" });
};

module.exports = {
  getJobs,
  getJobById,
  getMyJobs,
  createJob,
  updateJob,
  deleteJob,
  getEligibility,
  reportJob,
};
