import { useState, useRef, useEffect } from "react";
import { parseTvStart, TV_START_KEY, type TvStart } from "@/lib/os/tv";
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
export function SettingsScreen() {
  const c = useCommand();
  const settings = c.entries.find((e: Entry) => e.kind === "settings");
  const update = (key: string, value: any) =>
    c.persist("settings", "Workspace settings", { ...c.settings, [key]: value }, settings?.id);
  return (
    <>
      <PageHeading title="Settings" description="Make this space feel like yours." />
      <SettingsSources />
      <Section title="Connected services" kicker="YOUR PERSONAL CONNECTIONS">
        {["Gmail", "Google Calendar"].map((name) => {
          const service = c.data?.services?.find((s: any) => s.name === name);
          return (
            <div className="event-row" key={name}>
              <CheckCircle2
                className={service?.connected ? "text-primary" : "text-muted-foreground"}
              />
              <div>
                <strong>{name}</strong>
                <span>{service?.error || "Private owner connection"}</span>
              </div>
              <span className={`tag ${service?.connected ? "mint" : "neutral"}`}>
                {service?.connected ? "Connected" : c.session ? "Unavailable" : "Sign in to check"}
              </span>
            </div>
          );
        })}
        <div className="event-row">
          <Play />
          <div>
            <strong>YouTube</strong>
            <span>Video links and embedded playback</span>
          </div>
          <span className="tag mint">Ready</span>
        </div>
      </Section>
      <Section title="Display preferences">
        <div className="setting-row">
          <div>
            <strong>Density</strong>
            <span>Workspace spacing</span>
          </div>
          <select
            aria-label="Display density"
            value={c.settings.density || "comfortable"}
            onChange={(e) => update("density", e.target.value)}
          >
            <option value="comfortable">Comfortable</option>
            <option value="compact">Compact</option>
          </select>
        </div>
        <div className="setting-row">
          <div>
            <strong>Text size</strong>
            <span>Reading comfort</span>
          </div>
          <select
            aria-label="Text size"
            value={c.settings.textSize || "normal"}
            onChange={(e) => update("textSize", e.target.value)}
          >
            <option value="normal">Normal</option>
            <option value="large">Large</option>
          </select>
        </div>
        <div className="setting-row">
          <div>
            <strong>Screen rotation</strong>
            <span>For a TV mounted on its side · press R three times to reset</span>
          </div>
          <select
            aria-label="Screen rotation"
            value={c.rotation}
            onChange={(e) =>
              c.deviceRotation === null && c.settings.rotation !== "0"
                ? update("rotation", e.target.value)
                : c.setDeviceRotation(e.target.value)
            }
          >
            <option value="0">Off</option>
            <option value="90">90° (clockwise)</option>
            <option value="270">270° (counter-clockwise)</option>
          </select>
        </div>
        <div className="setting-row">
          <div>
            <strong>Rotation for this screen only</strong>
            <span>Keeps your phone and PC upright</span>
          </div>
          <input
            aria-label="Rotation for this screen only"
            type="checkbox"
            checked={c.deviceRotation !== null || c.settings.rotation === "0"}
            onChange={(e) =>
              e.target.checked ? c.setDeviceRotation(c.rotation) : (update("rotation", c.rotation), c.setDeviceRotation(null))
            }
          />
        </div>
        <TvStartRow />
        <div className="setting-row">
          <div>
            <strong>Notifications</strong>
            <span>Workspace reminders</span>
          </div>
          <input
            aria-label="Enable notifications"
            type="checkbox"
            checked={c.settings.notifications !== false}
            onChange={(e) => update("notifications", e.target.checked)}
          />
        </div>
      </Section>
      <Section title="Windows companion">
        <div className="event-row">
          <Monitor />
          <div>
            <strong>Windows 11 Home</strong>
            <span>Read-only hardware connection</span>
          </div>
          <Button asChild variant="outline" size="sm">
            <Link to="/system">
              Connection
              <ArrowUpRight />
            </Link>
          </Button>
        </div>
      </Section>
    </>
  );
}

/** Saved on this TV only; the LG app's tile reads it when it opens. */
function TvStartRow() {
  const [start, setStart] = useState<TvStart>("desktop");
  useEffect(() => setStart(parseTvStart(localStorage.getItem(TV_START_KEY))), []);
  return (
    <div className="setting-row">
      <div>
        <strong>TV app opens to</strong>
        <span>Saved on this screen · used by the LG TV app tile</span>
      </div>
      <select
        aria-label="TV app opens to"
        value={start}
        onChange={(e) => {
          const v = parseTvStart(e.target.value);
          localStorage.setItem(TV_START_KEY, v);
          setStart(v);
        }}
      >
        <option value="desktop">Desktop</option>
        <option value="monitor">TV PC Monitor</option>
      </select>
    </div>
  );
}
