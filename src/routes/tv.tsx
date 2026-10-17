import { createFileRoute } from "@tanstack/react-router";
import { PcStatusScreen } from "@/components/command/pc-status";

export const Route = createFileRoute("/tv")({
  head: () => ({
    meta: [
      { title: "TV PC Monitor · Cody’s Command Center" },
      { name: "description", content: "Full-screen live CPU, memory, disk and network readings from your PC, sized for the TV." },
      { property: "og:title", content: "TV PC Monitor · Cody’s Command Center" },
      { property: "og:description", content: "Watch your PC's live readings full screen on the TV." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: () => <PcStatusScreen tv />,
});
