/** The five 3BI suite apps, opened as system apps from 3BI OS. */
export type SuiteApp = { id: string; name: string; url: string; blurb: string };
export const SUITE_APPS: SuiteApp[] = [
  { id: 'mail', name: '3BI Mail', url: 'https://inbox.3bi.io', blurb: 'Domain inbox and aliases' },
  { id: 'calendar', name: '3BI Calendar', url: 'https://3bi.io/calendar', blurb: 'Calendar and bookings' },
  { id: 'drive', name: '3BI Drive', url: 'https://3bi.io/drive', blurb: 'Private file storage' },
  { id: 'meets', name: '3BI Meets', url: 'https://3bi.io/meets', blurb: 'Video meetings by link' },
  { id: 'maps', name: '3BI Maps', url: 'https://3bi.io/maps', blurb: 'Maps and live-traffic directions' },
];
