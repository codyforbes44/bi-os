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
export function ContactsScreen() {
  const c = useCommand();
  const [search, setSearch] = useState("");
  const [edit, setEdit] = useState<Entry | null | undefined>(undefined);
  const contacts = c.entries.filter(
    (e: Entry) => e.kind === "contact" && e.title.toLowerCase().includes(search.toLowerCase()),
  );
  return (
    <>
      <PageHeading
        title="Contacts & CRM"
        description="Keep your people and projects close."
        action={<AddAction label="New contact" onClick={() => setEdit(null)} />}
      />
      <div className="search-field">
        <Search size={17} />
        <input
          aria-label="Search contacts"
          placeholder="Find a person…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>
      <div className="contact-grid">
        {contacts.map((e: Entry) => (
          <div className="contact-card" key={e.id}>
            <span className="large-avatar">{e.title.slice(0, 2).toUpperCase()}</span>
            <h2>{e.title}</h2>
            <span className="muted">{e.payload["company"] || "Personal contact"}</span>
            <p>{e.payload["email"]}</p>
            <p className="muted">{e.payload["notes"]}</p>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" onClick={() => setEdit(e)}>
                Edit contact
              </Button>
              <IconButton label="Delete contact" onClick={() => c.remove(e.id)}>
                <Trash2 />
              </IconButton>
            </div>
          </div>
        ))}
      </div>
      {!contacts.length && (
        <Section title="Your people">
          <Empty text="No contacts yet" icon={ContactRound} />
        </Section>
      )}
      {edit !== undefined && (
        <EntryDialog kind="contact" entry={edit || undefined} onClose={() => setEdit(undefined)} />
      )}
    </>
  );
}
