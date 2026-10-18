import { createFileRoute } from "@tanstack/react-router";
import { PcStatusScreen } from "@/components/command/pc-status";

export const Route = createFileRoute("/tv")({
  head: () => ({
    meta: [{ property: 'og:image', content: 'https://os.3bi.io/og-tv.jpg' }, { name: 'twitter:image', content: 'https://os.3bi.io/og-tv.jpg' }, { property: 'og:image:width', content: '1200' }, { property: 'og:image:height', content: '630' }, { property: 'og:image:alt', content: 'TV PC Monitor — 3BI OS workspace' }, 
      { title: "TV PC Monitor · 3ʙɪ OS" },
      { name: "description", content: "Full-screen live CPU, memory, disk and network readings from your PC, sized for the TV." },
      { property: "og:title", content: "TV PC Monitor · 3ʙɪ OS" },
      { property: "og:description", content: "Watch your PC's live readings full screen on the TV." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: () => <PcStatusScreen tv />,
});
