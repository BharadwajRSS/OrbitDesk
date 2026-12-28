import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import AuthLayout from "../components/AuthLayout";
import { register, hasSession } from "../services/authService";
import { getErrorMessage } from "../services/api";

export default function Register() {
    const navigate = useNavigate();
    const [form, setForm] = useState({
        fullName: "", email: "", password: "", confirmPassword: "",
    });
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
        if (!form.fullName.trim()) {
            setError("Enter your full name.");
            return;
        }
        if (form.password !== form.confirmPassword) {
            setError("Passwords do not match.");
            return;
        }

        setBusy(true);
        try {
            await register({
                fullName: form.fullName.trim(),
                email: form.email.trim(),
                password: form.password,
            });
            navigate("/login", { replace: true, state: { registered: true } });
        } catch (err) {
            setError(getErrorMessage(err, "Unable to create account. Check your registration details."));
        } finally {
            setBusy(false);
        }
    }

    return (
        <AuthLayout>
            <h2>Create an account</h2>
            <p className="muted">Start organizing your work.</p>
            {error && <p className="alert error" role="alert">{error}</p>}
            <form onSubmit={handleSubmit} className="auth-form">
                <label htmlFor="fullName">Full name</label>
                <input id="fullName" name="fullName" autoComplete="name"
                    value={form.fullName} onChange={handleChange} required />
                <label htmlFor="email">Email address</label>
                <input id="email" type="email" name="email" autoComplete="email"
                    value={form.email} onChange={handleChange} required />
                <label htmlFor="password">Password</label>
                <input id="password" type="password" name="password" autoComplete="new-password"
                    value={form.password} onChange={handleChange} required />
                <label htmlFor="confirmPassword">Confirm password</label>
                <input id="confirmPassword" type="password" name="confirmPassword"
                    autoComplete="new-password" value={form.confirmPassword}
                    onChange={handleChange} required />
                <button className="button primary full" disabled={busy}>
                    {busy ? "Creating account…" : "Create account"}
                </button>
            </form>
            <p className="auth-alternate">Already have an account? <Link to="/login">Sign in</Link></p>
        </AuthLayout>
    );
}
