const express = require("express");
const {
  applyToJob,
  getMyApplications,
  withdrawApplication,
  getJobApplicants,
  getApplicationById,
  updateApplicationStatus,
} = require("../controllers/applicationController");
const { protect, authorize } = require("../middleware/authMiddleware");
const upload = require("../middleware/uploadMiddleware");

const router = express.Router();

router.use(protect);

router.post("/job/:jobId", authorize("candidate"), upload.single("resume"), applyToJob);
router.get("/mine", authorize("candidate"), getMyApplications);
router.get("/job/:jobId", authorize("employer", "admin"), getJobApplicants);
router.get("/:id", getApplicationById);
router.put("/:id/status", authorize("employer"), updateApplicationStatus);
router.delete("/:id", authorize("candidate"), withdrawApplication);

module.exports = router;
