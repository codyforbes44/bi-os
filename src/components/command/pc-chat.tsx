import { useEffect, useRef, useState } from "react";
import { useChat } from "@ai-sdk/react";
import { DefaultChatTransport, type UIMessage } from "ai";
import ReactMarkdown from "react-markdown";
import { Cpu, Send, Square, RotateCcw, Search, Check, X, Keyboard, Monitor, Bot } from "lucide-react";
import { OnScreenKeyboard } from "./on-screen-keyboard";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { clearPcMessages, decidePcAction, listPcActions, listPcMessages, sendPcMessage } from "@/lib/pcchat/requests.functions";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { useCommand } from "./context";
import { PageHeading } from "./common";
import { telemetryIsFresh } from "@/lib/command/rules";
import { toast } from "sonner";
import { PhoneReadings } from './phone-readings';

const authHeaders = async (): Promise<Record<string, string>> => {
  const { data } = await supabase.auth.getSession();
  return data.session ? { Authorization: `Bearer ${data.session.access_token}` } : {};
};

const SUGGESTIONS = ["What is my phone's battery level?", "Why is my PC slow?", "What's using the most memory?", "Summarise my hardware"];

export function PcChatScreen() {
  const c = useCommand();
  const [initial, setInitial] = useState<UIMessage[] | null>(null);
  useEffect(() => {
    if (!c.session) return;
    void (async () => {
      const r = await fetch("/api/pc-chat", { headers: await authHeaders() });
      setInitial(r.ok ? ((await r.json()).messages as UIMessage[]) : []);
    })();
  }, [c.session]);

  if (!c.session) return <div className="empty">Sign in to chat with your PC.</div>;
  if (!initial) return <div className="empty">Loading…</div>;
  return <ChatWindow initial={initial} pcOnline={telemetryIsFresh(c.data?.pc?.updated_at || null)} />;
}

function ChatWindow({ initial, pcOnline }: { initial: UIMessage[]; pcOnline: boolean }) {
  const [text, setText] = useState("");
  const [mode, setMode] = useState<"ask" | "pc">("ask");
  const [osk, setOsk] = useState(false);
  const qc = useQueryClient();
  const listMsgs = useServerFn(listPcMessages);
  const sendMsg = useServerFn(sendPcMessage);
  const clearMsgs = useServerFn(clearPcMessages);
  const pcMsgs = useQuery({ queryKey: ["pc-messages"], queryFn: () => listMsgs(), refetchInterval: 3000 });
  useEffect(() => {
    if (sessionStorage.getItem("remote-nav") === "/pc-chat") {
      sessionStorage.removeItem("remote-nav");
      setOsk(true);
    }
  }, []);
  const input = useRef<HTMLTextAreaElement>(null);
  const end = useRef<HTMLDivElement>(null);
  const { messages, sendMessage, status, stop, error, setMessages } = useChat({
    id: "pc-chat",
    messages: initial,
    transport: new DefaultChatTransport({ api: "/api/pc-chat", headers: authHeaders }),
  });
  const busy = status === "submitted" || status === "streaming";
  useEffect(() => {
    end.current?.scrollIntoView({ block: "end" });
  }, [messages, status, pcMsgs.data, mode]);
  useEffect(() => {
    if (!busy && !osk) input.current?.focus();
  }, [busy, osk]);

  const submit = (t: string) => {
    const v = t.trim();
    if (!v) return;
    if (mode === "pc") {
      setText("");
      void sendMsg({ data: { body: v.slice(0, 1000) } })
        .then(() => qc.invalidateQueries({ queryKey: ["pc-messages"] }))
        .catch((e) => toast.error(e instanceof Error ? e.message : "Message could not be sent"));
      return;
    }
    if (busy) return;
    void sendMessage({ text: v });
    setText("");
  };
  const clear = async () => {
    if (mode === "pc") {
      await clearMsgs().catch(() => toast.error("Messages could not be cleared"));
      return void qc.invalidateQueries({ queryKey: ["pc-messages"] });
    }
    const r = await fetch("/api/pc-chat", { method: "DELETE", headers: await authHeaders() });
    if (!r.ok) {
      toast.error("Chat could not be cleared");
      return;
    }
    setMessages([]);
  };

  return (
    <div className="pcchat">
      <PageHeading
        title="PC Chat"
        description={pcOnline ? "Ask about your PC — answers use its live readings." : "Your PC companion is offline — answers use the last readings it sent."}
        action={
          <div className="pcchat-actions">
            <div className="pcchat-mode" role="tablist" aria-label="Chat mode">
              <button type="button" role="tab" aria-selected={mode === "ask"} onClick={() => setMode("ask")}>
                <Bot /> Ask assistant
              </button>
              <button type="button" role="tab" aria-selected={mode === "pc"} onClick={() => setMode("pc")}>
                <Monitor /> Send to PC
              </button>
            </div>
            <Button type="button" variant="outline" onClick={() => setOsk(true)} aria-label="Open on-screen keyboard">
              <Keyboard /> Keyboard
            </Button>
            <Button type="button" variant="outline" onClick={clear} disabled={mode === "ask" ? busy || !messages.length : !pcMsgs.data?.length}>
              <RotateCcw /> {mode === "ask" ? "New chat" : "Clear"}
            </Button>
          </div>
        }
      />
      <PhoneReadings />
      <div className="pcchat-log" aria-live="polite">
        {mode === "pc" ? (
          <PcThread rows={pcMsgs.data ?? []} />
        ) : (<>
        {!messages.length && (
          <div className="pcchat-suggest">
            <Cpu />
            <p>Try asking:</p>
            <div>
              {SUGGESTIONS.map((s) => (
                <button type="button" key={s} onClick={() => submit(s)}>
                  {s}
                </button>
              ))}
            </div>
          </div>
        )}
        {messages.map((m) => (
          <div key={m.id} className={`pcchat-msg ${m.role}`}>
            <span className="pcchat-who">{m.role === "user" ? "You" : "Assistant"}</span>
            {m.parts.map((p, i) =>
              p.type === "text" ? (
                m.role === "assistant" ? (
                  <div className="pcchat-md" key={i}>
                    <ReactMarkdown>{p.text}</ReactMarkdown>
                  </div>
                ) : (
                  <p key={i}>{p.text}</p>
                )
              ) : p.type.startsWith("tool-") ? (
                <ToolChip key={i} part={p as unknown as ToolPart} />
              ) : null,
            )}
          </div>
        ))}
        {status === "submitted" && <div className="pcchat-msg assistant pcchat-typing">Checking your PC…</div>}
        {error && <div className="pcchat-error">{error.message || "The assistant could not answer right now."}</div>}
        </>)}
        <Approvals />
        <div ref={end} />
      </div>
      <form
        className="pcchat-compose"
        onSubmit={(e) => {
          e.preventDefault();
          submit(text);
        }}
      >
        <textarea
          ref={input}
          autoFocus
          rows={2}
          value={text}
          placeholder={mode === "pc" ? "Message whoever is at the PC…" : "Ask your PC something…"}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              submit(text);
            }
          }}
        />
        {busy && mode === "ask" ? (
          <Button type="button" variant="outline" onClick={() => stop()} aria-label="Stop">
            <Square />
          </Button>
        ) : (
          <Button type="submit" disabled={!text.trim()} aria-label="Send">
            <Send />
          </Button>
        )}
      </form>
      {osk && (
        <OnScreenKeyboard
          value={text}
          onChange={setText}
          quick={mode === "ask" ? SUGGESTIONS : []}
          onSend={(v) => {
            submit(v);
            setText("");
          }}
          onClose={() => setOsk(false)}
        />
      )}
    </div>
  );
}

type PcMsg = { id: string; author: string; kind: string; body: string; delivered: boolean; created_at: string };

function PcThread({ rows }: { rows: PcMsg[] }) {
  if (!rows.length)
    return (
      <div className="pcchat-suggest">
        <Monitor />
        <p>Messages you send here pop up on the PC, and replies come back here. The PC also posts alerts, like low disk space or a pending restart.</p>
      </div>
    );
  return (
    <>
      {rows.map((m) => (
        <div key={m.id} className={`pcchat-msg ${m.author === "owner" ? "user" : "assistant"} ${m.kind === "alert" ? "pcchat-alert" : ""}`}>
          <span className="pcchat-who">
            {m.author === "owner" ? "You" : m.kind === "alert" ? "PC alert" : "PC"} · {new Date(m.created_at).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" })}
            {m.author === "owner" && (m.delivered ? " · delivered" : " · waiting for PC")}
          </span>
          <p>{m.body}</p>
        </div>
      ))}
    </>
  );
}

type ToolPart = { type: string; state: string; input?: { lookup?: string; process_name?: string }; output?: { error?: string; refused?: string } };

function ToolChip({ part }: { part: ToolPart }) {
  const name = part.type === "tool-ask_pc" ? `Asked your PC: ${(part.input?.lookup ?? "").replace(/_/g, " ")}` : `Approval requested: close ${part.input?.process_name ?? "app"}`;
  const done = part.state === "output-available";
  const failed = done && (part.output?.error || part.output?.refused);
  return (
    <div className="pcchat-tool">
      <Search /> {name} · {!done ? "waiting for PC…" : failed ? "failed" : "done"}
    </div>
  );
}

const STATUS: Record<string, string> = { awaiting_approval: "Waiting for you", approved: "Approved — sending to PC", running: "PC is closing it…", done: "Done", error: "PC couldn't do it", denied: "Denied", expired: "Expired (PC didn't pick it up)" };

function Approvals() {
  const list = useServerFn(listPcActions);
  const decide = useServerFn(decidePcAction);
  const qc = useQueryClient();
  const q = useQuery({ queryKey: ["pc-actions"], queryFn: () => list(), refetchInterval: 3000 });
  const rows = (q.data ?? []).filter((r) => Date.now() - Date.parse(r.created_at) < 30 * 60_000);
  if (!rows.length) return null;
  const act = async (id: string, approve: boolean) => {
    try {
      await decide({ data: { id, approve } });
      await qc.invalidateQueries({ queryKey: ["pc-actions"] });
    } catch (e) {
      toast.error(e instanceof Error ? e.message : String(e));
    }
  };
  return (
    <div className="pcchat-approvals">
      {rows.map((r) => (
        <div key={r.id} className={`pcchat-approval ${r.status}`}>
          <div>
            <strong>{r.summary}</strong>
            <span>{STATUS[r.status] ?? r.status}{r.message ? ` — ${r.message}` : ""}</span>
          </div>
          {r.status === "awaiting_approval" && (
            <div className="pcchat-approval-actions">
              <Button type="button" onClick={() => act(r.id, true)}><Check /> Approve</Button>
              <Button type="button" variant="outline" onClick={() => act(r.id, false)}><X /> Deny</Button>
            </div>
          )}
        </div>
      ))}
    </div>
  );
}
