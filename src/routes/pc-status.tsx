import { createFileRoute } from "@tanstack/react-router";
import { PcStatusScreen } from "@/components/command/pc-status";

export const Route = createFileRoute("/pc-status")({
  head: () => ({
    meta: [
      { title: "PC Status · Cody’s Command Center" },
      { name: "description", content: "Live CPU, memory, disk and network usage from your PC, with a 10-minute trend." },
      { property: "og:title", content: "PC Status · Cody’s Command Center" },
      { property: "og:description", content: "At-a-glance live readings from your Windows PC." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: PcStatusScreen,
});
