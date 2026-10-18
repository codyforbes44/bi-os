import { createFileRoute } from "@tanstack/react-router";
import { SiteLayout, Cta } from "@/components/site/site-layout";
import { pageHead, PARENT } from "@/lib/site/public";

export const Route = createFileRoute("/about")({
  head: () => pageHead("/about", "About — 3ʙɪ OS", "3ʙɪ OS is a product of 3ʙɪ, which connects Mail, Calendar, Drive, Meets and Maps around your own domain."),
  component: About,
});

function About() {
  return (
    <SiteLayout>
      <section className="site-hero small"><p className="site-kicker">About</p><h1>Small-business power, without enterprise weight.</h1></section>
      <section className="site-section narrow site-prose">
        <p>3ʙɪ OS is a product of 3ʙɪ. 3ʙɪ is a connected suite — Mail, Calendar, Drive, Meets and Maps — built around the domain you already own, with no ads and no hidden AI actions.</p>
        <p>3ʙɪ OS is the system layer on top: a home screen for your TV, PC and phone that shows your suite, your devices and your files together, and lets you act with a remote, a keyboard or a tap.</p>
        <p>Our long-term goal is a native operating system. Until then, 3ʙɪ OS runs in the browser and companion apps you already use.</p>
        <h2>Company</h2>
        <dl className="site-facts">
          <div><dt>Company</dt><dd>{PARENT.name}</dd></div>
          <div><dt>Founded</dt><dd>{PARENT.founded}</dd></div>
          <div><dt>Founder</dt><dd>{PARENT.founder}</dd></div>
          <div><dt>Team</dt><dd>{PARENT.team}</dd></div>
        </dl>
        <a className="site-btn ghost" href={PARENT.links.business}>More about 3ʙɪ</a>
      </section>
      <Cta />
    </SiteLayout>
  );
}
