const express = require("express");
const mongoose = require("mongoose");

const router = express.Router();

const auth = require("../middleware/auth");
const JobMatch = require("../models/JobMatch");
const Resume = require("../models/Resume");

// ==========================================
// 1. SAVE JOB MATCH ANALYSIS
// ==========================================

router.post("/", auth, async (req, res) => {
  try {
    const {
      resumeId,
      jobTitle,
      companyName,
      jobDescription,
      matchResult,
    } = req.body;

    // Validate required fields

    if (
      !resumeId ||
      !jobDescription ||
      !matchResult
    ) {
      return res.status(400).json({
        message: "Resume, job description, and match result are required",
      });
    }

    // Validate Resume ID

    if (!mongoose.Types.ObjectId.isValid(resumeId)) {
      return res.status(400).json({
        message: "Invalid resume ID",
      });
    }

    // Check whether resume belongs to logged-in user

    const resume = await Resume.findOne({
      _id: resumeId,
      userId: req.user.id,
    });

    if (!resume) {
      return res.status(404).json({
        message: "Resume not found or access denied",
      });
    }

    // Save Job Match

    const savedMatch = await JobMatch.create({
      userId: req.user.id,
      resumeId,
      jobTitle: jobTitle || "Untitled Job",
      companyName: companyName || "",
      jobDescription,
      matchResult,
    });

    return res.status(201).json({
      message: "Job match analysis saved successfully",
      jobMatch: savedMatch,
    });

  } catch (error) {
    console.error("Save Job Match Error:", error.message);

    return res.status(500).json({
      message: "Unable to save job match analysis",
    });
  }
});


// ==========================================
// 2. GET ALL JOB MATCHES
// ==========================================

router.get("/my-matches", auth, async (req, res) => {
  try {
    const matches = await JobMatch.find({
      userId: req.user.id,
    })
      .populate("resumeId", "fileName domain")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      message: "Job match history fetched successfully",
      count: matches.length,
      matches,
    });

  } catch (error) {
    console.error("Job Match History Error:", error.message);

    return res.status(500).json({
      message: "Unable to fetch job match history",
    });
  }
});


// ==========================================
// 3. GET INDIVIDUAL JOB MATCH
// ==========================================

router.get("/:id", auth, async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        message: "Invalid job match ID",
      });
    }

    const match = await JobMatch.findOne({
      _id: req.params.id,
      userId: req.user.id,
    }).populate("resumeId", "fileName domain");

    if (!match) {
      return res.status(404).json({
        message: "Job match not found",
      });
    }

    return res.status(200).json({
      message: "Job match fetched successfully",
      jobMatch: match,
    });

  } catch (error) {
    console.error("Individual Job Match Error:", error.message);

    return res.status(500).json({
      message: "Unable to fetch job match",
    });
  }
});


// ==========================================
// 4. DELETE JOB MATCH
// ==========================================

router.delete("/:id", auth, async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        message: "Invalid job match ID",
      });
    }

    const deletedMatch = await JobMatch.findOneAndDelete({
      _id: req.params.id,
      userId: req.user.id,
    });

    if (!deletedMatch) {
      return res.status(404).json({
        message: "Job match not found",
      });
    }

    return res.status(200).json({
      message: "Job match deleted successfully",
      jobMatchId: deletedMatch._id,
    });

  } catch (error) {
    console.error("Delete Job Match Error:", error.message);

    return res.status(500).json({
      message: "Unable to delete job match",
    });
  }
});


module.exports = router;