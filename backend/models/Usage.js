const mongoose = require("mongoose");

const usageSchema = new mongoose.Schema(
  {
    website: {
      type: String,
      required: true,
      trim: true,
    },
    duration: {
      type: Number, // in seconds
      required: true,
      min: 1,
    },
    date: {
      type: Date,
      default: Date.now,
    },
  },
  { timestamps: true }
);

// Index for faster date-based queries
usageSchema.index({ date: -1 });
usageSchema.index({ website: 1, date: -1 });

module.exports = mongoose.model("Usage", usageSchema);
