import { createFileRoute } from "@tanstack/react-router";
import { SiteLayout } from "@/components/site/site-layout";
import { pageHead, SUPPORT_EMAIL } from "@/lib/site/public";

export const Route = createFileRoute("/contact")({
  head: () => pageHead("/contact", "Contact — 3ʙɪ OS", "Questions about 3ʙɪ OS? Email the 3ʙɪ support team."),
  component: Contact,
});

function Contact() {
  return (
    <SiteLayout>
      <section className="site-hero small">
        <p className="site-kicker">Contact</p>
        <h1>We're here to help.</h1>
        <p className="site-lead">Email us and a real person will reply.</p>
        <a className="site-btn lg" href={`mailto:${SUPPORT_EMAIL}`}>{SUPPORT_EMAIL}</a>
      </section>
    </SiteLayout>
  );
}
