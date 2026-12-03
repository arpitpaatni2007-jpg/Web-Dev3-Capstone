const express = require("express");
const {
  getJobs,
  getJobById,
  getMyJobs,
  createJob,
  updateJob,
  deleteJob,
  getEligibility,
  reportJob,
} = require("../controllers/jobController");
const { protect, authorize } = require("../middleware/authMiddleware");

const router = express.Router();

router.get("/", getJobs);
router.get("/mine", protect, authorize("employer"), getMyJobs);
router.post("/", protect, authorize("employer"), createJob);
router.get("/:id", getJobById);
router.put("/:id", protect, authorize("employer", "admin"), updateJob);
router.delete("/:id", protect, authorize("employer", "admin"), deleteJob);
router.get("/:id/eligibility", protect, authorize("candidate"), getEligibility);
router.post("/:id/report", protect, authorize("candidate"), reportJob);

module.exports = router;
