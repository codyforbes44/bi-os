import { createFileRoute } from "@tanstack/react-router";
import { PcStatusScreen } from "@/components/command/pc-status";

export const Route = createFileRoute("/pc-status")({
  head: () => ({
    meta: [{ property: 'og:image', content: 'https://os.3bi.io/og-pc-status.jpg' }, { name: 'twitter:image', content: 'https://os.3bi.io/og-pc-status.jpg' }, { property: 'og:image:width', content: '1200' }, { property: 'og:image:height', content: '630' }, { property: 'og:image:alt', content: 'PC Status — 3BI OS workspace' }, 
      { title: "PC Status · 3ʙɪ OS" },
      { name: "description", content: "Live CPU, memory, disk and network usage from your PC, with a 10-minute trend." },
      { property: "og:title", content: "PC Status · 3ʙɪ OS" },
      { property: "og:description", content: "At-a-glance live readings from your Windows PC." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: PcStatusScreen,
});
