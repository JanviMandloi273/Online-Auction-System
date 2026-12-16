
import { useState, useEffect } from "react";
import axios from "axios";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import {
    FiUser,
    FiMail,
    FiLock,
    FiShield,
    FiCheckCircle,
} from "react-icons/fi";
import { AiOutlineLoading3Quarters } from "react-icons/ai";

function Signup() {
    const [username, setUsername] = useState("");
    const [email, setEmail] = useState("");
    const [demoAadhaar, setDemoAadhaar] = useState("");
    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");

    const [otp, setOtp] = useState("");
    const [otpSent, setOtpSent] = useState(false);
    const [otpVerified, setOtpVerified] = useState(false);

    const [loading, setLoading] = useState(false);
    const [otpLoading, setOtpLoading] = useState(false);
    const [verifyLoading, setVerifyLoading] = useState(false);

    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const navigate = useNavigate();
    const { isLoggedIn } = useAuth();

    useEffect(() => {
        if (isLoggedIn) {
            navigate("/profile");
        }
    }, [isLoggedIn, navigate]);

    // Reset OTP if email or Demo ID changes
    useEffect(() => {
        setOtpSent(false);
        setOtpVerified(false);
        setOtp("");
    }, [email, demoAadhaar]);

    // Generate Demo OTP
    const handleGenerateOtp = async () => {
        setError("");
        setSuccess("");

        if (!email.trim()) {
            setError("Please enter your email address");
            return;
        }

        if (!/^\d{12}$/.test(demoAadhaar)) {
            setError("Demo ID must contain exactly 12 digits");
            return;
        }

        setOtpLoading(true);

        try {
            const res = await axios.post(
                "/api/users/send-demo-otp",
                {
                    email: email.trim(),
                    demoAadhaar,
                },
                { withCredentials: true }
            );

            setOtpSent(true);
            setOtpVerified(false);
            setOtp("");

            setSuccess(
                res.data.message ||
                "Demo OTP generated successfully. Enter your OTP to continue."
            );
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to generate OTP"
            );
        } finally {
            setOtpLoading(false);
        }
    };

    // Verify Demo OTP
    const handleVerifyOtp = async () => {
        setError("");
        setSuccess("");

        if (!/^\d{6}$/.test(otp)) {
            setError("Please enter a valid 6-digit OTP");
            return;
        }

        setVerifyLoading(true);

        try {
            const res = await axios.post(
                "/api/users/verify-demo-otp",
                {
                    email: email.trim(),
                    demoAadhaar,
                    otp,
                },
                { withCredentials: true }
            );

            setOtpVerified(true);
            setSuccess(
                res.data.message || "Demo ID verified successfully!"
            );
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "OTP verification failed"
            );
        } finally {
            setVerifyLoading(false);
        }
    };

    // Register Account
    const handleSignup = async (e) => {
        e.preventDefault();

        setError("");
        setSuccess("");

        if (!otpVerified) {
            setError("Please verify your Demo ID first");
            return;
        }

        if (password !== confirmPassword) {
            setError("Passwords do not match");
            return;
        }

        if (password.length < 6) {
            setError("Password must be at least 6 characters");
            return;
        }

        setLoading(true);

        try {
            const res = await axios.post(
                "/api/users/register",
                {
                    username,
                    email: email.trim(),
                    demoAadhaar,
                    password,
                    confirmPassword,
                },
                { withCredentials: true }
            );

            if (res.status === 201) {
                navigate("/login", {
                    state: {
                        message: "Account created successfully. Please login.",
                    },
                });
            }
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "An error occurred during registration"
            );
        } finally {
            setLoading(false);
        }
    };

    const inputClass =
        "w-full py-3 pl-12 pr-4 bg-white text-gray-800 rounded-xl outline-none border border-purple-200 focus:ring-2 focus:ring-purple-400 focus:border-purple-400 transition disabled:bg-gray-100";

    return (
        <div className="flex items-center justify-center min-h-screen px-4 py-10 bg-gradient-to-br from-purple-100 via-pink-50 to-indigo-100">

            <div className="w-full max-w-md overflow-hidden bg-white rounded-3xl shadow-2xl border border-purple-100">

                <div className="h-2 bg-gradient-to-r from-purple-600 via-pink-500 to-indigo-500" />

                <div className="p-8 sm:p-10">

                    {/* Header */}
                    <div className="text-center mb-8">
                        <div className="inline-flex items-center justify-center w-20 h-20 mb-4 text-4xl rounded-2xl bg-gradient-to-br from-purple-500 to-pink-500 shadow-lg">
                            🔨
                        </div>

                        <p className="text-sm font-bold tracking-widest uppercase text-purple-500">
                            Join BidBud
                        </p>

                        <h1 className="mt-2 text-3xl font-extrabold text-gray-800">
                            Create Account
                        </h1>

                        <p className="mt-2 text-gray-500">
                            Start bidding and discover amazing deals.
                        </p>
                    </div>

                    <form onSubmit={handleSignup} className="space-y-5">

                        {/* Username */}
                        <div>
                            <label className="block mb-2 text-sm font-bold text-gray-700">
                                Username
                            </label>

                            <div className="relative">
                                <FiUser className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-purple-500" />

                                <input
                                    type="text"
                                    className={inputClass}
                                    placeholder="Choose a username"
                                    value={username}
                                    onChange={(e) => setUsername(e.target.value)}
                                    required
                                />
                            </div>
                        </div>

                        {/* Email */}
                        <div>
                            <label className="block mb-2 text-sm font-bold text-gray-700">
                                Email Address
                            </label>

                            <div className="relative">
                                <FiMail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-purple-500" />

                                <input
                                    type="email"
                                    className={inputClass}
                                    placeholder="Enter your email"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    required
                                />
                            </div>
                        </div>

                        {/* Demo Aadhaar ID */}
                        <div>
                            <label className="block mb-2 text-sm font-bold text-gray-700">
                                Demo Aadhaar ID (12 digits)
                            </label>

                            <div className="relative">
                                <FiShield className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-purple-500" />

                                <input
                                    type="text"
                                    inputMode="numeric"
                                    maxLength={12}
                                    className={inputClass}
                                    placeholder="Enter dummy 12-digit ID"
                                    value={demoAadhaar}
                                    disabled={otpVerified}
                                    onChange={(e) =>
                                        setDemoAadhaar(
                                            e.target.value
                                                .replace(/\D/g, "")
                                                .slice(0, 12)
                                        )
                                    }
                                    required
                                />
                            </div>

                            <p className="mt-2 text-xs text-red-600">
                                Demo only. Do not enter your real Aadhaar number.
                            </p>
                        </div>

                        {/* Generate OTP */}
                        <button
                            type="button"
                            onClick={handleGenerateOtp}
                            disabled={
                                otpLoading ||
                                otpVerified ||
                                !email.trim() ||
                                demoAadhaar.length !== 12
                            }
                            className="w-full py-3 text-white font-bold rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 hover:shadow-lg transition disabled:opacity-50"
                        >
                            {otpLoading ? (
                                <span className="flex items-center justify-center gap-2">
                                    <AiOutlineLoading3Quarters className="animate-spin" />
                                    Generating OTP...
                                </span>
                            ) : otpVerified ? (
                                "OTP Verified ✓"
                            ) : (
                                "Generate Demo OTP"
                            )}
                        </button>

                        {/* Enter OTP - Number is not displayed on website */}
                        {otpSent && !otpVerified && (
                            <div>
                                <div className="p-3 mb-3 text-sm text-green-700 bg-green-50 border border-green-200 rounded-xl">
                                    <FiCheckCircle className="inline mr-2" />
                                    Demo OTP generated successfully.
                                </div>

                                <label className="block mb-2 text-sm font-bold text-gray-700">
                                    Enter 6-digit OTP
                                </label>

                                <input
                                    type="text"
                                    inputMode="numeric"
                                    maxLength={6}
                                    className="w-full py-3 px-4 bg-white text-gray-800 rounded-xl outline-none border border-purple-200 focus:ring-2 focus:ring-purple-400 transition tracking-widest text-center font-bold"
                                    placeholder="Enter OTP"
                                    value={otp}
                                    onChange={(e) =>
                                        setOtp(
                                            e.target.value
                                                .replace(/\D/g, "")
                                                .slice(0, 6)
                                        )
                                    }
                                />

                                <button
                                    type="button"
                                    onClick={handleVerifyOtp}
                                    disabled={
                                        verifyLoading ||
                                        otp.length !== 6
                                    }
                                    className="w-full mt-3 py-3 text-purple-700 font-bold rounded-xl border-2 border-purple-500 hover:bg-purple-50 transition disabled:opacity-50"
                                >
                                    {verifyLoading
                                        ? "Verifying..."
                                        : "Verify OTP"}
                                </button>
                            </div>
                        )}

                        {/* Verification Success */}
                        {otpVerified && (
                            <div className="flex items-center justify-center gap-2 p-3 text-green-700 bg-green-50 border border-green-200 rounded-xl font-bold">
                                <FiCheckCircle className="w-5 h-5" />
                                Demo ID Verified Successfully
                            </div>
                        )}

                        {/* Password */}
                        <div>
                            <label className="block mb-2 text-sm font-bold text-gray-700">
                                Password
                            </label>

                            <div className="relative">
                                <FiLock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-purple-500" />

                                <input
                                    type="password"
                                    className={inputClass}
                                    placeholder="Create a password"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    required
                                />
                            </div>
                        </div>

                        {/* Confirm Password */}
                        <div>
                            <label className="block mb-2 text-sm font-bold text-gray-700">
                                Confirm Password
                            </label>

                            <div className="relative">
                                <FiLock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-purple-500" />

                                <input
                                    type="password"
                                    className={inputClass}
                                    placeholder="Confirm your password"
                                    value={confirmPassword}
                                    onChange={(e) => setConfirmPassword(e.target.value)}
                                    required
                                />
                            </div>
                        </div>

                        {/* Error */}
                        {error && (
                            <div className="p-3 text-sm text-red-600 bg-red-50 border border-red-200 rounded-xl text-center">
                                ⚠️ {error}
                            </div>
                        )}

                        {/* Success */}
                        {success && (
                            <div className="p-3 text-sm text-green-700 bg-green-50 border border-green-200 rounded-xl text-center">
                                {success}
                            </div>
                        )}

                        {/* Create Account */}
                        <button
                            type="submit"
                            disabled={loading || !otpVerified}
                            className="w-full py-3.5 text-white font-bold text-lg rounded-xl bg-gradient-to-r from-purple-600 via-pink-500 to-indigo-600 hover:shadow-lg hover:scale-[1.01] transition disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            {loading ? (
                                <span className="flex items-center justify-center gap-2">
                                    <AiOutlineLoading3Quarters className="w-5 h-5 animate-spin" />
                                    Creating Account...
                                </span>
                            ) : (
                                "Create Account →"
                            )}
                        </button>

                    </form>

                    {/* Login Link */}
                    <div className="mt-6 text-center">
                        <p className="text-gray-500">
                            Already have an account?{" "}
                            <Link
                                to="/login"
                                className="font-bold text-purple-600 hover:text-pink-600 hover:underline"
                            >
                                Login
                            </Link>
                        </p>
                    </div>

                    <p className="mt-6 text-center text-xs text-gray-400">
                        Bid smarter. Win better. 💜
                    </p>

                </div>
            </div>
        </div>
    );
}

export default Signup;
