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
export function PageHeading({
  title,
  description,
  action,
}: {
  title: string;
  description: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="page-heading">
      <div>
        <span className="eyebrow">PERSONAL WORKSPACE</span>
        <h1>
          {title}
          <span className="heading-dot">.</span>
        </h1>
        <p>{description}</p>
      </div>
      {action}
    </div>
  );
}
export function EntryDialog({
  kind,
  onClose,
  entry,
}: {
  kind: string;
  onClose: () => void;
  entry?: Entry | undefined;
}) {
  const c = useCommand();
  const [title, setTitle] = useState(entry?.title || "");
  const [notes, setNotes] = useState(entry?.payload["notes"] || "");
  const [email, setEmail] = useState(entry?.payload["email"] || "");
  const [company, setCompany] = useState(entry?.payload["company"] || "");
  const [date, setDate] = useState(entry?.payload["date"] || "");
  const [priority, setPriority] = useState(entry?.payload["priority"] || "Normal");
  const [recurrence, setRecurrence] = useState(entry?.payload["recurrence"] || "None");
  const [busy, setBusy] = useState(false);
  return (
    <div className="modal-backdrop" onClick={onClose}>
      <form
        className="dialog-box"
        onClick={(e) => e.stopPropagation()}
        onSubmit={async (e) => {
          e.preventDefault();
          setBusy(true);
          const result = await c.persist(
            kind,
            title,
            { ...entry?.payload, notes, email, company, date, priority, recurrence },
            entry?.id,
          );
          setBusy(false);
          if (result) {
            toast.success("Saved to your workspace");
            onClose();
          }
        }}
      >
        <span className="eyebrow">
          {entry ? "EDIT" : "NEW"} {kind.toUpperCase()}
        </span>
        <h2>
          {kind === "contact"
            ? "Contact details"
            : kind === "task"
              ? "One step forward"
              : "Your next project"}
        </h2>
        <label>
          {kind === "contact" ? "Name" : "Title"}
          <input
            autoFocus
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            maxLength={400}
          />
        </label>
        {kind === "contact" && (
          <>
            <label>
              Email
              <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
            </label>
            <label>
              Company
              <input value={company} onChange={(e) => setCompany(e.target.value)} />
            </label>
          </>
        )}
        {kind === "task" && (
          <>
            <label>
              Due date
              <input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
            </label>
            <label>
              Priority
              <select value={priority} onChange={(e) => setPriority(e.target.value)}>
                <option>Normal</option>
                <option>High</option>
                <option>Low</option>
              </select>
            </label>
            <label>
              Repeats
              <select value={recurrence} onChange={(e) => setRecurrence(e.target.value)}>
                <option>None</option>
                <option>Daily</option>
                <option>Weekly</option>
              </select>
            </label>
          </>
        )}
        <label>
          Notes
          <textarea value={notes} onChange={(e) => setNotes(e.target.value)} rows={3} />
        </label>
        <div className="dialog-actions">
          <Button variant="ghost" type="button" onClick={onClose}>
            Cancel
          </Button>
          <Button disabled={busy} type="submit">
            <Save />
            {busy ? "Saving…" : "Save " + kind}
          </Button>
        </div>
      </form>
    </div>
  );
}
