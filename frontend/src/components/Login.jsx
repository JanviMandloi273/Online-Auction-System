
import { useState, useEffect } from "react";
import axios from "axios";
import { useNavigate, Link, useLocation } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import { FiMail, FiLock } from "react-icons/fi";
import { AiOutlineLoading3Quarters } from "react-icons/ai";

function Login() {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const navigate = useNavigate();
    const location = useLocation();
    const { isLoggedIn, isAuthLoading, login } = useAuth();

    const redirectTo = location.state?.from?.pathname || "/profile";

    useEffect(() => {
        if (!isAuthLoading && isLoggedIn) {
            navigate("/profile", { replace: true });
        }
    }, [isLoggedIn, isAuthLoading, navigate]);

    const handleLogin = async (e) => {
        e.preventDefault();
        setError("");
        setLoading(true);

        try {
            const res = await axios.post(
                "/api/users/login",
                { email, password },
                { withCredentials: true }
            );

            if (res.status === 200) {
                login();
                navigate(redirectTo, { replace: true });
            }
        } catch (err) {
            setError(
                err.response?.data?.message || "An error occurred"
            );
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const inputClass =
        "w-full py-3 pl-12 pr-4 bg-white text-gray-800 rounded-xl outline-none border border-purple-200 focus:ring-2 focus:ring-purple-400 focus:border-purple-400 transition";

    return (
        <div className="flex items-center justify-center min-h-screen px-4 py-10 bg-gradient-to-br from-purple-100 via-pink-50 to-indigo-100">
            <div className="w-full max-w-md overflow-hidden bg-white rounded-3xl shadow-2xl border border-purple-100">
                <div className="h-2 bg-gradient-to-r from-purple-600 via-pink-500 to-indigo-500" />

                <div className="p-8 sm:p-10">
                    <div className="text-center mb-8">
                        <div className="inline-flex items-center justify-center w-20 h-20 mb-4 text-4xl rounded-2xl bg-gradient-to-br from-purple-500 to-pink-500 shadow-lg">
                            🔨
                        </div>

                        <p className="text-sm font-bold tracking-widest uppercase text-purple-500">
                            Welcome Back
                        </p>

                        <h1 className="mt-2 text-3xl font-extrabold text-gray-800">
                            Login to BidBud
                        </h1>

                        <p className="mt-2 text-gray-500">
                            Sign in to continue your bidding journey.
                        </p>
                    </div>

                    <form onSubmit={handleLogin} className="space-y-5">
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

                        <div>
                            <label className="block mb-2 text-sm font-bold text-gray-700">
                                Password
                            </label>

                            <div className="relative">
                                <FiLock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-purple-500" />

                                <input
                                    type="password"
                                    className={inputClass}
                                    placeholder="Enter your password"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    required
                                />
                            </div>
                        </div>

                        {error && (
                            <div className="p-3 text-sm text-red-600 bg-red-50 border border-red-200 rounded-xl text-center">
                                ⚠️ {error}
                            </div>
                        )}

                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full py-3.5 text-white font-bold text-lg rounded-xl bg-gradient-to-r from-purple-600 via-pink-500 to-indigo-600 hover:shadow-lg hover:scale-[1.01] transition disabled:opacity-50"
                        >
                            {loading ? (
                                <span className="flex items-center justify-center gap-2">
                                    <AiOutlineLoading3Quarters className="w-5 h-5 animate-spin" />
                                    Logging in...
                                </span>
                            ) : (
                                "Login →"
                            )}
                        </button>
                    </form>

                    <div className="mt-6 text-center">
                        <p className="text-gray-500">
                            Don{"'"}t have an account?{" "}
                            <Link
                                to="/signup"
                                className="font-bold text-purple-600 hover:text-pink-600 hover:underline"
                            >
                                Sign Up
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

export default Login;
