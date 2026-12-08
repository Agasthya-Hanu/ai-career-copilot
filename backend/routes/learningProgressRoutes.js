const express = require("express");
const mongoose = require("mongoose");

const auth = require("../middleware/auth");
const LearningProgress = require("../models/LearningProgress");

const router = express.Router();

router.use(auth);

// GET USER LEARNING PROGRESS
router.get("/my-progress", async (req, res) => {
  try {
    let progress = await LearningProgress.findOne({
      userId: req.user.id,
    });

    if (!progress) {
      progress = await LearningProgress.create({
        userId: req.user.id,
        roadmapTitle: "My Learning Roadmap",
        tasks: [],
      });
    }

    res.json({
      success: true,
      progress,
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      success: false,
      message: "Unable to fetch learning progress.",
    });
  }
});

// CREATE OR UPDATE LEARNING PROGRESS
router.post("/", async (req, res) => {
  try {
    const { roadmapTitle, targetRole, tasks } = req.body;

    if (!Array.isArray(tasks)) {
      return res.status(400).json({
        success: false,
        message: "Tasks must be an array.",
      });
    }

    for (const task of tasks) {
      if (!task.title || !task.title.trim()) {
        return res.status(400).json({
          success: false,
          message: "Every task must have a title.",
        });
      }

      if (
        task.status &&
        !["pending", "in-progress", "completed"].includes(
          task.status
        )
      ) {
        return res.status(400).json({
          success: false,
          message: "Invalid task status.",
        });
      }

      if (
        task.subtopics &&
        !Array.isArray(task.subtopics)
      ) {
        return res.status(400).json({
          success: false,
          message: "Subtopics must be an array.",
        });
      }

      for (const subtopic of task.subtopics || []) {
        if (!subtopic.title || !subtopic.title.trim()) {
          return res.status(400).json({
            success: false,
            message: "Every subtopic must have a title.",
          });
        }

        if (
          subtopic.status &&
          !["pending", "completed"].includes(subtopic.status)
        ) {
          return res.status(400).json({
            success: false,
            message: "Invalid subtopic status.",
          });
        }
      }
    }

    let progress = await LearningProgress.findOne({
      userId: req.user.id,
    });

    if (progress) {
      progress.roadmapTitle =
        roadmapTitle || progress.roadmapTitle;

      progress.targetRole = targetRole || "";

      progress.tasks = tasks;

      await progress.save();
    } else {
      progress = await LearningProgress.create({
        userId: req.user.id,
        roadmapTitle: roadmapTitle || "My Learning Roadmap",
        targetRole: targetRole || "",
        tasks,
      });
    }

    res.json({
      success: true,
      message: "Learning progress saved successfully.",
      progress,
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      success: false,
      message: "Unable to save learning progress.",
    });
  }
});

// UPDATE MAIN TASK STATUS
router.patch("/tasks/:taskId", async (req, res) => {
  try {
    const { taskId } = req.params;
    const { status } = req.body;

    if (!mongoose.Types.ObjectId.isValid(taskId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid task ID.",
      });
    }

    if (
      !["pending", "in-progress", "completed"].includes(status)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid task status.",
      });
    }

    const progress = await LearningProgress.findOne({
      userId: req.user.id,
      "tasks._id": taskId,
    });

    if (!progress) {
      return res.status(404).json({
        success: false,
        message: "Learning task not found.",
      });
    }

    const task = progress.tasks.id(taskId);

    task.status = status;

    task.completedAt =
      status === "completed" ? new Date() : null;

    await progress.save();

    res.json({
      success: true,
      message: "Task status updated.",
      progress,
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      success: false,
      message: "Unable to update task status.",
    });
  }
});

// UPDATE INDIVIDUAL SUBTOPIC STATUS
router.patch(
  "/tasks/:taskId/subtopics/:subtopicId",
  async (req, res) => {
    try {
      const { taskId, subtopicId } = req.params;
      const { status } = req.body;

      if (
        !mongoose.Types.ObjectId.isValid(taskId) ||
        !mongoose.Types.ObjectId.isValid(subtopicId)
      ) {
        return res.status(400).json({
          success: false,
          message: "Invalid task or subtopic ID.",
        });
      }

      if (!["pending", "completed"].includes(status)) {
        return res.status(400).json({
          success: false,
          message: "Invalid subtopic status.",
        });
      }

      const progress = await LearningProgress.findOne({
        userId: req.user.id,
        "tasks._id": taskId,
      });

      if (!progress) {
        return res.status(404).json({
          success: false,
          message: "Learning task not found.",
        });
      }

      const task = progress.tasks.id(taskId);

      const subtopic = task.subtopics.id(subtopicId);

      if (!subtopic) {
        return res.status(404).json({
          success: false,
          message: "Subtopic not found.",
        });
      }

      // UPDATE SUBTOPIC
      subtopic.status = status;

      subtopic.completedAt =
        status === "completed" ? new Date() : null;

      // AUTOMATICALLY UPDATE PARENT TASK STATUS
      const totalSubtopics = task.subtopics.length;

      const completedSubtopics = task.subtopics.filter(
        (item) => item.status === "completed"
      ).length;

      if (
        totalSubtopics > 0 &&
        completedSubtopics === totalSubtopics
      ) {
        task.status = "completed";
        task.completedAt = new Date();
      } else if (completedSubtopics > 0) {
        task.status = "in-progress";
        task.completedAt = null;
      } else {
        task.status = "pending";
        task.completedAt = null;
      }

      await progress.save();

      res.json({
        success: true,
        message: "Subtopic progress updated successfully.",
        progress,
      });
    } catch (error) {
      console.error(error);

      res.status(500).json({
        success: false,
        message: "Unable to update subtopic progress.",
      });
    }
  }
);
// SAVE STUDY TIME FOR AN INDIVIDUAL SUBTOPIC
router.patch(
  "/tasks/:taskId/subtopics/:subtopicId/time",
  async (req, res) => {
    try {
      const { taskId, subtopicId } = req.params;
      const { seconds } = req.body;

      // VALIDATE IDS
      if (
        !mongoose.Types.ObjectId.isValid(taskId) ||
        !mongoose.Types.ObjectId.isValid(subtopicId)
      ) {
        return res.status(400).json({
          success: false,
          message: "Invalid task or subtopic ID.",
        });
      }

      // VALIDATE STUDY TIME
      if (
        !Number.isInteger(seconds) ||
        seconds <= 0 ||
        seconds > 86400
      ) {
        return res.status(400).json({
          success: false,
          message: "Invalid study time.",
        });
      }

      // FIND USER'S LEARNING PROGRESS
      const progress = await LearningProgress.findOne({
        userId: req.user.id,
        "tasks._id": taskId,
      });

      if (!progress) {
        return res.status(404).json({
          success: false,
          message: "Learning task not found.",
        });
      }

      const task = progress.tasks.id(taskId);

      const subtopic = task.subtopics.id(subtopicId);

      if (!subtopic) {
        return res.status(404).json({
          success: false,
          message: "Subtopic not found.",
        });
      }

      // UPDATE INDIVIDUAL STUDY TIME
      subtopic.totalSeconds =
        (subtopic.totalSeconds || 0) + seconds;

      // UPDATE OVERALL STUDY TIME
      progress.totalSeconds =
        (progress.totalSeconds || 0) + seconds;

      await progress.save();

      res.json({
        success: true,
        message: "Study time saved successfully.",
        subtopicTotalSeconds: subtopic.totalSeconds,
        overallTotalSeconds: progress.totalSeconds,
        progress,
      });
    } catch (error) {
      console.error("Study time error:", error);

      res.status(500).json({
        success: false,
        message: "Unable to save study time.",
      });
    }
  }
);

module.exports = router;