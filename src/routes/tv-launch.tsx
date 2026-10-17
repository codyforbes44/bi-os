import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect } from "react";
import { parseTvStart, TV_FLAG_KEY, TV_START_KEY, TV_START_PATH } from "@/lib/os/tv";

export const Route = createFileRoute("/tv-launch")({
  head: () => ({
    meta: [
      { title: "Opening · Cody’s Command Center" },
      { name: "description", content: "Starting the Command Center TV app on your chosen opening page." },
      { property: "og:title", content: "Opening · Cody’s Command Center" },
      { property: "og:description", content: "Starting the Command Center TV app." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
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
