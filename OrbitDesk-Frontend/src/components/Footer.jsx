export default function Footer() {
    return (
        <footer className="site-footer">
            <div className="container footer-inner">
                <span>© {new Date().getFullYear()} OrbitDesk</span>
                <span>Task management workspace</span>
            </div>
        </footer>
    );
}
