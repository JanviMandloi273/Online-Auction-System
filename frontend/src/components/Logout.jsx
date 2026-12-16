
import { useEffect } from "react";
import { useAuth } from "../contexts/AuthContext";
import { useNavigate } from "react-router-dom";
import axios from "axios";

const Logout = () => {
    const { logout } = useAuth();
    const navigate = useNavigate();

    useEffect(() => {
        const performLogout = async () => {
            try {
                await axios.post(
                    "/api/users/logout",
                    {},
                    { withCredentials: true }
                );
            } catch (error) {
                console.error("Logout error:", error);
            } finally {
                logout();
                navigate("/login", { replace: true });
            }
        };

        performLogout();
    }, [logout, navigate]);

    return (
        <div className="min-h-screen flex items-center justify-center">
            <div className="bg-white shadow-lg rounded-2xl p-8 text-center">
                <h2 className="text-2xl font-bold text-gray-800">
                    Logging Out...
                </h2>

                <p className="text-gray-500 mt-2">
                    Please wait, you are being logged out.
                </p>
            </div>
        </div>
    );
};

export default Logout;
