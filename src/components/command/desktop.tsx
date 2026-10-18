import { Link, useNavigate } from "@tanstack/react-router";
import { ColorLegend } from "./remote";
import { WallpaperPicker, useWallpaperUrl } from "./wallpaper";
import { useEffect, useMemo, useRef, useState, type KeyboardEvent } from "react";
import { toast } from "sonner";
import {
  Activity,
  Globe,
  Music2,
  HardDrive,
  LayoutGrid,
  Sheet,
  ListChecks,
  Cpu,
  CloudSun,
  Mail,
  CalendarDays,
  Settings2,
  Blocks,
  ShieldCheck,
  ContactRound,
  Sparkles,
  ChartNoAxesCombined,
  Wifi,
  WifiOff,
  Monitor,
  Plus,
  Maximize,
  Check,
  type LucideIcon,
} from "lucide-react";
import { useCommand, type Entry } from "./context";
import { Button } from "@/components/ui/button";
import { telemetryIsFresh } from "@/lib/command/rules";
import { formatClock } from "@/lib/time/format";
import {
  cyclePin,
  itemById,
  LAUNCHER_ITEMS,
  moveFocus,
  normalizeLayout,
  type LauncherLayout,
} from "@/lib/os/launcher";

const ICONS: Record<string, LucideIcon> = {
  browser: Globe,
  pcchat: Cpu,
  pcstatus: Activity,
  media: Music2,
  drive: HardDrive,
  dashboard: LayoutGrid,
  sheets: Sheet,
  tasks: ListChecks,
  system: Cpu,
  weather: CloudSun,
  mail: Mail,
  calendar: CalendarDays,
  settings: Settings2,
  apps: Blocks,
  replacement: ShieldCheck,
  contacts: ContactRound,
  assistant: Sparkles,
  analytics: ChartNoAxesCombined,
  suite: Blocks,
};
const COLS = 4;

function useOnline() {
  const [on, setOn] = useState(true);
  useEffect(() => {
    const u = () => setOn(navigator.onLine);
    u();
    window.addEventListener("online", u);
    window.addEventListener("offline", u);
    return () => {
      window.removeEventListener("online", u);
      window.removeEventListener("offline", u);
    };
  }, []);
  return on;
}

export function DesktopScreen() {
  const c = useCommand();
  const navigate = useNavigate();
  const online = useOnline();
  const saved = c.entries.find((e: Entry) => e.kind === "launcher");
  const [layout, setLayout] = useState<LauncherLayout>(() => normalizeLayout(undefined));
  useEffect(() => setLayout(normalizeLayout(saved?.payload)), [saved?.id, saved?.payload]);
  const [editing, setEditing] = useState(false);
  const [focus, setFocus] = useState(0);
  const refs = useRef<Array<HTMLAnchorElement | HTMLButtonElement | null>>([]);
  const pcOnline = telemetryIsFresh(c.data?.pc?.updated_at || null);

  const order = useMemo(() => [...layout.cards, ...layout.shortcuts, "__add"], [layout]);
  useEffect(() => {
    refs.current[focus]?.focus();
  }, [focus]);

  const onKey = (e: KeyboardEvent) => {
    if (!e.key.startsWith("Arrow")) return;
    e.preventDefault();
    // Cards row counts as one row of COLS for vertical movement.
    setFocus((i) => moveFocus(i, e.key, order.length, COLS));
  };

  const save = async (next: LauncherLayout) => {
    setLayout(next);
    if (!c.session) {
      toast("Sign in to keep your desktop layout");
      return;
    }
    try {
      await c.persist("launcher", "Desktop layout", next, saved?.id);
    } catch {
      toast.error("Desktop layout could not be saved");
    }
  };

  const wallUrl = useWallpaperUrl(layout.wallpaperImageId);
  const fullscreen = () => {
    if (!document.fullscreenElement)
      void document.documentElement
        .requestFullscreen()
        .catch(() => toast.error("Full screen is unavailable here"));
  };

  return (
    <div
      className={`launcher wall-${layout.wallpaper}`}
      onKeyDown={onKey}
      style={wallUrl ? { backgroundImage: `linear-gradient(rgb(0 0 0 / 0.35), rgb(0 0 0 / 0.35)), url("${wallUrl}")`, backgroundSize: "cover", backgroundPosition: "center" } : undefined}
    >
      <h1 className="sr-only">Desktop</h1>
      <header className="launcher-status">
        <div className="min-w-0">
          <strong>{c.now ? formatClock(c.now, c.timeZone, c.clockFormat) : "\u00a0"}</strong>
          <span>
            {c.now &&
              c.now.toLocaleDateString("en-US", {
                timeZone: c.timeZone,
                weekday: "long",
                month: "short",
                day: "numeric",
              })}
          </span>
        </div>
        <div className="launcher-indicators">
          <span title={online ? "Internet connected" : "Offline"}>
            {online ? <Wifi /> : <WifiOff />}
          </span>
          <span
            title={pcOnline ? "PC companion online" : "PC companion offline"}
            className={pcOnline ? "" : "off"}
          >
            <Monitor />
          </span>
          <button type="button" onClick={fullscreen} aria-label="Full screen">
            <Maximize />
          </button>
        </div>
      </header>

      <div className="launcher-cards">
        {layout.cards.map((id, i) => {
          const it = itemById(id)!;
          const Icon = ICONS[id] ?? Globe;
          return (
            <Link
              key={id}
              to={it.to}
              ref={(el) => {
                refs.current[i] = el;
              }}
              onFocus={() => setFocus(i)}
              className={`launcher-card tone-${it.tone}`}
            >
              <span className="launcher-card-icon">
                <Icon />
              </span>
              <span>{it.label}</span>
              <small>CH {String(i + 1).padStart(2, "0")} · Open</small>
            </Link>
          );
        })}
      </div>

      <div className="launcher-shortcuts">
        {layout.shortcuts.map((id, j) => {
          const i = layout.cards.length + j;
          const it = itemById(id)!;
          const Icon = ICONS[id] ?? Globe;
          return (
            <Link
              key={id}
              to={it.to}
              ref={(el) => {
                refs.current[i] = el;
              }}
              onFocus={() => setFocus(i)}
              className="launcher-shortcut"
            >
              <span className={`launcher-round tone-${it.tone}`}>
                <Icon />
              </span>
              <span>{it.label}</span>
              <small className="launcher-ch">CH {String(i + 1).padStart(2, "0")}</small>
            </Link>
          );
        })}
        <button
          type="button"
          ref={(el) => {
            refs.current[order.length - 1] = el;
          }}
          onFocus={() => setFocus(order.length - 1)}
          className="launcher-shortcut"
          onClick={() => setEditing((v) => !v)}
        >
          <span className="launcher-round launcher-add">
            <Plus />
          </span>
          <span>{editing ? "Done" : "Add shortcut"}</span>
        </button>
      </div>

      {editing && (
        <section className="launcher-editor" aria-label="Customize desktop">
          <div className="launcher-editor-head">
            <strong>Customize desktop</strong>
            <span>Tap a page: shortcut → large card (max 3) → hidden</span>
            <Button
              size="sm"
              variant="outline"
              onClick={() =>
                save({ ...layout, wallpaper: layout.wallpaper === "aurora" ? "teal" : "aurora" })
              }
            >
              Wallpaper: {layout.wallpaper === "aurora" ? "Aurora" : "Dark teal"}
            </Button>
          </div>
          <WallpaperPicker value={layout.wallpaperImageId} onChange={(id) => save({ ...layout, wallpaperImageId: id })} />
          <div className="launcher-editor-grid">
            {LAUNCHER_ITEMS.map((it) => {
              const Icon = ICONS[it.id] ?? Globe;
              const where = layout.cards.includes(it.id)
                ? "Card"
                : layout.shortcuts.includes(it.id)
                  ? "Shortcut"
                  : "Hidden";
              return (
                <button
                  type="button"
                  key={it.id}
                  className={`launcher-pick ${where !== "Hidden" ? "on" : ""}`}
                  onClick={() => save(cyclePin(layout, it.id))}
                >
                  <Icon />
                  <span>{it.label}</span>
                  <small>
                    {where !== "Hidden" && <Check />}
                    {where}
                  </small>
                </button>
              );
            })}
          </div>
          <Button
            variant="ghost"
            onClick={() => {
              setEditing(false);
              void navigate({ to: "/os/desktop" });
            }}
          >
            Close
          </Button>
        </section>
      )}
      <ColorLegend />
    </div>
  );
}
