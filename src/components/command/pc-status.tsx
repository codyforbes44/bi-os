import { PhoneReadings } from "./phone-readings";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Link } from "@tanstack/react-router";
import { useCommand } from "./context";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { lovable } from "@/integrations/lovable";
import { formatClock } from "@/lib/time/format";
import { PageHeading } from "./common";
import { getPcStatus } from "@/lib/pcchat/requests.functions";
import { telemetryIsFresh } from "@/lib/command/rules";
import type { HistoryPoint } from "@/lib/pcchat/messages";

type Key = "cpu" | "ram" | "disk" | "network";
const TILES: { key: Key; label: string; unit: string }[] = [
  { key: "cpu", label: "CPU", unit: "%" },
  { key: "ram", label: "Memory", unit: "%" },
  { key: "disk", label: "Disk C:", unit: "% used" },
  { key: "network", label: "Network", unit: "" },
];
const TEN_MIN = 10 * 60_000;

const fmtNet = (b: number) => (b >= 1e6 ? `${(b / 1e6).toFixed(1)} MB/s` : b >= 1e3 ? `${(b / 1e3).toFixed(0)} KB/s` : `${Math.round(b)} B/s`);

function Spark({ points, max }: { points: number[]; max: number }) {
  if (points.length < 2) return <div className="pcs-spark empty">Trend appears after a few readings</div>;
  const top = Math.max(max, ...points, 1);
  const d = points.map((v, i) => `${(i / (points.length - 1)) * 100},${40 - (v / top) * 38}`).join(" ");
  return (
    <svg className="pcs-spark" viewBox="0 0 100 40" preserveAspectRatio="none" aria-hidden>
      <polyline points={d} fill="none" stroke="currentColor" strokeWidth="1.5" vectorEffect="non-scaling-stroke" />
    </svg>
  );
}

export function PcStatusScreen({ tv = false }: { tv?: boolean }) {
  const c = useCommand();
  const fetchStatus = useServerFn(getPcStatus);
  const q = useQuery({ queryKey: ["pc-status"], queryFn: () => fetchStatus(), refetchInterval: 5000, enabled: !!c.session });
  const wrap = (body: import("react").ReactNode) => (tv ? <div className="pcs-tv">{body}</div> : body);
  if (!c.session)
    return wrap(
      <div className="empty pcs-signin">
        <p>Sign in once on this screen to see your PC's live readings.</p>
        <Button
          autoFocus
          onClick={async () => {
            const r = await lovable.auth.signInWithOAuth("google", { redirect_uri: `${window.location.origin}${window.location.pathname}` });
            if (r.error) toast.error(r.error.message);
          }}
        >
          Sign in with Google
        </Button>
      </div>,
    );
  if (q.isLoading) return wrap(<div className="empty">Loading…</div>);
  if (q.isError)
    return wrap(
      <div className="empty pcs-signin">
        <p>Couldn't load your PC's readings.</p>
        <Button autoFocus onClick={() => q.refetch()}>Try again</Button>
      </div>,
    );
  const s = q.data;
  if (!s || !s.updatedAt) return wrap(
    <>
      <PageHeading title="PC Status" description="Live CPU, memory, disk and network from your PC." />
      <div className="empty">No readings yet. Run the companion setup from System Monitoring on your PC.</div>
    </>
  );
  const fresh = telemetryIsFresh(s.updatedAt);
  const age = Math.max(0, Math.round((Date.now() - Date.parse(s.updatedAt)) / 1000));
  const recent: HistoryPoint[] = s.history.filter((h) => Date.now() - Date.parse(h.t) < TEN_MIN);
  return wrap(
    <div className="pcs">
      {tv && (
        <div className="pcs-tv-top">
          <strong>{c.now ? formatClock(c.now, c.timeZone, c.clockFormat) : ""}</strong>
          <Link to="/os/desktop" className="tag neutral">Exit TV view</Link>
        </div>
      )}
      <PageHeading
        title="PC Status"
        description={fresh ? `Live · updated ${age} seconds ago` : `Offline — last reading at ${new Date(s.updatedAt).toLocaleString()}`}
        action={<span className={`tag ${fresh ? "mint" : "neutral"}`}>{fresh ? "Online" : "Offline"}</span>}
      />
      {tv && <PhoneReadings />}
      <div className="pcs-grid">
        {TILES.map((t) => {
          const v = s.now[t.key];
          const pts = recent.map((h) => h[t.key]).filter((x): x is number => typeof x === "number");
          return (
            <div key={t.key} className={`pcs-tile ${fresh ? "" : "stale"}`}>
              <span className="pcs-label">{t.label}</span>
              <strong>
                {v == null ? "Not reported" : t.key === "network" ? fmtNet(v) : `${t.key === "ram" ? v.toFixed(1) : Math.round(v)}${t.unit === "%" ? "%" : ""}`}
                {v != null && t.unit === "% used" && <small>% used</small>}
              </strong>
              {t.key === "ram" && (
                <span className="pcs-foot">
                  {v == null ? "Memory usage not reported" : "Memory in use"}
                  {s.memoryTotalGb != null && ` · ${s.memoryTotalGb} GB installed`}
                </span>
              )}
              <Spark points={pts} max={t.key === "network" ? 0 : 100} />
              <span className="pcs-foot">Last 10 minutes</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
