const crypto = require("crypto");
const User = require("../models/User");
const CandidateProfile = require("../models/CandidateProfile");
const Company = require("../models/Company");
const generateToken = require("../utils/generateToken");

const userResponse = (user) => ({
  _id: user._id,
  name: user.name,
  email: user.email,
  role: user.role,
  isActive: user.isActive,
  createdAt: user.createdAt,
});

const register = async (req, res) => {
  const { name, email, password, role, companyName } = req.body;

  if (!name || !email || !password) {
    res.status(400);
    throw new Error("Name, email and password are required");
  }

  if (!["candidate", "employer"].includes(role)) {
    res.status(400);
    throw new Error("Please choose a valid role: candidate or employer");
  }

  if (role === "employer" && !companyName) {
    res.status(400);
    throw new Error("Company name is required for employers");
  }

  const exists = await User.findOne({ email: email.toLowerCase() });
  if (exists) {
    res.status(400);
    throw new Error("An account with this email already exists");
  }

  const user = await User.create({ name, email, password, role });

  if (role === "candidate") {
    await CandidateProfile.create({ user: user._id });
  } else {
    await Company.create({ owner: user._id, name: companyName, recruiterName: name });
  }

  res.status(201).json({
    success: true,
    message: "Account created successfully",
    token: generateToken(user._id),
    user: userResponse(user),
  });
};

const login = async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    res.status(400);
    throw new Error("Email and password are required");
  }

  const user = await User.findOne({ email: email.toLowerCase() }).select("+password");

  if (!user || !(await user.matchPassword(password))) {
    res.status(401);
    throw new Error("Invalid email or password");
  }

  if (!user.isActive) {
    res.status(403);
    throw new Error("Your account has been deactivated by the admin");
  }

  res.json({
    success: true,
    message: "Login successful",
    token: generateToken(user._id),
    user: userResponse(user),
  });
};

const getMe = async (req, res) => {
  res.json({ success: true, user: userResponse(req.user) });
};

const logout = async (req, res) => {
  res.json({ success: true, message: "Logged out successfully" });
};

const changePassword = async (req, res) => {
  const { currentPassword, newPassword } = req.body;

  if (!currentPassword || !newPassword || newPassword.length < 6) {
    res.status(400);
    throw new Error("Provide current password and a new password of at least 6 characters");
  }

  const user = await User.findById(req.user._id).select("+password");
  if (!(await user.matchPassword(currentPassword))) {
    res.status(400);
    throw new Error("Current password is incorrect");
  }

  user.password = newPassword;
  await user.save();
  res.json({ success: true, message: "Password updated successfully" });
};

const forgotPassword = async (req, res) => {
  const { email } = req.body;
  const user = await User.findOne({ email: (email || "").toLowerCase() });

  if (!user) {
    res.status(404);
    throw new Error("No account found with this email");
  }

  const resetToken = crypto.randomBytes(20).toString("hex");
  user.resetToken = crypto.createHash("sha256").update(resetToken).digest("hex");
  user.resetTokenExpire = Date.now() + 15 * 60 * 1000;
  await user.save();

  res.json({
    success: true,
    message: "Reset link generated. It is valid for 15 minutes.",
    resetToken,
  });
};

const resetPassword = async (req, res) => {
  const { password } = req.body;

  if (!password || password.length < 6) {
    res.status(400);
    throw new Error("Password must be at least 6 characters");
  }

  const hashed = crypto.createHash("sha256").update(req.params.token).digest("hex");
  const user = await User.findOne({
    resetToken: hashed,
    resetTokenExpire: { $gt: Date.now() },
  });

  if (!user) {
    res.status(400);
    throw new Error("Reset link is invalid or has expired");
  }

  user.password = password;
  user.resetToken = undefined;
  user.resetTokenExpire = undefined;
  await user.save();

  res.json({ success: true, message: "Password reset successful. Please login." });
};

module.exports = { register, login, getMe, logout, changePassword, forgotPassword, resetPassword };
