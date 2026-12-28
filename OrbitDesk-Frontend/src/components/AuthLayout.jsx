import Brand from "./Brand";
import Footer from "./Footer";

export default function AuthLayout({ children }) {
    return (
        <div className="site-shell">
            <header className="topbar">
                <div className="container topbar-inner"><Brand to="/login" /></div>
            </header>
            <main className="container auth-main">
                <section className="auth-intro">
                    <p className="eyebrow">Your personal workspace</p>
                    <h1>Focus on what matters.</h1>
                    <p>Organize your day, prioritize work and track progress in one place.</p>
                    <div className="auth-feature-list">
                        <div><span aria-hidden="true">✓</span> Create and organize tasks</div>
                        <div><span aria-hidden="true">✓</span> Track priorities and deadlines</div>
                        <div><span aria-hidden="true">✓</span> Complete work at your own pace</div>
                    </div>
                </section>
                <section className="auth-card panel">{children}</section>
            </main>
            <Footer />
        </div>
    );
}
