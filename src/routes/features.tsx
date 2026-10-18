import { createFileRoute } from "@tanstack/react-router";
import { SiteLayout, Cta } from "@/components/site/site-layout";
import { pageHead } from "@/lib/site/public";
import shareImage from "@/assets/share-features.jpg";

export const Route = createFileRoute("/features")({
  head: () => pageHead("/features", "Features — 3ʙɪ OS", "Desktop launcher, 3ʙɪ apps, live PC status, private Drive, Sheets, PC Chat and an approval-first assistant.", { url: "https://os.3bi.io/og-features.jpg", alt: "Everything on one screen: Mail, Calendar, Drive and PC Chat." }),
  component: Features,
});

const GROUPS = [
  ["Desktop launcher", ["Large app cards and round shortcuts", "Channel numbers, Home and Back on the TV remote", "Your own wallpaper from Drive"]],
  ["3ʙɪ suite", ["Mail, Calendar, Drive, Meets and Maps in one place", "Today's bookings and unread mail on the Dashboard", "One account across every device"]],
  ["PC & phone", ["Live CPU, memory, disk and network trends", "Messages to your PC with pop-up replies", "Android battery and connection while the app is open"]],
  ["Drive & Sheets", ["Folder upload with sub-folders kept", "Expiring share links", "Open video, PDF, Word text and spreadsheets on the TV", "Edit Excel and CSV files"]],
  ["Assistant & PC Chat", ["Answers only from your saved data", "Approved, read-only PC lookups", "Nothing changes without your approval"]],
] as const;

function Features() {
  return (
    <SiteLayout>
      <section className="site-hero small"><p className="site-kicker">Features</p><h1>Everything on one screen.</h1></section>
      <section className="site-section">
        <h2>Workspace features</h2>
        <img src={shareImage} alt="Everything on one screen: Mail, Calendar, Drive and PC Chat." width={1200} height={630} loading="lazy" className="mb-8 block h-auto w-full" />
        <div className="site-grid two">
          {GROUPS.map(([t, items]) => (
            <article key={t} className="site-card"><h3>{t}</h3><ul>{items.map((i) => <li key={i}>{i}</li>)}</ul></article>
          ))}
        </div>
      </section>
      <Cta />
    </SiteLayout>
  );
}
