import { createFileRoute } from "@tanstack/react-router";
import { SiteLayout, Cta } from "@/components/site/site-layout";
import { CONTACT, pageHead, PARENT } from "@/lib/site/public";
import shareImage from "@/assets/share-about.jpg";

export const Route = createFileRoute("/about")({
  head: () => pageHead("/about", "About — 3ʙɪ OS", "3ʙɪ OS is made by Ʒʙɪ (3BI), a local AI resources provider in Durant, OK, serving small businesses across Bryan County and Texoma.", { url: "https://os.3bi.io/og-about.jpg", alt: "Built for small business: local AI resources in Durant, OK." }),
  component: About,
});

function About() {
  return (
    <SiteLayout>
      <section className="site-hero small"><p className="site-kicker">About</p><h1>Small-business power, without enterprise weight.</h1></section>
      <section className="site-section narrow site-prose">
        <img src={shareImage} alt="Built for small business: local AI resources in Durant, OK." width={1200} height={630} loading="lazy" className="mb-8 block h-auto w-full" />
        <p>3ʙɪ OS is a product of {PARENT.name} (3BI), a local AI resources provider based in {CONTACT.location}. We help small businesses and everyday operators across {CONTACT.serviceArea}.</p>
        <p>The 3ʙɪ suite brings Mail, Calendar, Drive, Meets and Maps together around the domain you already own, with no ads and no hidden AI actions.</p>
        <p>3ʙɪ OS is the system layer on top: a home screen for your TV, PC and phone that shows your suite, your devices and your files together, and lets you act with a remote, a keyboard or a tap.</p>
        <p>Our long-term goal is a native operating system. Until then, 3ʙɪ OS runs in the browser and companion apps you already use.</p>
        <h2>Company</h2>
        <dl className="site-facts">
          <div><dt>Company</dt><dd>{PARENT.name}</dd></div>
          <div><dt>Founded</dt><dd>{PARENT.founded}</dd></div>
          <div><dt>Founder</dt><dd>{PARENT.founder}</dd></div>
          <div><dt>Team</dt><dd>{PARENT.team}</dd></div>
          <div><dt>Service area</dt><dd>{CONTACT.serviceArea}</dd></div>
        </dl>
        <a className="site-btn ghost" href={PARENT.url}>More about {PARENT.name} (3BI)</a>
      </section>
      <Cta />
    </SiteLayout>
  );
}
