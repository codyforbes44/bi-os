import { useState } from "react";
import { toast } from "sonner";
import { Download, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useCommand, type Entry } from "./context";
import { Empty, Section } from "./shared";
import { PageHeading } from "./screens";
import {
  appStatuses,
  detectApps,
  hardwareParts,
  parseAppPayload,
  readiness,
  statusLabel,
  type AppStatus,
} from "@/lib/platform/replacements";

const tone = (s: AppStatus) => (s === "covered" ? "mint" : "neutral");

export function useImportApps() {
  const c = useCommand();
  const [busy, setBusy] = useState(false);
  const run = async () => {
    const procs = ((c.data?.pc?.readings as any)?.processes || []) as { name: string }[];
    if (!procs.length) {
      toast.error("No running apps reported yet — start the PC companion first");
      return;
    }
    const found = detectApps(
      procs.map((p) => p.name),
      c.entries.filter((e: Entry) => e.kind === "app").map((e: Entry) => e.title),
    );
    if (!found.length) {
      toast.success("Nothing new to import");
      return;
    }
    setBusy(true);
    for (const a of found) await c.persist("app", a.title, a.payload);
    setBusy(false);
    toast.success(`Imported ${found.length} app${found.length === 1 ? "" : "s"} — review each one`);
  };
  return { run, busy };
}

export function ReplacementScreen() {
  const c = useCommand();
  const imp = useImportApps();
  const apps: { e: Entry; p: ReturnType<typeof parseAppPayload> }[] = c.entries
    .filter((e: Entry) => e.kind === "app")
    .map((e: Entry) => ({ e, p: parseAppPayload(e.payload) }));
  const hw = hardwareParts((c.data?.pc?.inventory as any) || null);
  const r = readiness(
    apps.map((a) => ({ required: a.p.required, status: a.p.status })),
    hw,
  );
  const setStatus = (e: Entry, status: AppStatus) =>
    c.persist("app", e.title, { ...e.payload, status }, e.id);
  return (
    <>
      <PageHeading
        title="Windows Replacement"
        description="Every app and hardware part that must be covered before Windows retires."
        action={
          <span className={`tag ${r.canRetire ? "mint" : "neutral"}`}>
            {r.canRetire ? "Ready to retire Windows" : "Windows still required"}
          </span>
        }
      />
      <div className="overview-metrics">
        <div className="metric-tile">
          <div className="metric-top">
            <span>Apps covered</span>
          </div>
          <strong>
            {r.coveredApps}/{r.totalApps}
          </strong>
          <span className="muted">From your list</span>
        </div>
        <div className="metric-tile">
          <div className="metric-top">
            <span>Hardware covered</span>
          </div>
          <strong>
            {r.coveredHw}/{r.totalHw}
          </strong>
          <span className="muted">Native drivers</span>
        </div>
        <div className="metric-tile">
          <div className="metric-top">
            <span>Required blockers</span>
          </div>
          <strong>{r.blockers}</strong>
          <span className="muted">Must be solved</span>
        </div>
      </div>
      <Section
        title="App replacements"
        kicker="FROM APPS & WORKFLOWS"
        action={
          <Button size="sm" disabled={imp.busy || !c.session} onClick={imp.run}>
            <Download size={15} />
            {imp.busy ? "Importing…" : "Import from my PC"}
          </Button>
        }
      >
        {apps.length ? (
          apps.map(({ e, p }) => (
            <div className="event-row" key={e.id}>
              <ShieldCheck className="text-primary" />
              <div>
                <strong>{e.title}</strong>
                <span>{p.replacement || "No replacement chosen yet"}</span>
                {p.status === "review" && (e.payload as any).suggested && (
                  <p>Suggested: {statusLabel[(e.payload as any).suggested as AppStatus]}</p>
                )}
              </div>
              <span className={`tag ${p.required ? "mint" : "neutral"}`}>
                {p.required ? "Required" : "Optional"}
              </span>
              <span style={{ flex: "0 0 11rem", width: "11rem" }}>
                <select
                  style={{ width: "100%" }}
                  aria-label={"Status of " + e.title}
                  value={p.status}
                  onChange={(ev) => setStatus(e, ev.target.value as AppStatus)}
                >
                  {appStatuses.map((s) => (
                    <option key={s} value={s}>
                      {statusLabel[s]}
                    </option>
                  ))}
                </select>
              </span>
            </div>
          ))
        ) : (
          <Empty
            text={c.session ? "No apps yet — import them from your PC" : "Sign in to see your plan"}
            icon={ShieldCheck}
          />
        )}
      </Section>
      <Section title="Hardware drivers" kicker="FROM YOUR PC REPORT">
        {hw.length ? (
          hw.map((h) => (
            <div className="event-row" key={h.part}>
              <span>{h.part}</span>
              <span className="muted">{h.detail}</span>
              <span className={`tag ${tone(h.status)}`}>{statusLabel[h.status]}</span>
            </div>
          ))
        ) : (
          <Empty text="Hardware not reported yet — run the PC companion" icon={ShieldCheck} />
        )}
      </Section>
      <Section title="Migration order" kicker="RETIREMENT GATE">
        {[
          "Files: download Proton Drive and OneDrive folders on the PC, then Drive › Upload folder",
          "Web apps: confirm Slack, ChatGPT, coding tools work in the web runtime",
          "Networking: VPN and Wi-Fi on the native system",
          "Drivers: graphics, storage, Wi-Fi, audio, input, display",
          "Retire Windows once every required app and part is Covered",
        ].map((s, i) => (
          <div className="event-row" key={s}>
            <span>{i + 1}</span>
            <span>{s}</span>
          </div>
        ))}
        <p className="muted">
          Recommended before real-PC testing: an SSD in place of the 1 TB hard drive; 12 GB memory
          is tight for a browser-based system.
        </p>
      </Section>
    </>
  );
}
