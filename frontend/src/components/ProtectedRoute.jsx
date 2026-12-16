import { Navigate, useLocation } from "react-router-dom";
import PropTypes from "prop-types";
import { useAuth } from "../contexts/AuthContext";

const ProtectedRoute = ({ component: Component, ...rest }) => {
    const location = useLocation();
    const { isLoggedIn, isAuthLoading } = useAuth();

    if (isAuthLoading) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <p className="text-lg">Checking login...</p>
            </div>
        );
    }

    return isLoggedIn ? (
        <Component {...rest} />
    ) : (
        <Navigate to="/login" state={{ from: location }} replace />
    );
};

ProtectedRoute.propTypes = {
    component: PropTypes.elementType.isRequired,
};

export default ProtectedRoute;