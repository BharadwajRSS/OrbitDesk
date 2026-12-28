import { Link } from "react-router-dom";

export default function Brand({ to = "/" }) {
    return (
        <Link to={to} className="brand" aria-label="OrbitDesk home">
            <span className="brand-symbol" aria-hidden="true">O<span /></span>
            <span className="brand-words">
                <strong>OrbitDesk</strong>
                <small>Personal workspace</small>
            </span>
        </Link>
    );
}
