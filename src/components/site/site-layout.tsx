import { Link } from "@tanstack/react-router";
import type { ReactNode } from "react";
import { useCommand } from "@/components/command/context";
import { SUITE_APPS } from "@/lib/os/suite";
import { SUPPORT_EMAIL } from "@/lib/site/public";

const NAV = [
  ["/features", "Features"],
  ["/devices", "Devices"],
  ["/about", "About"],
  ["/contact", "Contact"],
] as const;

export function SiteLayout({ children }: { children: ReactNode }) {
  const c = useCommand();
  return (
    <div className="site">
      <header className="site-header">
        <Link to="/" className="site-logo">3ʙɪ <span>OS</span></Link>
        <nav aria-label="Main">
          {NAV.map(([to, l]) => (
            <Link key={to} to={to} activeProps={{ className: "on" }}>{l}</Link>
          ))}
        </nav>
        <Link to="/home" className="site-btn">{c.session ? "Open OS" : "Sign in"}</Link>
      </header>
      <main>{children}</main>
      <footer className="site-footer">
        <div>
          <Link to="/" className="site-logo">3ʙɪ <span>OS</span></Link>
          <p>The operating system for your 3ʙɪ business — on your TV, PC and phone.</p>
        </div>
        <div>
          <h4>Product</h4>
          {NAV.map(([to, l]) => <Link key={to} to={to}>{l}</Link>)}
          <Link to="/home">Sign in</Link>
        </div>
        <div>
          <h4>3ʙɪ apps</h4>
          {SUITE_APPS.map((a) => <a key={a.id} href={a.url}>{a.name}</a>)}
        </div>
        <div>
          <h4>Legal</h4>
          <a href="https://3bi.io/privacy">Privacy</a>
          <a href="https://3bi.io/terms">Terms</a>
          <a href={`mailto:${SUPPORT_EMAIL}`}>{SUPPORT_EMAIL}</a>
        </div>
        <small>© {new Date().getFullYear()} 3ʙɪ. All rights reserved.</small>
      </footer>
    </div>
  );
}

export function Cta() {
  return (
    <section className="site-cta">
      <h2>Bring your whole business to one screen.</h2>
      <p>Start with a free 3ʙɪ account, then sign in to 3ʙɪ OS on any device.</p>
      <div className="site-row">
        <a className="site-btn lg" href="https://3bi.io">Get started free</a>
        <Link className="site-btn ghost lg" to="/home">Sign in</Link>
      </div>
    </section>
  );
}
