import { createFileRoute } from "@tanstack/react-router";
import { Tv, Monitor, Smartphone } from "lucide-react";
import { SiteLayout, Cta } from "@/components/site/site-layout";
import { pageHead } from "@/lib/site/public";
import shareImage from "@/assets/share-devices.jpg";

export const Route = createFileRoute("/devices")({
  head: () => pageHead("/devices", "Devices — 3ʙɪ OS", "Run 3ʙɪ OS on an LG TV, a Windows PC and your phone, with honest notes on what each supports.", { url: "https://os.3bi.io/og-devices.jpg", alt: "TV, PC and phone: one workspace for your screens." }),
  component: Devices,
});

const DEVICES = [
  [Tv, "LG TV", "A webOS app opens 3ʙɪ OS full-screen. Use arrows, OK, numbers and color buttons on the remote.", "Installed today through LG Developer Mode. Portrait screens use the in-app rotation setting."],
  [Monitor, "Windows PC", "Use any browser, plus a small companion that sends PC readings and answers approved lookups.", "The companion is read-only apart from closing an app you approve."],
  [Smartphone, "Phone", "Install from the browser for a full-screen app with offline fallback.", "Android can share battery and connection while the app is open."],
] as const;

function Devices() {
  return (
    <SiteLayout>
      <section className="site-hero small"><p className="site-kicker">Devices</p><h1>One system. Every screen you own.</h1></section>
      <section className="site-section">
        <h2>Supported devices</h2>
        <img src={shareImage} alt="TV, PC and phone: one workspace for your screens." width={1200} height={630} loading="lazy" className="mb-8 block h-auto w-full" />
        <div className="site-grid three">
          {DEVICES.map(([I, t, d, n]) => (
            <article key={t} className="site-card"><I /><h3>{t}</h3><p>{d}</p><p className="site-note">{n}</p></article>
          ))}
        </div>
      </section>
      <Cta />
    </SiteLayout>
  );
}
