import { Link } from "@tanstack/react-router";
import type { ReactNode } from "react";
import { LogoMark } from "./logo-mark";
import { useCommand } from "@/components/command/context";
import { SUITE_APPS } from "@/lib/os/suite";
import { CONTACT, PARENT, SUPPORT_EMAIL } from "@/lib/site/public";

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
        <div className="site-brand">
          <Link to="/" className="site-logo" aria-label="3ʙɪ OS home"><LogoMark size={26} /> <span>OS</span></Link>
          <a href={PARENT.url} className="site-by">by {PARENT.name}</a>
        </div>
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
          <Link to="/" className="site-logo" aria-label="3ʙɪ OS home"><LogoMark size={26} /> <span>OS</span></Link>
          <p>The operating system for your 3ʙɪ business — on your TV, PC and phone.</p>
          <p>{PARENT.name} (3BI) · Local AI resources<br />{CONTACT.location} · {CONTACT.serviceArea}</p>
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
          <h4>Company</h4>
          <a href={PARENT.url}>{PARENT.name} (3BI)</a>
          <a href={PARENT.links.business}>Business</a>
          <Link to="/contact">Contact {PARENT.name}</Link>
          <a href={PARENT.links.install}>Download 3ʙɪ</a>
        </div>
        <div>
          <h4>Legal</h4>
          <a href={PARENT.links.privacy}>Privacy</a>
          <a href={PARENT.links.terms}>Terms</a>
          <a href={PARENT.links.aup}>Acceptable use</a>
          <a href={`mailto:${SUPPORT_EMAIL}`}>{SUPPORT_EMAIL}</a>
          <a href={CONTACT.tel}>Call {CONTACT.phone}</a>
          <a href={CONTACT.sms}>Text {CONTACT.phone}</a>
        </div>
        <small>3ʙɪ OS is a product of <a href={PARENT.url}>{PARENT.name} (3BI)</a>. © {new Date().getFullYear()} {PARENT.name}. All rights reserved.</small>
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
