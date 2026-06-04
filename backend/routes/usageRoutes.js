const express = require("express");
const router = express.Router();
const { saveUsage, getReport } = require("../controllers/usageController");

// POST /api/usage  - save a tracking entry
router.post("/usage", saveUsage);

// GET /api/report  - get today's aggregated report
router.get("/report", getReport);

module.exports = router;
