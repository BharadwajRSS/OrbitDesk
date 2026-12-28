import { useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import AuthLayout from "../components/AuthLayout";
import { login, hasSession } from "../services/authService";
import { getErrorMessage } from "../services/api";

export default function Login() {
    const navigate = useNavigate();
    const location = useLocation();
    const [form, setForm] = useState({ email: "", password: "" });
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState("");

    if (hasSession()) return <Navigate to="/dashboard" replace />;

    function handleChange(event) {
        setForm(previous => ({ ...previous, [event.target.name]: event.target.value }));
    }

    async function handleSubmit(event) {
        event.preventDefault();
        if (busy) return;
        setError("");
        setBusy(true);
        try {
            await login({ email: form.email.trim(), password: form.password });
            navigate("/dashboard", { replace: true });
        } catch (err) {
            setError(getErrorMessage(err, "Unable to sign in. Check your credentials and login response."));
        } finally {
            setBusy(false);
        }
    }

    return (
        <AuthLayout>
            <h2>Sign in</h2>
            <p className="muted">Access your OrbitDesk account.</p>
            {location.state?.registered && (
                <p className="alert success" role="status">Account created. Sign in to continue.</p>
            )}
            {error && <p className="alert error" role="alert">{error}</p>}
            <form onSubmit={handleSubmit} className="auth-form">
                <label htmlFor="email">Email address</label>
                <input id="email" type="email" name="email" autoComplete="email"
                    value={form.email} onChange={handleChange} required />
                <label htmlFor="password">Password</label>
                <input id="password" type="password" name="password" autoComplete="current-password"
                    value={form.password} onChange={handleChange} required />
                <button className="button primary full" disabled={busy}>
                    {busy ? "Signing in…" : "Sign in"}
                </button>
            </form>
            <p className="auth-alternate">New to OrbitDesk? <Link to="/register">Create an account</Link></p>
        </AuthLayout>
    );
}
