const express = require("express");
const cors = require("cors");
require("dotenv").config();

const connectDB = require("./config/db");

const app = express();

app.use(cors());
app.use(express.json());

const authRoutes = require("./routes/authRoutes");
const profileRoutes = require("./routes/profileRoutes");
const resumeRoutes = require("./routes/resumeRoutes");
const jobMatchRoutes = require("./routes/jobMatchRoutes");
const learningProgressRoutes = require("./routes/learningProgressRoutes");
const jobApplicationRoutes = require("./routes/jobApplicationRoutes");
const aiRoutes = require("./routes/aiRoutes");

// API ROUTES

app.use("/api/auth", authRoutes);
app.use("/api/profile", profileRoutes);
app.use("/api/resume", resumeRoutes);
app.use("/api/job-matches", jobMatchRoutes);
app.use("/api/learning-progress", learningProgressRoutes);
app.use("/api/job-applications", jobApplicationRoutes);
app.use("/api/ai", aiRoutes);

// HOME ROUTE

app.get("/", (req, res) => {
  res.send("Backend running 🚀");
});

// SERVER

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  await connectDB();

  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
};

startServer();