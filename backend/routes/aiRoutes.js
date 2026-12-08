const express = require("express");

const router = express.Router();

// Python AI Engine URL
const AI_ENGINE_URL =
  process.env.AI_ENGINE_URL || "http://127.0.0.1:8000";


// EXISTING AI TEST ROUTE
router.post("/test", async (req, res) => {
  try {
    const { prompt } = req.body;

    if (!prompt || !prompt.trim()) {
      return res.status(400).json({
        success: false,
        message: "Prompt is required."
      });
    }

    const response = await fetch(`${AI_ENGINE_URL}/ai/test`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ prompt }),
      signal: AbortSignal.timeout(60000)
    });

    const data = await response.json();

    if (!response.ok) {
      return res.status(response.status).json({
        success: false,
        message: data.detail || "AI Engine request failed."
      });
    }

    return res.status(200).json({
      success: true,
      message: "AI Engine connected successfully!",
      model: data.model,
      response: data.response
    });

  } catch (error) {
    console.error("AI Route Error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to communicate with Python AI Engine."
    });
  }
});


// NEW AI CAREER ASSISTANT ROUTE
router.post("/career-assistant", async (req, res) => {
  try {
    const {
      question,
      resume_text,
      skills,
      target_role,
      missing_skills,
      job_description,
      learning_progress
    } = req.body;

    if (!question || !question.trim()) {
      return res.status(400).json({
        success: false,
        message: "Question is required."
      });
    }

    const response = await fetch(
      `${AI_ENGINE_URL}/ai/career-assistant`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          question,
          resume_text: resume_text || "",
          skills: skills || [],
          target_role: target_role || "",
          missing_skills: missing_skills || [],
          job_description: job_description || "",
          learning_progress: learning_progress || ""
        }),
        signal: AbortSignal.timeout(60000)
      }
    );

    const data = await response.json();

    if (!response.ok) {
      return res.status(response.status).json({
        success: false,
        message: data.detail || "Career Assistant request failed."
      });
    }

    return res.status(200).json({
      success: true,
      feature: data.feature,
      model: data.model,
      answer: data.answer
    });

  } catch (error) {
    console.error("Career Assistant Route Error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to communicate with AI Career Assistant."
    });
  }
});


module.exports = router;