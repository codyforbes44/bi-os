import { useQueryClient } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import {
  CloudSun,
  CalendarDays,
  Mail,
  HardDrive,
  Maximize,
  Monitor,
  Cpu,
  Power,
  Wifi,
  Volume2,
  Download,
  LayoutGrid,
  Music2,
  ChartNoAxesCombined,
  ContactRound,
  Sparkles,
  Settings2,
  ListChecks,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { useEffect, useState } from "react";
import { useCommand } from "./context";
import { Section, Empty, Unavailable } from "./shared";
import { PageHeading } from "./screens";
import { driveSummary, listDevices } from "@/lib/drive/sync.functions";
import { telemetryIsFresh } from "@/lib/command/rules";
import {
  formatClock,
  formatDay,
  formatTime,
  formatDateTime,
  formatZoneName,
  dayKey,
} from "@/lib/time/format";
import {
  capabilities,
  detectPlatform,
  type CapabilityState,
  type ProcessInfo,
} from "@/lib/platform/bridge";

const QUOTA = 1024 ** 3; // 1 GB plan display
const fmtBytes = (b: number) =>
  b < 1024
    ? `${b} B`
    : b < 1024 ** 2
      ? `${(b / 1024).toFixed(1)} KB`
      : b < 1024 ** 3
        ? `${(b / 1024 ** 2).toFixed(1)} MB`
        : `${(b / 1024 ** 3).toFixed(2)} GB`;

function useDrive() {
  const c = useCommand();
  const fn = useServerFn(driveSummary);
  return useQuery({
    queryKey: ["drive-summary", c.session?.user?.id],
    queryFn: () => fn(),
    enabled: !!c.data?.owner,
    retry: false,
  });
}
function SignInGate() {
  const c = useCommand();
  return (
    <Section title="Sign in required">
      <div className="system-empty">
        <p>Sign in with your owner account to see your personal summary.</p>
        <Button onClick={() => c.setLoginRequested(true)}>Sign in</Button>
      </div>
    </Section>
  );
}
function enterFullscreen() {
  if (!document.fullscreenElement)
    void document.documentElement
      .requestFullscreen()
      .catch(() => toast.error("Full screen is unavailable here"));
}

export function DashboardScreen() {
  const c = useCommand();
  const drive = useDrive();
  const qc = useQueryClient();
  const svc = (n: string) => c.data?.services?.find((s: any) => s.name === n)?.connected;
  const tz = c.timeZone;
  const today = dayKey(c.now ?? new Date(), tz);
  const events = (c.data?.events || []) as any[];
  const todayCount = events.filter((e) => dayKey(e.start, tz) === today).length;
  return (
    <>
      <PageHeading
        title="Dashboard"
        description="Weather, calendar, mail and storage at a glance."
      />
      {!c.session ? (
        <SignInGate />
      ) : (
        <div className="dash-grid">
          <Link to="/home" className="dash-card">
            <div className="metric-top">
              <span>WEATHER · {c.settings.location.name}</span>
              <CloudSun size={18} />
            </div>
            {c.weather ? (
              <>
                <strong>
                  {Math.round(c.weather.temperature)}°{c.temperatureSymbol}
                </strong>
                <span className="muted">
                  High {Math.round(c.weather.high)}° · Low {Math.round(c.weather.low)}°
                </span>
              </>
            ) : (
              <Unavailable
                text="Weather unavailable"
                onRetry={() => void qc.invalidateQueries({ queryKey: ["weather"] })}
              />
            )}
          </Link>
          <Link to="/calendar" className="dash-card">
            <div className="metric-top">
              <span>CALENDAR</span>
              <CalendarDays size={18} />
            </div>
            {svc("Google Calendar") ? (
              <>
                <strong>
                  {todayCount}
                  <small> today</small>
                </strong>
                {events.slice(0, 5).map((e) => (
                  <div className="dash-row" key={e.id}>
                    <span>{e.title}</span>
                    <span className="muted">{formatDateTime(e.start, tz, c.clockFormat)}</span>
                  </div>
                ))}
                {!events.length && <span className="muted">No upcoming events</span>}
              </>
            ) : (
              !c.data && c.loading ? <span className="muted">Loading…</span> : <Unavailable text="Calendar unavailable" onRetry={() => void c.refresh()} />
            )}
          </Link>
          <Link to="/communications" className="dash-card">
            <div className="metric-top">
              <span>GMAIL · {c.settings.gmailLabel}</span>
              <Mail size={18} />
            </div>
            {svc("Gmail") ? (
              <>
                <strong>
                  {c.data?.unread ?? 0}
                  <small> unread</small>
                </strong>
                {(c.data?.mail || []).slice(0, 5).map((m: any) => (
                  <div className="dash-row" key={m.id}>
                    <span>{m.subject || "(no subject)"}</span>
                    <span className="muted">{m.from.replace(/<.*>/, "").trim()}</span>
                  </div>
                ))}
              </>
            ) : (
              !c.data && c.loading ? <span className="muted">Loading…</span> : <Unavailable text="Gmail unavailable" onRetry={() => void c.refresh()} />
            )}
          </Link>
          <Link to="/drive" className="dash-card">
            <div className="metric-top">
              <span>DRIVE</span>
              <HardDrive size={18} />
            </div>
            {drive.data ? (
              <>
                <strong>
                  {fmtBytes(drive.data.usedBytes)}
                  <small> of {fmtBytes(QUOTA)}</small>
                </strong>
                <div className="dash-bar">
                  <i style={{ width: `${Math.min(100, (drive.data.usedBytes / QUOTA) * 100)}%` }} />
                </div>
                <span className="muted">
                  {drive.data.files} files · {drive.data.folders} folders · Trash{" "}
                  {fmtBytes(drive.data.trashBytes)}
                </span>
                {drive.data.recent.map((f) => (
                  <div className="dash-row" key={f.id}>
                    <span>{f.name}</span>
                    <span className="muted">{fmtBytes(f.size)}</span>
                  </div>
                ))}
              </>
            ) : drive.isLoading || (!c.data && c.loading) ? (
              <span className="muted">Loading…</span>
            ) : (
              <Unavailable text="Drive unavailable" onRetry={() => void drive.refetch()} />
            )}
          </Link>
        </div>
      )}
    </>
  );
}

function usePlatform() {
  const c = useCommand();
  const fresh = telemetryIsFresh(c.data?.pc?.updated_at || null);
  const [kind, setKind] = useState<"web" | "windows-companion" | "native">("web");
  useEffect(() => setKind(detectPlatform(fresh)), [fresh]);
  return { kind, caps: capabilities(kind), fresh, readings: (c.data?.pc?.readings || {}) as any };
}
const kindLabel = {
  web: "Browser",
  "windows-companion": "Windows companion (read-only)",
  native: "Command OS",
};
const StateTag = ({ s }: { s: CapabilityState }) => (
  <span className={`tag ${s === "available" ? "mint" : "neutral"}`}>
    {s === "available" ? "Available" : s === "read-only" ? "Read-only" : "Requires the new OS"}
  </span>
);

export function TaskManagerScreen() {
  const p = usePlatform();
  const [q, setQ] = useState("");
  const procs: ProcessInfo[] = p.fresh ? p.readings.processes || [] : [];
  const shown = procs.filter((x) => x.name.toLowerCase().includes(q.toLowerCase()));
  return (
    <>
      <PageHeading
        title="Task Manager"
        description="Running apps and processes on this device."
        action={<span className="tag neutral">{kindLabel[p.kind]}</span>}
      />
      <div className="overview-metrics">
        {[
          ["CPU", p.readings.cpu],
          ["Memory", p.readings.ram],
          ["C: drive", p.readings.disk],
        ].map(([l, v]) => (
          <div className="metric-tile" key={l}>
            <div className="metric-top">
              <span>{l}</span>
              <Cpu size={18} />
            </div>
            <strong>{p.fresh && v != null ? Math.round(v) + "%" : "—"}</strong>
          </div>
        ))}
      </div>
      <Section
        title="Processes"
        kicker={`${shown.length} SHOWN`}
        action={
          <input
            className="os-search"
            placeholder="Filter"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            aria-label="Filter processes"
          />
        }
      >
        {shown.length ? (
          <div className="os-table">
            <div className="os-tr os-th">
              <span>Name</span>
              <span>PID</span>
              <span>Memory</span>
              <span>End task</span>
            </div>
            {shown.map((x) => (
              <div className="os-tr" key={x.pid}>
                <span>{x.name}</span>
                <span>{x.pid}</span>
                <span>{x.memoryMb.toFixed(0)} MB</span>
                <span>
                  <Button
                    size="sm"
                    variant="outline"
                    disabled={p.caps["tasks.control"] !== "available"}
                    title={
                      p.caps["tasks.control"] === "available" ? "End task" : "Requires the new OS"
                    }
                  >
                    End
                  </Button>
                </span>
              </div>
            ))}
          </div>
        ) : (
          <Empty
            text={
              p.fresh
                ? "The companion has not sent a process list yet — download the latest companion on System Monitoring."
                : "Process list unavailable. Run the Windows companion, or open this on the new OS."
            }
            icon={Monitor}
          />
        )}
      </Section>
    </>
  );
}

export function OSSettingsScreen() {
  const c = useCommand();
  const p = usePlatform();
  const devFn = useServerFn(listDevices);
  const devices = useQuery({
    queryKey: ["drive-devices"],
    queryFn: () => devFn(),
    enabled: !!c.data?.owner,
    retry: false,
  });
  const [screen, setScreen] = useState("");
  useEffect(
    () =>
      setScreen(
        `${window.screen.width}×${window.screen.height} at ${window.devicePixelRatio}× · ${window.screen.height > window.screen.width ? "portrait" : "landscape"}`,
      ),
    [],
  );
  const rows: Array<[string, any, keyof typeof p.caps, string]> = [
    ["Display", Monitor, "display", screen || "Detecting…"],
    ["Power", Power, "power", "Sleep, restart and shutdown"],
    [
      "Network",
      Wifi,
      "network",
      p.fresh && p.readings.network != null
        ? `${Math.round(p.readings.network)} bytes/sec`
        : "No reading",
    ],
    ["Sound", Volume2, "audio", "Output device and volume"],
    ["Updates", Download, "updates", "System updates and recovery"],
    [
      "Local drive sync",
      HardDrive,
      "files.sync",
      `${devices.data?.length ?? 0} registered device(s)`,
    ],
  ];
  return (
    <>
      <PageHeading
        title="OS Settings"
        description="Device settings for the command center system."
        action={<span className="tag neutral">{kindLabel[p.kind]}</span>}
      />
      <Section title="Device" kicker="SYSTEM BRIDGE">
        {rows.map(([l, Icon, cap, v]) => (
          <div className="event-row" key={l}>
            <div className="flex items-center gap-3">
              <Icon size={18} />
              <div>
                <strong>{l}</strong>
                <span className="muted block">{v}</span>
              </div>
            </div>
            <StateTag s={p.caps[cap]} />
          </div>
        ))}
      </Section>
      <Section title="Display controls">
        <div className="flex gap-3">
          <Button onClick={enterFullscreen}>
            <Maximize />
            Full screen
          </Button>
        </div>
      </Section>
      {devices.data?.length ? (
        <Section title="Synced devices" kicker="LOCAL DRIVE">
          {devices.data.map((d: any) => (
            <div className="event-row" key={d.id}>
              <strong>{d.name}</strong>
              <span className="muted">
                Last seen {formatDateTime(d.last_seen_at, c.timeZone, c.clockFormat)}
              </span>
            </div>
          ))}
        </Section>
      ) : null}
      <p className="muted text-sm">
        Your location, email, calendar and playlist sources live in{" "}
        <Link to="/settings" className="inline-link">
          Settings
        </Link>
        .
      </p>
    </>
  );
}
