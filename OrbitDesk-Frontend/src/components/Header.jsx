import { Link } from "react-router-dom";
import Brand from "./Brand";

const navItems = [
    { label: "Overview", to: "/dashboard", key: "overview" },
    { label: "My tasks", to: "/dashboard?view=tasks", key: "tasks" },
    { label: "In progress", to: "/dashboard?view=tasks&status=IN_PROGRESS", key: "in-progress" },
    { label: "Profile", to: "/dashboard?view=profile", key: "profile" },
];

export default function Header({ profile, active, onAdd, onLogout }) {
    const initial = (profile.fullName || profile.email || "U")[0].toUpperCase();

    return (
        <>
            <header className="topbar">
                <div className="container topbar-inner">
                    <Brand to="/dashboard" />
                    <div className="account">
                        <Link to="/dashboard?view=profile" className="account-link">
                            <span className="avatar" aria-hidden="true">{initial}</span>
                            <span className="account-label">{profile.fullName || profile.email || "My account"}</span>
                        </Link>
                        <button className="button signout" onClick={onLogout}>Sign out</button>
                    </div>
                </div>
            </header>

            <nav className="nav-strip" aria-label="Main navigation">
                <div className="container nav-inner">
                    <div className="nav-links">
                        {navItems.map(item => (
                            <Link key={item.key} to={item.to}
                                className={active === item.key ? "nav-link active" : "nav-link"}
                                aria-current={active === item.key ? "page" : undefined}>
                                {item.label}
                            </Link>
                        ))}
                    </div>
                    <button className="button primary nav-add" onClick={onAdd}>+ Add task</button>
                </div>
            </nav>
        </>
    );
}
