const express = require("express");
const {
  getMyProfile,
  updateMyProfile,
  uploadResume,
  getCandidateProfile,
} = require("../controllers/profileController");
const { protect, authorize } = require("../middleware/authMiddleware");
const upload = require("../middleware/uploadMiddleware");

const router = express.Router();

router.get("/me", protect, authorize("candidate"), getMyProfile);
router.put("/me", protect, authorize("candidate"), updateMyProfile);
router.post("/me/resume", protect, authorize("candidate"), upload.single("resume"), uploadResume);
router.get("/:userId", protect, authorize("employer", "admin"), getCandidateProfile);

module.exports = router;
