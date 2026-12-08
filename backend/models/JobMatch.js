const mongoose = require("mongoose");

const jobMatchSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },

    resumeId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Resume",
      required: true,
      index: true,
    },

    jobTitle: {
      type: String,
      default: "Untitled Job",
      trim: true,
    },

    companyName: {
      type: String,
      default: "",
      trim: true,
    },

    jobDescription: {
      type: String,
      required: true,
    },

    matchResult: {
      type: mongoose.Schema.Types.Mixed,
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("JobMatch", jobMatchSchema);