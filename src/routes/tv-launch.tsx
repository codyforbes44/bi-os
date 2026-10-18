import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect } from "react";
import { parseTvStart, TV_FLAG_KEY, TV_START_KEY, TV_START_PATH } from "@/lib/os/tv";

export const Route = createFileRoute("/tv-launch")({
  head: () => ({
    meta: [{ property: 'og:image', content: 'https://os.3bi.io/og-tv-launch.jpg' }, { name: 'twitter:image', content: 'https://os.3bi.io/og-tv-launch.jpg' }, { property: 'og:image:width', content: '1200' }, { property: 'og:image:height', content: '630' }, { property: 'og:image:alt', content: 'Opening — 3BI OS workspace' }, 
      { title: "Opening · 3ʙɪ OS" },
      { name: "description", content: "Starting the Command Center TV app on your chosen opening page." },
      { property: "og:title", content: "Opening · 3ʙɪ OS" },
      { property: "og:description", content: "Starting the Command Center TV app." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: TvLaunch,
});

function TvLaunch() {
  const navigate = useNavigate();
  useEffect(() => {
    localStorage.setItem(TV_FLAG_KEY, "1");
    document.documentElement.setAttribute("data-tv", "");
    void navigate({ to: TV_START_PATH[parseTvStart(localStorage.getItem(TV_START_KEY))], replace: true });
  }, [navigate]);
  return <div className="tv-launch">Opening Command Center…</div>;
}
