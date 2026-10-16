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
export function AnalyticsScreen() {
  const c = useCommand();
  const tasks = c.entries.filter((e: Entry) => e.kind === "task");
  const focus = c.entries.filter((e: Entry) => e.kind === "focus");
  const done = tasks.filter((e: Entry) => e.payload["done"]).length;
  const totalMinutes = focus.reduce((a: number, e: Entry) => a + (e.payload["minutes"] || 0), 0);
  return (
    <>
      <PageHeading
        title="Analytics & Insights"
        description="A clear picture of your own progress."
      />
      <div className="overview-metrics">
        <Metric title="Focus minutes" value={totalMinutes} />
        <Metric title="Completed tasks" value={done} />
        <Metric title="Focus sessions" value={focus.length} />
        <Metric
          title="Completion rate"
          value={tasks.length ? Math.round((done / tasks.length) * 100) + "%" : "—"}
        />
      </div>
      <Section title="Task progress" kicker="ACTUAL WORKSPACE ACTIVITY">
        <div className="analytics-bars">
          {["Completed", "Remaining"].map((label, i) => (
            <div key={label}>
              <span>{label}</span>
              <progress value={i === 0 ? done : tasks.length - done} max={tasks.length || 1} />
              <strong>{i === 0 ? done : tasks.length - done}</strong>
            </div>
          ))}
        </div>
      </Section>
      <Section title="Focus history">
        {focus.length ? (
          focus.map((f: Entry) => (
            <div className="event-row" key={f.id}>
              <Activity className="text-primary" />
              <div>
                <strong>{f.payload["minutes"]} minute session</strong>
                <span>{new Date(f.created_at).toLocaleDateString("en-US")}</span>
              </div>
              <span className="tag mint">Completed</span>
            </div>
          ))
        ) : (
          <Empty text="Completed focus sessions will appear here" icon={Activity} />
        )}
      </Section>
    </>
  );
}
function Metric({ title, value }: { title: string; value: React.ReactNode }) {
  return (
    <div className="metric-tile">
      <span className="muted">{title}</span>
      <strong>{value}</strong>
      <span className="metric-foot">Saved workspace data</span>
    </div>
  );
}
