const mongoose = require("mongoose");

const interviewSchema = new mongoose.Schema(
  {
    roundName: {
      type: String,
      trim: true,
      default: "",
    },
    date: {
      type: Date,
    },
    status: {
      type: String,
      enum: ["upcoming", "completed", "cancelled"],
      default: "upcoming",
    },
    notes: {
      type: String,
      trim: true,
      default: "",
    },
  },
  { _id: true }
);

const jobApplicationSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },

    companyName: {
      type: String,
      required: true,
      trim: true,
    },

    jobRole: {
      type: String,
      required: true,
      trim: true,
    },

    jobType: {
      type: String,
      enum: [
        "Full-time",
        "Internship",
        "Contract",
        "Part-time",
        "Other",
      ],
      default: "Full-time",
    },

    location: {
      type: String,
      trim: true,
      default: "",
    },

    jobLink: {
      type: String,
      trim: true,
      default: "",
    },

    salary: {
      type: String,
      trim: true,
      default: "",
    },

    applicationDate: {
      type: Date,
      default: Date.now,
    },

    status: {
      type: String,
      enum: [
        "Wishlist",
        "Applied",
        "Assessment",
        "Interview",
        "Offer",
        "Rejected",
        "Withdrawn",
      ],
      default: "Applied",
    },

    resumeUsed: {
      type: String,
      trim: true,
      default: "",
    },

    notes: {
      type: String,
      trim: true,
      default: "",
    },

    interviews: [interviewSchema],
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model(
  "JobApplication",
  jobApplicationSchema
);