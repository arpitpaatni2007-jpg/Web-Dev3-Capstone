const Application = require("../models/Application");
const Job = require("../models/Job");
const CandidateProfile = require("../models/CandidateProfile");
const notify = require("../utils/notify");

const applyToJob = async (req, res) => {
  const job = await Job.findById(req.params.jobId);

  if (!job) {
    res.status(404);
    throw new Error("Job not found");
  }
  if (job.status !== "open" || job.deadline < new Date()) {
    res.status(400);
    throw new Error("This job is no longer accepting applications");
  }

  const alreadyApplied = await Application.findOne({ job: job._id, candidate: req.user._id });
  if (alreadyApplied) {
    res.status(400);
    throw new Error("You have already applied for this job");
  }

  const profile = await CandidateProfile.findOne({ user: req.user._id });
  let resumeSnapshot;

  if (req.file) {
    resumeSnapshot = { url: `/uploads/resumes/${req.file.filename}`, name: req.file.originalname };
  } else if (profile && profile.resumeUrl) {
    resumeSnapshot = { url: profile.resumeUrl, name: profile.resumeName };
  } else {
    res.status(400);
    throw new Error("Please upload a resume to apply");
  }

  const application = await Application.create({
    job: job._id,
    candidate: req.user._id,
    resumeSnapshot,
    coverLetter: req.body.coverLetter || "",
  });

  await notify(job.postedBy, `${req.user.name} applied for ${job.title}`, `/employer/jobs/${job._id}/applicants`);

  res.status(201).json({ success: true, message: "Application submitted successfully", application });
};

const getMyApplications = async (req, res) => {
  const applications = await Application.find({ candidate: req.user._id })
    .populate({
      path: "job",
      select: "title type location workMode salary deadline status company",
      populate: { path: "company", select: "name logo" },
    })
    .sort({ appliedAt: -1 });

  res.json({ success: true, applications });
};

const withdrawApplication = async (req, res) => {
  const application = await Application.findById(req.params.id);
  if (!application || application.candidate.toString() !== req.user._id.toString()) {
    res.status(404);
    throw new Error("Application not found");
  }
  if (application.status !== "Applied") {
    res.status(400);
    throw new Error("Only applications in Applied status can be withdrawn");
  }
  await application.deleteOne();
  res.json({ success: true, message: "Application withdrawn" });
};

const getJobApplicants = async (req, res) => {
  const job = await Job.findById(req.params.jobId);
  if (!job) {
    res.status(404);
    throw new Error("Job not found");
  }
  if (req.user.role !== "admin" && job.postedBy.toString() !== req.user._id.toString()) {
    res.status(403);
    throw new Error("You can only view applicants of your own jobs");
  }

  const filter = { job: job._id };
  if (req.query.status) filter.status = req.query.status;

  const applications = await Application.find(filter)
    .populate("candidate", "name email")
    .sort({ appliedAt: -1 })
    .lean();

  const profiles = await CandidateProfile.find({
    user: { $in: applications.map((item) => item.candidate._id) },
  })
    .select("user headline skills cgpa experienceYears location")
    .lean();

  const result = applications.map((item) => ({
    ...item,
    profile: profiles.find((p) => p.user.toString() === item.candidate._id.toString()) || null,
  }));

  res.json({ success: true, job, applications: result });
};

const getApplicationById = async (req, res) => {
  const application = await Application.findById(req.params.id)
    .populate("candidate", "name email")
    .populate({ path: "job", populate: { path: "company", select: "name logo" } });

  if (!application) {
    res.status(404);
    throw new Error("Application not found");
  }

  const isCandidate = application.candidate._id.toString() === req.user._id.toString();
  const isOwner = application.job.postedBy.toString() === req.user._id.toString();

  if (!isCandidate && !isOwner && req.user.role !== "admin") {
    res.status(403);
    throw new Error("You are not allowed to view this application");
  }

  const profile = await CandidateProfile.findOne({ user: application.candidate._id });
  res.json({ success: true, application, profile: isCandidate ? undefined : profile });
};

const updateApplicationStatus = async (req, res) => {
  const { status, recruiterNotes } = req.body;
  const allowed = ["Applied", "Shortlisted", "Interview", "Selected", "Rejected"];

  if (status && !allowed.includes(status)) {
    res.status(400);
    throw new Error("Invalid application status");
  }

  const application = await Application.findById(req.params.id).populate("job");
  if (!application) {
    res.status(404);
    throw new Error("Application not found");
  }
  if (application.job.postedBy.toString() !== req.user._id.toString()) {
    res.status(403);
    throw new Error("You can only update applications for your own jobs");
  }

  const statusChanged = status && status !== application.status;
  if (status) application.status = status;
  if (recruiterNotes !== undefined) application.recruiterNotes = recruiterNotes;
  await application.save();

  if (statusChanged) {
    await notify(
      application.candidate,
      `Your application for ${application.job.title} is now: ${status}`,
      "/candidate/applications"
    );
  }

  res.json({ success: true, message: "Application updated", application });
};

module.exports = {
  applyToJob,
  getMyApplications,
  withdrawApplication,
  getJobApplicants,
  getApplicationById,
  updateApplicationStatus,
};
