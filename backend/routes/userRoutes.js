
const express = require("express");

const {
    registerUser,
    sendDemoOtp,
    verifyDemoOtp,
    loginUser,
    getProfile,
    logoutUser,
} = require("../controllers/userController");

const authMiddleware = require("../middleware/authMiddleware");

const router = express.Router();

// Demo OTP routes
router.post("/send-demo-otp", sendDemoOtp);
router.post("/verify-demo-otp", verifyDemoOtp);

// User authentication routes
router.post("/register", registerUser);
router.post("/login", loginUser);

// Protected routes
router.post("/profile", authMiddleware, getProfile);
router.post("/logout", logoutUser);

module.exports = router;
