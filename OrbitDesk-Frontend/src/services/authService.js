import { api } from "./api";

// Adjust these paths or payloads if your existing AuthController uses different names.
export async function login(credentials) {
    const response = await api.post("/auth/login", credentials);
    const data = response.data;
    const token = typeof data === "string"
        ? data.trim()
        : data?.token ?? data?.accessToken ?? data?.jwt ?? data?.jwtToken;

    if (typeof token !== "string" || token.split(".").length !== 3) {
        throw new Error("Login response did not contain a JWT.");
    }

    localStorage.setItem("token", token);
    if (credentials.email) {
        localStorage.setItem("orbitdesk.email", credentials.email);
    }
    const fullName = typeof data === "object" && data
        ? data.fullName ?? data.user?.fullName
        : null;

    if (typeof fullName === "string" && fullName.trim()) {
        localStorage.setItem("orbitdesk.fullName", fullName.trim());
    } else {
        localStorage.removeItem("orbitdesk.fullName");
    }

    return token;
}

export async function register(userData) {
    const response = await api.post("/auth/register", userData);
    return response.data;
}

export function logout() {
    localStorage.removeItem("token");
    localStorage.removeItem("orbitdesk.email");
    localStorage.removeItem("orbitdesk.fullName");
}

// JWT claims are used only for presentation and expiry checks.
// The backend, not the browser, authenticates and authorizes requests.
function getTokenClaims() {
    try {
        const token = localStorage.getItem("token");
        if (!token) return {};
        const encoded = token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/");
        const padded = encoded.padEnd(Math.ceil(encoded.length / 4) * 4, "=");
        const bytes = Uint8Array.from(atob(padded), char => char.charCodeAt(0));
        return JSON.parse(new TextDecoder().decode(bytes));
    } catch {
        return {};
    }
}

export function hasSession() {
    const token = localStorage.getItem("token");
    if (!token || token.split(".").length !== 3) return false;
    const { exp } = getTokenClaims();
    return typeof exp !== "number" || exp * 1000 > Date.now();
}

export function getSessionProfile() {
    const claims = getTokenClaims();
    return {
        email: localStorage.getItem("orbitdesk.email")
            || (typeof claims.sub === "string" && claims.sub.includes("@") ? claims.sub : ""),
        fullName: localStorage.getItem("orbitdesk.fullName") || "",
        signedIn: hasSession(),
    };
}
