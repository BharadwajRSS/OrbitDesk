import { Navigate, Outlet } from "react-router-dom";
import { hasSession } from "../services/authService";

export default function ProtectedRoute() {
    return hasSession() ? <Outlet /> : <Navigate to="/login" replace />;
}
