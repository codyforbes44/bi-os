import { useEffect, useRef, useState } from "react";
import { useChat } from "@ai-sdk/react";
import { DefaultChatTransport, type UIMessage } from "ai";
import ReactMarkdown from "react-markdown";
import { Cpu, Send, Square, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { useCommand } from "./context";
import { PageHeading } from "./common";
import { telemetryIsFresh } from "@/lib/command/rules";
import { toast } from "sonner";

const authHeaders = async (): Promise<Record<string, string>> => {
  const { data } = await supabase.auth.getSession();
  return data.session ? { Authorization: `Bearer ${data.session.access_token}` } : {};
};

const SUGGESTIONS = ["Why is my PC slow?", "What's using the most memory?", "Is anything running I don't need?", "Summarise my hardware"];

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
  }, [messages, status]);
  useEffect(() => {
    if (!busy) input.current?.focus();
  }, [busy]);

  const submit = (t: string) => {
    const v = t.trim();
    if (!v || busy) return;
    void sendMessage({ text: v });
    setText("");
  };
  const clear = async () => {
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
          <Button type="button" variant="outline" onClick={clear} disabled={busy || !messages.length}>
            <RotateCcw /> New chat
          </Button>
        }
      />
      <div className="pcchat-log" aria-live="polite">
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
            {m.parts.map((p, i) =>
              p.type === "text" ? (
                m.role === "assistant" ? (
                  <div className="pcchat-md" key={i}>
                    <ReactMarkdown>{p.text}</ReactMarkdown>
                  </div>
                ) : (
                  <p key={i}>{p.text}</p>
                )
              ) : null,
            )}
          </div>
        ))}
        {status === "submitted" && <div className="pcchat-msg assistant pcchat-typing">Checking your PC…</div>}
        {error && <div className="pcchat-error">{error.message || "The assistant could not answer right now."}</div>}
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
          placeholder="Ask your PC something…"
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              submit(text);
            }
          }}
        />
        {busy ? (
          <Button type="button" variant="outline" onClick={() => stop()} aria-label="Stop">
            <Square />
          </Button>
        ) : (
          <Button type="submit" disabled={!text.trim()} aria-label="Send">
            <Send />
          </Button>
        )}
      </form>
    </div>
  );
}
