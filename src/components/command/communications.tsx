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
export function CommunicationsScreen() {
  const c = useCommand();
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState<any>(null);
  const [compose, setCompose] = useState(false);
  const messages = (c.data?.mail || []).filter((m: any) =>
    `${m.from} ${m.subject} ${m.snippet}`.toLowerCase().includes(search.toLowerCase()),
  );
  return (
    <>
      <PageHeading
        title="Communications"
        description="The conversations that keep things moving."
        action={<AddAction label="Compose" onClick={() => setCompose(true)} />}
      />
      <div className="search-field">
        <Search size={17} />
        <input
          aria-label="Search inbox"
          placeholder="Search your inbox…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <span className="tag mint">GMAIL</span>
      </div>
      <Section title="Inbox" kicker="LATEST CONVERSATIONS">
        {messages.length ? (
          messages.map((m: any) => (
            <Button
              key={m.id}
              variant="ghost"
              className="mail-row mail-button"
              onClick={() => setSelected(m)}
            >
              <span className="sender-avatar">{m.from.slice(0, 1)}</span>
              <div>
                <strong>{m.from.replace(/<.*>/, "")}</strong>
                <span>{m.subject}</span>
                <p>{m.snippet}</p>
              </div>
              {m.unread && <i className="status-dot" />}
              <ChevronRight size={16} />
            </Button>
          ))
        ) : (
          <Empty
            text={c.session ? "No messages match" : "Sign in to read your private inbox"}
            icon={Mail}
          />
        )}
      </Section>
      <Section title="Saved drafts">
        {c.entries
          .filter((e: Entry) => e.kind === "draft")
          .map((e: Entry) => (
            <div className="event-row" key={e.id}>
              <Mail />
              <div>
                <strong>{e.title}</strong>
                <span>{e.payload["to"]}</span>
              </div>
              <IconButton label="Delete draft" onClick={() => c.remove(e.id)}>
                <Trash2 />
              </IconButton>
            </div>
          ))}
        {!c.entries.some((e: Entry) => e.kind === "draft") && <Empty text="No saved drafts" />}
      </Section>
      {selected && (
        <div className="modal-backdrop">
          <div className="dialog-box wide">
            <span className="eyebrow">GMAIL MESSAGE</span>
            <h2>{selected.subject}</h2>
            <p className="muted">{selected.from}</p>
            <p className="message-body">{selected.snippet}</p>
            <div className="dialog-actions">
              <Button variant="ghost" onClick={() => setSelected(null)}>
                Close
              </Button>
              <Button asChild variant="outline">
                <a
                  href={`https://mail.google.com/mail/u/0/#inbox/${selected.threadId}`}
                  target="_blank"
                  rel="noreferrer"
                >
                  Full thread
                  <ArrowUpRight />
                </a>
              </Button>
              <Button
                onClick={() => {
                  setCompose(true);
                  setSelected(null);
                }}
              >
                Reply
                <Send />
              </Button>
            </div>
          </div>
        </div>
      )}
      {compose && <ComposeDialog onClose={() => setCompose(false)} />}
    </>
  );
}
function ComposeDialog({ onClose }: { onClose: () => void }) {
  const c = useCommand();
  const send = useServerFn(sendEmail);
  const [service, setService] = useState<"gmail" | "resend">(c.settings.emailService);
  const [to, setTo] = useState("");
  const [subject, setSubject] = useState("");
  const [text, setText] = useState("");
  const [from, setFrom] = useState(c.settings.senderEmail);
  const [confirmed, setConfirmed] = useState(false);
  const [busy, setBusy] = useState(false);
  return (
    <div className="modal-backdrop">
      <form
        className="dialog-box wide"
        onSubmit={async (e) => {
          e.preventDefault();
          if (!confirmed) {
            setConfirmed(true);
            return;
          }
          setBusy(true);
          try {
            await send({
              data: { service, to, subject, text, from: from || undefined, confirmed: true },
            });
            toast.success("Email sent");
            onClose();
          } catch (e) {
            toast.error(String(e));
          }
          setBusy(false);
        }}
      >
        <h2>{confirmed ? "Send this email?" : "New message"}</h2>
        <label>
          Sending service
          <select
            value={service}
            onChange={(e) => {
              setService(e.target.value as any);
              setConfirmed(false);
            }}
          >
            <option value="gmail">Gmail</option>
            <option value="resend">Resend</option>
          </select>
        </label>
        {service === "resend" && (
          <label>
            From · verified domain
            <input
              type="email"
              required
              value={from}
              onChange={(e) => {
                setFrom(e.target.value);
                setConfirmed(false);
              }}
              placeholder={
                c.data?.domains?.[0] ? "you@" + c.data.domains[0] : "Verified sender email"
              }
            />
          </label>
        )}
        <label>
          To
          <input
            required
            type="email"
            value={to}
            onChange={(e) => {
              setTo(e.target.value);
              setConfirmed(false);
            }}
          />
        </label>
        <label>
          Subject
          <input
            required
            value={subject}
            onChange={(e) => {
              setSubject(e.target.value);
              setConfirmed(false);
            }}
          />
        </label>
        <label>
          Message
          <textarea
            required
            rows={7}
            value={text}
            onChange={(e) => {
              setText(e.target.value);
              setConfirmed(false);
            }}
          />
        </label>
        <div className="dialog-actions">
          <Button type="button" variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button
            type="button"
            variant="outline"
            onClick={async () => {
              if (await c.persist("draft", subject, { to, text, service, from })) {
                toast.success("Draft saved");
                onClose();
              }
            }}
          >
            <Save />
            Save draft
          </Button>
          <Button disabled={busy}>
            <Send />
            {busy ? "Sending…" : confirmed ? "Confirm send" : "Review email"}
          </Button>
        </div>
      </form>
    </div>
  );
}
