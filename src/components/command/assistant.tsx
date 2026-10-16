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
export function AssistantScreen() {
  const c = useCommand();
  const [prompt, setPrompt] = useState("");
  const [answer, setAnswer] = useState("");
  const [thinking, setThinking] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const abort = useRef<AbortController | null>(null);
  const ask = async () => {
    if (!prompt.trim() || !c.data?.owner) return;
    setBusy(true);
    setError("");
    setAnswer("");
    setThinking("");
    abort.current = new AbortController();
    let output = "";
    try {
      const r = await fetch("/api/assistant", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${c.session.access_token}`,
        },
        signal: abort.current.signal,
        body: JSON.stringify({
          prompt,
          context: {
            tasks: c.entries
              .filter((e: Entry) => e.kind === "task")
              .map((e: Entry) => ({ title: e.title, done: e.payload["done"] })),
            events: c.data.events,
            emails: c.data.mail.map((m: any) => ({ subject: m.subject, snippet: m.snippet })),
          },
        }),
      });
      if (!r.ok) throw new Error(await r.text());
      if (!r.body) throw new Error("No response stream");
      const reader = r.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        const chunks = buffer.split("\n\n");
        buffer = chunks.pop() || "";
        for (const chunk of chunks) {
          for (const line of chunk.split("\n")) {
            if (!line.startsWith("data: ") || line === "data: [DONE]") continue;
            const event = JSON.parse(line.slice(6));
            if (event.type === "response.output_text.delta") {
              output += event.delta;
              setAnswer(output);
            }
            if (event.type === "response.reasoning_summary_text.delta")
              setThinking((t) => t + event.delta);
            if (event.type === "error" || event.type === "response.failed")
              throw new Error(
                event.message || event.response?.error?.message || "Assistant request failed",
              );
          }
        }
      }
      if (!output) throw new Error("The assistant returned no answer");
      await c.persist("chat", prompt, { answer: output });
    } catch (e) {
      if (e instanceof Error && e.name !== "AbortError") setError(e.message);
    }
    setBusy(false);
  };
  return (
    <>
      <PageHeading title="AI Assistant" description="A second perspective. A clearer next step." />
      <Section title="What’s on your mind?" kicker="YOUR PERSONAL ASSISTANT">
        <div className="assistant-welcome">
          <Sparkles size={40} />
          <h2>Let’s untangle the day.</h2>
          <div className="suggestions">
            {[
              "Summarize my upcoming events",
              "Help me prioritize my tasks",
              "Draft a thoughtful email reply",
            ].map((s) => (
              <Button key={s} variant="outline" onClick={() => setPrompt(s)}>
                {s}
                <ArrowUpRight size={14} />
              </Button>
            ))}
          </div>
        </div>
        {thinking && (
          <details className="reasoning">
            <summary>Thinking</summary>
            {thinking}
          </details>
        )}
        {answer && <div className="assistant-answer">{answer}</div>}
        {error && <div className="notice">{error}</div>}
        <form
          className="assistant-input"
          onSubmit={(e) => {
            e.preventDefault();
            void ask();
          }}
        >
          <textarea
            aria-label="Ask assistant"
            rows={3}
            placeholder="What would you like to work through?"
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
          />
          {busy ? (
            <IconButton label="Stop assistant" onClick={() => abort.current?.abort()}>
              <Square />
            </IconButton>
          ) : (
            <Button type="submit" disabled={!c.data?.owner || !prompt.trim()}>
              <Send />
              Ask
            </Button>
          )}
        </form>
      </Section>
      <Section title="Recent conversations">
        {c.entries
          .filter((e: Entry) => e.kind === "chat")
          .slice(0, 5)
          .map((e: Entry) => (
            <details className="history-row" key={e.id}>
              <summary>{e.title}</summary>
              <p>{e.payload["answer"]}</p>
            </details>
          ))}
        {!c.entries.some((e: Entry) => e.kind === "chat") && (
          <Empty text="A fresh conversation starts above" icon={Sparkles} />
        )}
      </Section>
    </>
  );
}
