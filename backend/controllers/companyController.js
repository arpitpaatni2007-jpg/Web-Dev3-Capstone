const Company = require("../models/Company");
const Job = require("../models/Job");

const getMyCompany = async (req, res) => {
  const company = await Company.findOne({ owner: req.user._id });
  res.json({ success: true, company });
};

const saveMyCompany = async (req, res) => {
  const allowed = [
    "name",
    "description",
    "website",
    "logo",
    "industry",
    "location",
    "size",
    "recruiterName",
    "recruiterDesignation",
  ];

  const updates = {};
  allowed.forEach((field) => {
    if (req.body[field] !== undefined) updates[field] = req.body[field];
  });

  if (!updates.name) {
    res.status(400);
    throw new Error("Company name is required");
  }

  const company = await Company.findOneAndUpdate(
    { owner: req.user._id },
    { ...updates, owner: req.user._id },
    { returnDocument: "after", upsert: true, runValidators: true }
  );

  res.json({ success: true, message: "Company profile saved", company });
};

const getCompanies = async (req, res) => {
  const companies = await Company.find({ verificationStatus: "verified" }).sort({ name: 1 });
  res.json({ success: true, companies });
};

const getCompanyById = async (req, res) => {
  const company = await Company.findById(req.params.id);
  if (!company) {
    res.status(404);
    throw new Error("Company not found");
  }

  const jobs = await Job.find({ company: company._id, status: "open", deadline: { $gte: new Date() } }).sort({
    createdAt: -1,
  });

  res.json({ success: true, company, jobs });
};

module.exports = { getMyCompany, saveMyCompany, getCompanies, getCompanyById };
