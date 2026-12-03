const express = require("express");
const {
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
} = require("../controllers/adminController");
const { protect, authorize } = require("../middleware/authMiddleware");

const router = express.Router();

router.use(protect, authorize("admin"));

router.get("/stats", getStats);
router.get("/users", getUsers);
router.put("/users/:id/toggle", toggleUserStatus);
router.delete("/users/:id", deleteUser);
router.get("/companies", getAllCompanies);
router.put("/companies/:id/verify", verifyCompany);
router.get("/jobs", getAllJobs);
router.put("/jobs/:id/status", setJobStatus);
router.get("/reports", getReports);
router.put("/reports/:id/resolve", resolveReport);

module.exports = router;
