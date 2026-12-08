const mongoose = require("mongoose");

// SUBTOPIC SCHEMA
const learningSubtopicSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },

    status: {
      type: String,
      enum: ["pending", "completed"],
      default: "pending",
    },

    completedAt: {
      type: Date,
      default: null,
    },

    // TIME SPENT ON INDIVIDUAL SUBTOPIC
    totalSeconds: {
      type: Number,
      default: 0,
      min: 0,
    },
  },
  { _id: true }
);

// LEARNING TASK SCHEMA
const learningTaskSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },

    category: {
      type: String,
      default: "General",
      trim: true,
    },

    description: {
      type: String,
      default: "",
    },

    estimatedHours: {
      type: Number,
      default: 0,
      min: 0,
    },

    status: {
      type: String,
      enum: ["pending", "in-progress", "completed"],
      default: "pending",
    },

    completedAt: {
      type: Date,
      default: null,
    },

    order: {
      type: Number,
      default: 0,
    },

    // ROADMAP IDENTIFICATION
    roadmapId: {
      type: String,
      default: "",
    },

    // INDIVIDUAL SUBTOPICS
    subtopics: {
      type: [learningSubtopicSchema],
      default: [],
    },
  },
  { _id: true }
);

// LEARNING PROGRESS SCHEMA
const learningProgressSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },

    // ROADMAP IDENTIFICATION
    roadmapId: {
      type: String,
      default: "",
    },

    roadmapTitle: {
      type: String,
      default: "My Learning Roadmap",
    },

    targetRole: {
      type: String,
      default: "",
    },

    // OVERALL STUDY TIME
    totalSeconds: {
      type: Number,
      default: 0,
      min: 0,
    },

    // LEARNING TASKS
    tasks: {
      type: [learningTaskSchema],
      default: [],
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model(
  "LearningProgress",
  learningProgressSchema
);