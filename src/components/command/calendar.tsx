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
export function CalendarScreen() {
  const c = useCommand();
  const [month, setMonth] = useState(() => new Date());
  const [selected, setSelected] = useState<string | null>(null);
  const [add, setAdd] = useState(false);
  const [eventOpen, setEventOpen] = useState(false);
  const events = c.data?.events || [];
  const first = new Date(month.getFullYear(), month.getMonth(), 1).getDay();
  const days = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate();
  const dayKey = (d: number) =>
    `${month.getFullYear()}-${String(month.getMonth() + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
  return (
    <>
      <PageHeading
        title="Calendar & Tasks"
        description="Give your time a little intention."
        action={<AddAction label="New task" onClick={() => setAdd(true)} />}
      />
      <Section
        title={month.toLocaleDateString("en-US", { month: "long", year: "numeric" })}
        action={
          <div className="flex gap-2">
            <IconButton
              label="Previous month"
              onClick={() => setMonth(new Date(month.getFullYear(), month.getMonth() - 1, 1))}
            >
              <ChevronLeft />
            </IconButton>
            <Button size="sm" variant="outline" onClick={() => setMonth(new Date())}>
              Today
            </Button>
            <IconButton
              label="Next month"
              onClick={() => setMonth(new Date(month.getFullYear(), month.getMonth() + 1, 1))}
            >
              <ChevronRight />
            </IconButton>
          </div>
        }
      >
        <div className="calendar-grid">
          {["SUN", "MON", "TUE", "WED", "THU", "FRI", "SAT"].map((d) => (
            <span className="weekday" key={d}>
              {d}
            </span>
          ))}
          {Array.from({ length: first }, (_, i) => (
            <div className="calendar-day blank" key={"b" + i} />
          ))}
          {Array.from({ length: days }, (_, i) => {
            const key = dayKey(i + 1);
            const today = c.now?.toLocaleDateString("en-CA", { timeZone: c.timeZone }) === key;
            return (
              <Button
                key={key}
                variant="ghost"
                className={`calendar-day ${today ? "today" : ""} ${selected === key ? "chosen" : ""}`}
                onClick={() => setSelected(key)}
              >
                <span>{i + 1}</span>
                {events
                  .filter((e: any) => e.start.startsWith(key))
                  .slice(0, 2)
                  .map((e: any) => (
                    <small key={e.id}>{e.title}</small>
                  ))}
                {c.entries.some((e: Entry) => e.kind === "task" && e.payload["date"] === key) && (
                  <i className="status-dot" />
                )}
              </Button>
            );
          })}
        </div>
      </Section>
      <Section
        title={selected ? "Agenda · " + selected : "Upcoming agenda"}
        action={<AddAction label="New event" onClick={() => setEventOpen(true)} />}
      >
        {events.filter((e: any) => !selected || e.start.startsWith(selected)).length ? (
          events
            .filter((e: any) => !selected || e.start.startsWith(selected))
            .map((e: any) => (
              <a className="event-row" href={e.url} target="_blank" rel="noreferrer" key={e.id}>
                <CalendarDays className="text-primary" />
                <div>
                  <strong>{e.title}</strong>
                  <span>{formatDateTime(e.start, c.timeZone, c.clockFormat)}</span>
                </div>
                <ArrowUpRight size={16} />
              </a>
            ))
        ) : (
          <Empty text="No events scheduled" icon={CalendarDays} />
        )}
      </Section>
      <Section title="Your tasks" kicker="MAKE IT HAPPEN">
        <TaskRows limit={30} />
      </Section>
      {add && <EntryDialog kind="task" onClose={() => setAdd(false)} />}{" "}
      {eventOpen && <EventDialog onClose={() => setEventOpen(false)} />}
    </>
  );
}
function EventDialog({ onClose }: { onClose: () => void }) {
  const c = useCommand();
  const create = useServerFn(createEvent);
  const [title, setTitle] = useState("");
  const [start, setStart] = useState("");
  const [end, setEnd] = useState("");
  const [confirmed, setConfirmed] = useState(false);
  return (
    <div className="modal-backdrop">
      <form
        className="dialog-box"
        onSubmit={async (e) => {
          e.preventDefault();
          if (!confirmed) {
            setConfirmed(true);
            return;
          }
          try {
            await create({
              data: {
                title,
                start: new Date(start).toISOString(),
                end: new Date(end).toISOString(),
                confirmed: true,
              },
            });
            await c.refresh();
            toast.success("Event created");
            onClose();
          } catch (e) {
            toast.error(String(e));
          }
        }}
      >
        <h2>{confirmed ? "Create this Google Calendar event?" : "New calendar event"}</h2>
        <label>
          Title
          <input
            required
            value={title}
            onChange={(e) => {
              setTitle(e.target.value);
              setConfirmed(false);
            }}
          />
        </label>
        <label>
          Start · this PC’s local time
          <input
            required
            type="datetime-local"
            value={start}
            onChange={(e) => {
              setStart(e.target.value);
              setConfirmed(false);
            }}
          />
        </label>
        <label>
          End · this PC’s local time
          <input
            required
            type="datetime-local"
            value={end}
            onChange={(e) => {
              setEnd(e.target.value);
              setConfirmed(false);
            }}
          />
        </label>
        <div className="dialog-actions">
          <Button type="button" variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button>{confirmed ? "Confirm create" : "Review event"}</Button>
        </div>
      </form>
    </div>
  );
}
