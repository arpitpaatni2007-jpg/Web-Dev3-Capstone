const jwt = require("jsonwebtoken");
const User = require("../models/User");

const protect = async (req, res, next) => {
  const header = req.headers.authorization;

  if (!header || !header.startsWith("Bearer ")) {
    res.status(401);
    throw new Error("Not authorized, please login");
  }

  try {
    const token = header.split(" ")[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = await User.findById(decoded.id);
  } catch (error) {
    res.status(401);
    throw new Error("Session expired or invalid token, please login again");
  }

  if (!req.user) {
    res.status(401);
    throw new Error("User no longer exists");
  }

  if (!req.user.isActive) {
    res.status(403);
    throw new Error("Your account has been deactivated by the admin");
  }

  next();
};

const authorize = (...roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      res.status(403);
      throw new Error(`Access denied for role: ${req.user.role}`);
    }
    next();
  };
};

module.exports = { protect, authorize };
