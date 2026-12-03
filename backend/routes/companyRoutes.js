const express = require("express");
const { getMyCompany, saveMyCompany, getCompanies, getCompanyById } = require("../controllers/companyController");
const { protect, authorize } = require("../middleware/authMiddleware");

const router = express.Router();

router.get("/", getCompanies);
router.get("/me", protect, authorize("employer"), getMyCompany);
router.put("/me", protect, authorize("employer"), saveMyCompany);
router.get("/:id", getCompanyById);

module.exports = router;
