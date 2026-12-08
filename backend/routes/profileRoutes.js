const express = require("express");
const router = express.Router();

const auth = require("../middleware/auth");
const User = require("../models/User");

// Get logged-in user's profile
router.get("/", auth, async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select("-password");

    if (!user) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    return res.status(200).json({
      message: "Profile fetched successfully",
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        createdAt: user.createdAt,
      },
    });
  } catch (error) {
    console.error("Profile Error:", error.message);

    return res.status(500).json({
      message: "Unable to fetch profile",
    });
  }
});

module.exports = router;