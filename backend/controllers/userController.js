
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const crypto = require("crypto");
const User = require("../models/User");

// Temporary OTP storage (local college demo only)
const demoOtpStore = new Map();

const normalizeEmail = (email) =>
    String(email).trim().toLowerCase();

const normalizeDemoId = (id) =>
    String(id).replace(/\s/g, "");

// Generate Demo OTP
const sendDemoOtp = async (req, res) => {
    try {
        const { email, demoAadhaar } = req.body;

        if (!email || !demoAadhaar) {
            return res.status(400).json({
                message: "Email and Demo ID are required",
            });
        }

        const normalizedEmail = normalizeEmail(email);
        const cleanDemoId = normalizeDemoId(demoAadhaar);

        if (!/^\d{12}$/.test(cleanDemoId)) {
            return res.status(400).json({
                message: "Demo ID must contain exactly 12 digits",
            });
        }

        const userExists = await User.findOne({
            email: normalizedEmail,
        });

        if (userExists) {
            return res.status(400).json({
                message: "User already exists. Please login.",
            });
        }

        const key = `${normalizedEmail}:${cleanDemoId}`;
        const previousOtp = demoOtpStore.get(key);

        if (
            previousOtp &&
            Date.now() - previousOtp.generatedAt < 30000
        ) {
            return res.status(429).json({
                message: "Please wait 30 seconds before requesting another OTP",
            });
        }

        const otp = crypto.randomInt(100000, 1000000).toString();

        demoOtpStore.set(key, {
            otp,
            expiresAt: Date.now() + 5 * 60 * 1000,
            generatedAt: Date.now(),
            attempts: 0,
            verified: false,
        });

        console.log("--------------------------------");
        console.log("       BIDBUD DEMO OTP");
        console.log("Email:", normalizedEmail);
        console.log("OTP:", otp);
        console.log("Expires in: 5 minutes");
        console.log("--------------------------------");

        return res.status(200).json({
            message: "Demo OTP generated successfully. Please enter your OTP.",
            expiresIn: "5 minutes",
        });

    } catch (error) {
        console.error("Demo OTP error:", error);

        return res.status(500).json({
            message: "Unable to generate Demo OTP",
        });
    }
};


// Verify Demo OTP
const verifyDemoOtp = async (req, res) => {
    try {
        const { email, demoAadhaar, otp } = req.body;

        if (!email || !demoAadhaar || !otp) {
            return res.status(400).json({
                message: "Email, Demo ID and OTP are required",
            });
        }

        const normalizedEmail = normalizeEmail(email);
        const cleanDemoId = normalizeDemoId(demoAadhaar);
        const key = `${normalizedEmail}:${cleanDemoId}`;

        const otpData = demoOtpStore.get(key);

        if (!otpData) {
            return res.status(400).json({
                message: "Please generate OTP first",
            });
        }

        if (Date.now() > otpData.expiresAt) {
            demoOtpStore.delete(key);

            return res.status(400).json({
                message: "OTP has expired. Please generate a new OTP",
            });
        }

        if (otpData.verified) {
            return res.status(200).json({
                message: "OTP already verified successfully",
            });
        }

        if (otpData.attempts >= 5) {
            demoOtpStore.delete(key);

            return res.status(429).json({
                message: "Maximum OTP attempts exceeded. Generate a new OTP",
            });
        }

        if (String(otp).trim() !== otpData.otp) {
            otpData.attempts += 1;

            return res.status(400).json({
                message: "Invalid OTP. Please try again",
            });
        }

        otpData.verified = true;

        return res.status(200).json({
            message: "Demo OTP verified successfully",
        });

    } catch (error) {
        console.error("OTP verification error:", error);

        return res.status(500).json({
            message: "Unable to verify OTP",
        });
    }
};


// Register User
const registerUser = async (req, res) => {
    try {
        const {
            username,
            email,
            password,
            confirmPassword,
            demoAadhaar,
        } = req.body;

        if (
            !username ||
            !email ||
            !password ||
            !confirmPassword ||
            !demoAadhaar
        ) {
            return res.status(400).json({
                message: "Please fill all required fields",
            });
        }

        const normalizedEmail = normalizeEmail(email);
        const cleanDemoId = normalizeDemoId(demoAadhaar);

        if (!/^\d{12}$/.test(cleanDemoId)) {
            return res.status(400).json({
                message: "Demo ID must contain exactly 12 digits",
            });
        }

        if (password !== confirmPassword) {
            return res.status(400).json({
                message: "Passwords do not match",
            });
        }

        if (password.length < 6) {
            return res.status(400).json({
                message: "Password must be at least 6 characters",
            });
        }

        const userExists = await User.findOne({
            email: normalizedEmail,
        });

        if (userExists) {
            return res.status(400).json({
                message: "User already exists. Please login.",
            });
        }

        const key = `${normalizedEmail}:${cleanDemoId}`;
        const otpData = demoOtpStore.get(key);

        if (
            !otpData ||
            !otpData.verified ||
            Date.now() > otpData.expiresAt
        ) {
            return res.status(400).json({
                message: "Please verify your Demo OTP before signup",
            });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const newUser = await User.create({
            username: username.trim(),
            email: normalizedEmail,
            password: hashedPassword,
        });

        // OTP is removed after successful registration
        demoOtpStore.delete(key);

        return res.status(201).json({
            message: "Registration successful",
            user: {
                _id: newUser._id,
                username: newUser.username,
                email: newUser.email,
            },
        });

    } catch (error) {
        console.error("Registration error:", error);

        return res.status(500).json({
            message: "Registration failed",
        });
    }
};


// Login User
const loginUser = async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                message: "Email and password are required",
            });
        }

        const normalizedEmail = normalizeEmail(email);

        const user = await User.findOne({
            email: normalizedEmail,
        });

        if (!user) {
            return res.status(400).json({
                message: "Invalid email or password",
            });
        }

        const isPasswordCorrect = await bcrypt.compare(
            password,
            user.password
        );

        if (!isPasswordCorrect) {
            return res.status(400).json({
                message: "Invalid email or password",
            });
        }

        const token = jwt.sign(
            {
                id: user._id,
                userId: user._id,
            },
            process.env.JWT_SECRET,
            { expiresIn: "7d" }
        );

        res.cookie("token", token, {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: "lax",
            maxAge: 7 * 24 * 60 * 60 * 1000,
        });

        return res.status(200).json({
            message: "Login successful",
            token,
            user: {
                _id: user._id,
                username: user.username,
                email: user.email,
            },
        });

    } catch (error) {
        console.error("Login error:", error);

        return res.status(500).json({
            message: "Login failed",
        });
    }
};


// Get User Profile
const getProfile = async (req, res) => {
    try {
        const userId =
            req.user?.id ||
            req.user?.userId ||
            req.user?._id;

        if (!userId) {
            return res.status(401).json({
                message: "Unauthorized user",
            });
        }

        const user = await User.findById(userId).select("-password");

        if (!user) {
            return res.status(404).json({
                message: "User not found",
            });
        }

        return res.status(200).json({
            user,
        });

    } catch (error) {
        console.error("Profile error:", error);

        return res.status(500).json({
            message: "Unable to fetch profile",
        });
    }
};


// Logout User
const logoutUser = async (req, res) => {
    try {
        res.clearCookie("token", {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: "lax",
        });

        return res.status(200).json({
            message: "Logout successful",
        });

    } catch (error) {
        console.error("Logout error:", error);

        return res.status(500).json({
            message: "Logout failed",
        });
    }
};


// Export all controller functions
module.exports = {
    registerUser,
    sendDemoOtp,
    verifyDemoOtp,
    loginUser,
    getProfile,
    logoutUser,
};
