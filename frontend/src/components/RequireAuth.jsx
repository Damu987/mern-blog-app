import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function RequireAuth() {

    const { token, loading } = useAuth();
    const location = useLocation();

    // wait until refresh check finishes
    if (loading) {
        return <p>Loading...</p>;
    }

    return (
        token
            ? <Outlet />
            : <Navigate to="/login" state={{ from: location }} replace />
    );
}