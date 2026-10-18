import { createFileRoute } from '@tanstack/react-router';
import { Mail, CalendarDays, HardDrive, Video, MapPin, ExternalLink } from 'lucide-react';
import { PageHeading } from '@/components/command/screens';
import { Section } from '@/components/command/shared';
import { SUITE_APPS } from '@/lib/os/suite';

const ICONS = { mail: Mail, calendar: CalendarDays, drive: HardDrive, meets: Video, maps: MapPin } as const;
const T = '3BI Suite · 3BI OS';
const D = 'Open 3BI Mail, Calendar, Drive, Meets and Maps from 3BI OS.';

export const Route = createFileRoute('/suite')({
  head: () => ({ meta: [{ title: T }, { name: 'description', content: D }, { property: 'og:title', content: T }, { property: 'og:description', content: D }, { property: 'og:type', content: 'website' }, { name: 'twitter:card', content: 'summary' }] }),
  component: SuiteScreen,
});

function SuiteScreen() {
  return (
    <>
      <PageHeading title="3BI Suite" description="Your five 3BI apps, one account." />
      <Section title="Apps" kicker="3BI">
        {SUITE_APPS.map((a) => {
          const Icon = ICONS[a.id as keyof typeof ICONS];
          return (
            <a key={a.id} href={a.url} target="_blank" rel="noopener" className="event-row">
              <div className="flex items-center gap-3">
                <Icon size={20} />
                <div><strong>{a.name}</strong><span className="muted block">{a.blurb}</span></div>
              </div>
              <ExternalLink size={16} />
            </a>
          );
        })}
      </Section>
      <p className="muted text-sm">Deeper connections (bookings on the Dashboard, Drive sync) will follow once 3BI app access is available.</p>
    </>
  );
}
