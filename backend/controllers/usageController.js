const Usage = require("../models/Usage");

// POST /api/usage
// Save a usage entry for a website visit
const saveUsage = async (req, res) => {
  try {
    const { website, duration } = req.body;

    if (!website || !duration) {
      return res.status(400).json({ message: "website and duration are required" });
    }

    if (typeof duration !== "number" || duration < 1) {
      return res.status(400).json({ message: "duration must be a positive number (seconds)" });
    }

    const usage = await Usage.create({ website, duration });

    res.status(201).json({ success: true, data: usage });
  } catch (error) {
    console.error("saveUsage error:", error.message);
    res.status(500).json({ message: "Server error" });
  }
};

// GET /api/report
// Return today's total time + top 5 sites (aggregated)
const getReport = async (req, res) => {
  try {
    // Today's start (midnight)
    const startOfDay = new Date();
    startOfDay.setHours(0, 0, 0, 0);

    // Aggregate: group by website, sum duration, sort desc, limit 5
    const aggregation = await Usage.aggregate([
      { $match: { date: { $gte: startOfDay } } },
      {
        $group: {
          _id: "$website",
          duration: { $sum: "$duration" },
        },
      },
      { $sort: { duration: -1 } },
      { $limit: 5 },
      {
        $project: {
          _id: 0,
          website: "$_id",
          duration: 1,
        },
      },
    ]);

    // Total time across all sites today
    const totalResult = await Usage.aggregate([
      { $match: { date: { $gte: startOfDay } } },
      { $group: { _id: null, total: { $sum: "$duration" } } },
    ]);

    const totalTime = totalResult.length > 0 ? totalResult[0].total : 0;

    res.status(200).json({
      success: true,
      data: {
        totalTime,
        topSites: aggregation,
      },
    });
  } catch (error) {
    console.error("getReport error:", error.message);
    res.status(500).json({ message: "Server error" });
  }
};

module.exports = { saveUsage, getReport };
