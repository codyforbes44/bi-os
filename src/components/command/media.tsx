import { useState, useRef } from "react";
import { Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { Button } from "@/components/ui/button";
import {
  Plus,
  Search,
  ChevronLeft,
  ChevronRight,
  Mail,
  Send,
  Play,
  Trash2,
  Monitor,
  Activity,
  MemoryStick,
  HardDrive,
  Wifi,
  Sparkles,
  Square,
  Download,
  ContactRound,
  CalendarDays,
  CheckCircle2,
  ArrowUpRight,
  Save,
} from "lucide-react";
import { useCommand, type Entry } from "./context";
import { Section, Empty, TaskRows, AddAction, IconButton } from "./shared";
import { createEvent, sendEmail, pairPC } from "@/lib/command/services.functions";
import { TIME_ZONE, youtubeId, telemetryIsFresh } from "@/lib/command/rules";
import type { PcInventory } from "@/lib/platform/bridge";
import mountain from "@/assets/focus-landscape.jpg";
import { toast } from "sonner";
import { SettingsSources } from "./settings-sources";
import {
  formatClock,
  formatDay,
  formatTime,
  formatDateTime,
  formatZoneName,
  dayKey,
} from "@/lib/time/format";
import { youtubePlaylistId } from "@/lib/command/settings";
import { PageHeading, EntryDialog } from "./common";
export function MediaScreen() {
  const c = useCommand();
  const [url, setUrl] = useState("");
  const [title, setTitle] = useState("");
  const videos = c.entries.filter((e: Entry) => e.kind === "video");
  return (
    <>
      <PageHeading title="Media" description="A soundtrack for whatever comes next." />
      <div className="media-landscape">
        <img src={mountain} alt="Misty mountains and evergreen forest" width={1024} height={1024} />
        <div>
          <span className="eyebrow">MAKE ROOM FOR FOCUS</span>
          <h2>Your listening space.</h2>
          <span>YouTube · Personal queue</span>
        </div>
      </div>
      <Section title="Add to your queue">
        <form
          className="media-add"
          onSubmit={async (e) => {
            e.preventDefault();
            const id = youtubeId(url);
            if (!id) {
              toast.error("Enter a valid YouTube video link");
              return;
            }
            if (await c.persist("video", title || "YouTube video", { videoId: id, url })) {
              setUrl("");
              setTitle("");
              toast.success("Added to queue");
            }
          }}
        >
          <input
            required
            type="url"
            placeholder="YouTube video link"
            aria-label="YouTube video link"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
          />
          <input
            placeholder="Video title"
            aria-label="Video title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />
          <Button>
            <Plus />
            Add
          </Button>
        </form>
      </Section>
      <Section title="Playlist sources" kicker="YOUR SOUNDTRACK">
        {c.settings.playlists.length ? (
          c.settings.playlists.map((p: { name: string; url: string }) => (
            <div className="event-row" key={p.url}>
              <Play className="text-primary" />
              <div>
                <strong>{p.name}</strong>
                <span>YouTube playlist</span>
              </div>
              <IconButton
                label={"Play playlist " + p.name}
                onClick={() => {
                  const id = youtubePlaylistId(p.url);
                  if (id) c.playPlaylist(id, p.name);
                }}
              >
                <Play />
              </IconButton>
            </div>
          ))
        ) : (
          <Empty text="No playlist sources saved" icon={Play} />
        )}
        <Button asChild variant="outline" className="self-start mt-3">
          <Link to="/settings">
            Playlist settings
            <ArrowUpRight />
          </Link>
        </Button>
      </Section>
      <Section title="Your queue" kicker="PICK THE MOMENT">
        {videos.length ? (
          videos.map((v: Entry, i: number) => (
            <div className="event-row" key={v.id}>
              <span className="muted">{String(i + 1).padStart(2, "0")}</span>
              <MusicCover />
              <div>
                <strong>{v.title}</strong>
                <span>YouTube</span>
              </div>
              <IconButton
                label={"Play " + v.title}
                onClick={() => c.setVideo(v.payload["videoId"])}
              >
                <Play />
              </IconButton>
              <IconButton label="Remove video" onClick={() => c.remove(v.id)}>
                <Trash2 />
              </IconButton>
            </div>
          ))
        ) : (
          <Empty text="Your queue is waiting for its first track" icon={Play} />
        )}
      </Section>
    </>
  );
}
function MusicCover() {
  return (
    <img
      className="small-cover"
      src={mountain}
      loading="lazy"
      width={1024}
      height={1024}
      alt="Mountain cover"
    />
  );
}
