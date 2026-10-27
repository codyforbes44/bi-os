import { createFileRoute } from "@tanstack/react-router";
import { SiteLayout } from "@/components/site/site-layout";
import { CONTACT, PARENT, pageHead, SUPPORT_EMAIL } from "@/lib/site/public";
import shareImage from "@/assets/share-contact.jpg";

export const Route = createFileRoute("/contact")({
  head: () => pageHead("/contact", "Contact — 3ʙɪ OS", "Call or text Ʒʙɪ (3BI) at 580-217-8444 or email support@3bi.io. Local AI resources in Durant, OK, serving Bryan County and Texoma.", { url: "https://os.3bi.io/og-contact.jpg", alt: "Talk to 3BI OS support: 580-217-8444 and support@3bi.io." }),
  component: Contact,
});

function Contact() {
  return (
    <SiteLayout>
      <section className="site-hero small">
        <p className="site-kicker">Contact</p>
        <h1>Contact 3ʙɪ OS support.</h1>
        <p className="site-lead">Questions about your setup? Call, text or email us.</p>
        <div className="site-row">
          <a className="site-btn lg" href={CONTACT.tel}>Call {CONTACT.phone}</a>
          <a className="site-btn ghost lg" href={CONTACT.sms}>Text {CONTACT.phone}</a>
          <a className="site-btn ghost lg" href={`mailto:${SUPPORT_EMAIL}`}>{SUPPORT_EMAIL}</a>
        </div>
        <p className="site-note">{PARENT.name} (3BI) · Local AI resources in {CONTACT.location}<br />Serving {CONTACT.serviceArea}</p>
        <a href={PARENT.url}>Visit 3bi.io</a>
      </section>
      <section className="site-section narrow">
        <img src={shareImage} alt="Talk to 3BI OS support: 580-217-8444 and support@3bi.io." width={1200} height={630} loading="lazy" className="block h-auto w-full" />
      </section>
    </SiteLayout>
  );
}
