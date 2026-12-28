import axios from "axios";

export const API_BASE_URL =
    import.meta.env.VITE_API_BASE_URL || "http://localhost:8080";

export const api = axios.create({
    baseURL: API_BASE_URL,
    timeout: 20000,
});

export function getAuthConfig(signal) {
    const token = localStorage.getItem("token");
    return {
        headers: { Authorization: `Bearer ${token}` },
        ...(signal ? { signal } : {}),
    };
}

export function getErrorMessage(error, fallback) {
    if (error.code === "ECONNABORTED") {
        return "The request timed out. Please try again.";
    }
    if (!error.response) {
        return error.isAxiosError
            ? "Unable to reach the server. Check that Spring Boot is running and CORS is configured."
            : fallback;
    }

    switch (error.response.status) {
        case 400:
            return "Please check the information you entered and try again.";
        case 401:
            return "Authentication failed or your session expired. Please sign in again.";
        case 403:
            return "Access denied. Check your credentials or session.";
        case 404:
            return "The requested item or API endpoint was not found.";
        case 409:
            return "This item already exists or has conflicting information.";
        default:
            return fallback;
    }
}
