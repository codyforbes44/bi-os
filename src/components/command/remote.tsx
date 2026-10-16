import { useEffect, useMemo, useRef, useState } from "react";
import { useLocation, useNavigate, useRouter } from "@tanstack/react-router";
import { useCommand, type Entry } from "./context";
import { normalizeLayout } from "@/lib/os/launcher";
import { remoteSuppressed } from "@/lib/os/keyboard";
import { channelList, remoteAction, stepChannel, tune, type Channel } from "@/lib/os/remote";

export function useChannels(): Channel[] {
  const c = useCommand();
  const saved = c.entries.find((e: Entry) => e.kind === "launcher");
  return useMemo(() => channelList(normalizeLayout(saved?.payload)), [saved?.payload]);
}

const isEditable = (t: EventTarget | null) =>
  t instanceof HTMLElement &&
  (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName) || t.tagName === "IFRAME");

/** Global TV-remote handler: number keys, CH+/CH-, Home and Back work on every page. */
export function RemoteControl() {
  const channels = useChannels();
  const navigate = useNavigate();
  const router = useRouter();
  const path = useLocation({ select: (l) => l.pathname });
  const [overlay, setOverlay] = useState<string | null>(null);
  const digits = useRef("");
  const timer = useRef<number | undefined>(undefined);
  const hide = useRef<number | undefined>(undefined);

  useEffect(() => {
    const show = (text: string) => {
      setOverlay(text);
      window.clearTimeout(hide.current);
      hide.current = window.setTimeout(() => setOverlay(null), 1800);
    };
    const go = (ch: Channel | undefined, typed: string) => {
      if (!ch) return show(`CH ${typed.padStart(2, "0")} · No channel`);
      show(`CH ${String(ch.number).padStart(2, "0")} · ${ch.label}`);
      sessionStorage.setItem("remote-nav", ch.to);
      void navigate({ to: ch.to });
    };
    const commit = () => {
      const typed = digits.current;
      digits.current = "";
      window.clearTimeout(timer.current);
      if (typed) go(tune(channels, typed), typed);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey || isEditable(e.target) || remoteSuppressed(document)) return;
      const a = remoteAction(e.key);
      if (!a) return;
      if (a.type === "enter") {
        if (!digits.current) return;
        e.preventDefault();
        return commit();
      }
      e.preventDefault();
      if (a.type === "digit") {
        digits.current = (digits.current + a.digit).slice(-2);
        show(`CH ${digits.current.padStart(2, "_")}`);
        window.clearTimeout(timer.current);
        timer.current = window.setTimeout(commit, digits.current.length >= 2 ? 0 : 1200);
      } else if (a.type === "up" || a.type === "down") go(stepChannel(channels, path, a.type === "up" ? 1 : -1), "");
      else if (a.type === "home") go(channels[0], "0");
      else if (a.type === "back") router.history.back();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [channels, path, navigate, router]);

  if (!overlay) return null;
  return (
    <div className="remote-osd" role="status" aria-live="polite">
      {overlay}
    </div>
  );
}
