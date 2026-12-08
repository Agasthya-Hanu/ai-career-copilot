const express = require("express");
const mongoose = require("mongoose");
const JobApplication = require("../models/JobApplication");
const auth = require("../middleware/auth");

const router = express.Router();

// Get logged-in user's applications
router.get("/my-applications", auth, async (req, res) => {
  try {
    const userId = req.user.id || req.user._id;

    const applications = await JobApplication.find({ userId })
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      applications,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch applications",
      error: error.message,
    });
  }
});

// Add a new job application
router.post("/", auth, async (req, res) => {
  try {
    const userId = req.user.id || req.user._id;

    const {
      companyName,
      jobRole,
      jobType,
      location,
      jobLink,
      salary,
      applicationDate,
      status,
      resumeUsed,
      notes,
    } = req.body;

    if (!companyName || !jobRole) {
      return res.status(400).json({
        success: false,
        message: "Company name and job role are required",
      });
    }

    const application = await JobApplication.create({
      userId,
      companyName,
      jobRole,
      jobType,
      location,
      jobLink,
      salary,
      applicationDate,
      status,
      resumeUsed,
      notes,
    });

    res.status(201).json({
      success: true,
      message: "Job application added successfully",
      application,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to add job application",
      error: error.message,
    });
  }
});

// Get a single application
router.get("/:id", auth, async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid application ID",
      });
    }

    const application = await JobApplication.findOne({
      _id: req.params.id,
      userId: req.user.id || req.user._id,
    });

    if (!application) {
      return res.status(404).json({
        success: false,
        message: "Application not found",
      });
    }

    res.status(200).json({
      success: true,
      application,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch application",
      error: error.message,
    });
  }
});

// Update an application
router.put("/:id", auth, async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid application ID",
      });
    }

    const allowedFields = [
      "companyName",
      "jobRole",
      "jobType",
      "location",
      "jobLink",
      "salary",
      "applicationDate",
      "status",
      "resumeUsed",
      "notes",
    ];

    const updates = {};

    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    });

    const application = await JobApplication.findOneAndUpdate(
      {
        _id: req.params.id,
        userId: req.user.id || req.user._id,
      },
      { $set: updates },
      {
        new: true,
        runValidators: true,
      }
    );

    if (!application) {
      return res.status(404).json({
        success: false,
        message: "Application not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Application updated successfully",
      application,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to update application",
      error: error.message,
    });
  }
});

// Delete an application
router.delete("/:id", auth, async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid application ID",
      });
    }

    const application = await JobApplication.findOneAndDelete({
      _id: req.params.id,
      userId: req.user.id || req.user._id,
    });

    if (!application) {
      return res.status(404).json({
        success: false,
        message: "Application not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Application deleted successfully",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to delete application",
      error: error.message,
    });
  }
});

// Add an interview round
router.post("/:id/interviews", auth, async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid application ID",
      });
    }

    const { roundName, date, status, notes } = req.body;

    if (!roundName || !roundName.trim()) {
      return res.status(400).json({
        success: false,
        message: "Interview round name is required",
      });
    }

    const application = await JobApplication.findOne({
      _id: req.params.id,
      userId: req.user.id || req.user._id,
    });

    if (!application) {
      return res.status(404).json({
        success: false,
        message: "Application not found",
      });
    }

    application.interviews.push({
      roundName,
      date,
      status,
      notes,
    });

    await application.save();

    res.status(201).json({
      success: true,
      message: "Interview round added successfully",
      application,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to add interview round",
      error: error.message,
    });
  }
});

// Update an interview round
router.put("/:id/interviews/:interviewId", auth, async (req, res) => {
  try {
    const { id, interviewId } = req.params;

    if (
      !mongoose.Types.ObjectId.isValid(id) ||
      !mongoose.Types.ObjectId.isValid(interviewId)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid application or interview ID",
      });
    }

    const application = await JobApplication.findOne({
      _id: id,
      userId: req.user.id || req.user._id,
    });

    if (!application) {
      return res.status(404).json({
        success: false,
        message: "Application not found",
      });
    }

    const interview = application.interviews.id(interviewId);

    if (!interview) {
      return res.status(404).json({
        success: false,
        message: "Interview round not found",
      });
    }

    const allowedFields = ["roundName", "date", "status", "notes"];

    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        interview[field] = req.body[field];
      }
    });

    await application.save();

    res.status(200).json({
      success: true,
      message: "Interview round updated successfully",
      application,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to update interview round",
      error: error.message,
    });
  }
});

// Delete an interview round
router.delete("/:id/interviews/:interviewId", auth, async (req, res) => {
  try {
    const { id, interviewId } = req.params;

    if (
      !mongoose.Types.ObjectId.isValid(id) ||
      !mongoose.Types.ObjectId.isValid(interviewId)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid application or interview ID",
      });
    }

    const application = await JobApplication.findOne({
      _id: id,
      userId: req.user.id || req.user._id,
    });

    if (!application) {
      return res.status(404).json({
        success: false,
        message: "Application not found",
      });
    }

    const interview = application.interviews.id(interviewId);

    if (!interview) {
      return res.status(404).json({
        success: false,
        message: "Interview round not found",
      });
    }

    interview.deleteOne();
    await application.save();

    res.status(200).json({
      success: true,
      message: "Interview round deleted successfully",
      application,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to delete interview round",
      error: error.message,
    });
  }
});

module.exports = router;