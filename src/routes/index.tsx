import { createFileRoute, Link } from "@tanstack/react-router";
import { Tv, Monitor, Smartphone, Mail, CalendarDays, HardDrive, Video, MapPin, Gamepad2, Activity, Sparkles, FolderLock, ShieldCheck, EyeOff, BadgeCheck } from "lucide-react";
import { SiteLayout, Cta } from "@/components/site/site-layout";
import { pageHead, PARENT, orgJsonLd } from "@/lib/site/public";

export const Route = createFileRoute("/")({
  head: () => {
    const h = pageHead("/", "3ʙɪ OS — The operating system for your 3ʙɪ business", "Run 3ʙɪ Mail, Calendar, Drive, Meets and Maps from your TV, PC and phone, with live PC status and an assistant that waits for your approval.");
    const img = "https://os.3bi.io/og-home.jpg";
    return {
      ...h,
      meta: [
        ...h.meta,
        { property: "og:image", content: img },
        { property: "og:image:width", content: "1200" },
        { property: "og:image:height", content: "630" },
        { property: "og:image:alt", content: "3ʙɪ OS — The operating system for your business, shown on the TV Desktop." },
        { name: "twitter:image", content: img },
      ],
      scripts: [{ type: "application/ld+json", children: orgJsonLd() }],
    };
  },
  component: Home,
});

const APPS = [
  [Mail, "Mail", "Every alias in one inbox, readable from the couch."],
  [CalendarDays, "Calendar", "Bookings and events on the big screen."],
  [HardDrive, "Drive", "Private files that open right on the TV."],
  [Video, "Meets", "Join calls from any screen."],
  [MapPin, "Maps", "Directions to your next visit."],
] as const;
const HIGHLIGHTS = [
  [Gamepad2, "TV launcher & remote", "Big cards, channel numbers and arrow-key control built for a living-room or lobby screen."],
  [Activity, "Live PC status", "CPU, memory, disk and network from your PC, refreshed every few seconds."],
  [Sparkles, "Approval-first assistant", "Answers from your real data. Nothing changes until you say yes."],
  [FolderLock, "Private Drive", "Folders, imports, share links and a full-screen viewer for video, PDF and sheets."],
] as const;
const FAQ = [
  ["Do I need a 3ʙɪ account?", "Yes. 3ʙɪ OS runs on top of your 3ʙɪ account, which is free to start."],
  ["Which devices work?", "Any modern browser, an installable phone app, a Windows companion for PC readings and an LG webOS TV app."],
  ["Is this a replacement for Windows?", "Not yet. Today 3ʙɪ OS runs alongside your devices; a native system is a long-term project."],
  ["Can the assistant act on its own?", "No. Every change it suggests waits for your approval."],
] as const;

function Home() {
  return (
    <SiteLayout>
      <section className="site-hero">
        <p className="site-kicker">3ʙɪ OS</p>
        <h1>The operating system for your <em>business</em>.</h1>
        <p className="site-lead">Mail, bookings, files, calls and directions — plus your PC and phone — on one calm screen you control from a TV remote, a keyboard or your thumb.</p>
        <div className="site-row">
          <a className="site-btn lg" href="https://3bi.io">Get started free</a>
          <Link className="site-btn ghost lg" to="/features">See what it does</Link>
        </div>
        <p className="site-note">A {PARENT.name} (3BI) product · Uses your 3ʙɪ account</p>
        <div className="site-devices">
          {[[Tv, "TV"], [Monitor, "PC"], [Smartphone, "Phone"]].map(([I, l]: any) => (
            <span key={l}><I size={18} /> {l}</span>
          ))}
        </div>
      </section>

      <section className="site-section">
        <p className="site-kicker">Five apps, one system</p>
        <h2>Your 3ʙɪ suite becomes the home screen.</h2>
        <div className="site-grid five">
          {APPS.map(([I, t, d]) => (
            <article key={t} className="site-card"><I /><h3>{t}</h3><p>{d}</p></article>
          ))}
        </div>
      </section>

      <section className="site-section">
        <p className="site-kicker">Highlights</p>
        <h2>Built for the screen on the wall.</h2>
        <div className="site-grid two">
          {HIGHLIGHTS.map(([I, t, d]) => (
            <article key={t} className="site-card"><I /><h3>{t}</h3><p>{d}</p></article>
          ))}
        </div>
      </section>

      <section className="site-section">
        <p className="site-kicker">Trust</p>
        <h2>Your business stays yours.</h2>
        <div className="site-grid three">
          {[[ShieldCheck, "Private by default", "Your data is visible only to your signed-in account."], [EyeOff, "No ads", "No tracking for advertising, ever."], [BadgeCheck, "You approve AI", "Suggestions wait for your review before anything changes."]].map(([I, t, d]: any) => (
            <article key={t} className="site-card"><I /><h3>{t}</h3><p>{d}</p></article>
          ))}
        </div>
      </section>

      <section className="site-section narrow">
        <p className="site-kicker">From {PARENT.name} (3BI)</p>
        <h2>Built by the company behind your suite.</h2>
        <p className="site-lead">3ʙɪ OS is made by {PARENT.name} (3BI), your local AI resources provider in Durant, OK, serving Bryan County and Texoma. One account, no ads, and AI that only acts after you approve.</p>
        <div className="site-row">
          <a className="site-btn" href={PARENT.url}>Visit 3bi.io</a>
          <a className="site-btn ghost" href={PARENT.links.business}>About {PARENT.name}</a>
        </div>
      </section>

      <section className="site-section narrow">
        <h2>Questions</h2>
        {FAQ.map(([q, a]) => (
          <details key={q} className="site-faq"><summary>{q}</summary><p>{a}</p></details>
        ))}
      </section>
      <Cta />
    </SiteLayout>
  );
}
