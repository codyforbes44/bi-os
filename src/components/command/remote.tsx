import { useEffect, useMemo, useRef, useState } from "react";
import { useLocation, useNavigate, useRouter } from "@tanstack/react-router";
import { useCommand, type Entry } from "./context";
import { normalizeLayout } from "@/lib/os/launcher";
import { remoteSuppressed } from "@/lib/os/keyboard";
import { channelList, remoteAction, stepChannel, tune, type Channel } from "@/lib/os/remote";
import { arrowDir, FOCUSABLE, pickNext } from "@/lib/os/spatial";
import { colorButton, COLOR_PAGES, isTvBack, isWebOS, TV_FLAG_KEY, TV_IDLE_MS } from "@/lib/os/tv";

export function useChannels(): Channel[] {
  const c = useCommand();
  const saved = c.entries.find((e: Entry) => e.kind === "launcher");
  return useMemo(() => channelList(normalizeLayout(saved?.payload)), [saved?.payload]);
}

const isEditable = (t: EventTarget | null) =>
  t instanceof HTMLElement &&
  (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName) || t.tagName === "IFRAME");

const visible = (el: HTMLElement) => {
  const r = el.getBoundingClientRect();
  return r.width > 0 && r.height > 0 && r.bottom > 0 && r.top < window.innerHeight * 1.5;
};

/** Move focus to the nearest focusable element in an arrow direction. */
function moveFocus(dir: NonNullable<ReturnType<typeof arrowDir>>): boolean {
  const els = [...document.querySelectorAll<HTMLElement>(FOCUSABLE)].filter(visible);
  const cur = document.activeElement instanceof HTMLElement && els.includes(document.activeElement) ? document.activeElement : null;
  if (!cur) {
    els[0]?.focus();
    return !!els[0];
  }
  const others = els.filter((e) => e !== cur);
  const i = pickNext(cur.getBoundingClientRect(), others.map((e) => e.getBoundingClientRect()), dir);
  if (i < 0) return false;
  others[i]!.focus();
  others[i]!.scrollIntoView({ block: "nearest", inline: "nearest" });
  return true;
}

/** Global TV-remote handler: numbers, CH+/-, Home, Back, color buttons and arrow focus on every page. */
export function RemoteControl() {
  const channels = useChannels();
  const navigate = useNavigate();
  const router = useRouter();
  const path = useLocation({ select: (l) => l.pathname });
  const [overlay, setOverlay] = useState<string | null>(null);
  const [confirmExit, setConfirmExit] = useState(false);
  const digits = useRef("");
  const timer = useRef<number | undefined>(undefined);
  const hide = useRef<number | undefined>(undefined);

  // TV app mode, current page marker and idle dimming.
  useEffect(() => {
    const html = document.documentElement;
    if (isWebOS(navigator.userAgent) || new URLSearchParams(location.search).has("tv")) localStorage.setItem(TV_FLAG_KEY, "1");
    if (localStorage.getItem(TV_FLAG_KEY) === "1") html.setAttribute("data-tv", "");
  }, []);
  useEffect(() => {
    document.documentElement.setAttribute("data-page", path === "/tv" ? "tv" : "app");
  }, [path]);
  useEffect(() => {
    let idle: number | undefined;
    const wake = () => {
      document.documentElement.removeAttribute("data-idle");
      window.clearTimeout(idle);
      idle = window.setTimeout(() => document.documentElement.setAttribute("data-idle", ""), TV_IDLE_MS);
    };
    wake();
    const evs = ["keydown", "pointermove", "pointerdown"] as const;
    evs.forEach((e) => window.addEventListener(e, wake, { passive: true }));
    return () => {
      window.clearTimeout(idle);
      evs.forEach((e) => window.removeEventListener(e, wake));
    };
  }, []);

  useEffect(() => {
    const show = (text: string) => {
      setOverlay(text);
      window.clearTimeout(hide.current);
      hide.current = window.setTimeout(() => setOverlay(null), 1800);
    };
    const nav = (to: string) => {
      sessionStorage.setItem("remote-nav", to);
      void navigate({ to });
    };
    const go = (ch: Channel | undefined, typed: string) => {
      if (!ch) return show(`CH ${typed.padStart(2, "0")} · No channel`);
      show(`CH ${String(ch.number).padStart(2, "0")} · ${ch.label}`);
      nav(ch.to);
    };
    const back = () => {
      if (path === "/os/desktop") setConfirmExit(true);
      else router.history.back();
    };
    const commit = () => {
      const typed = digits.current;
      digits.current = "";
      window.clearTimeout(timer.current);
      if (typed) go(tune(channels, typed), typed);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey || e.defaultPrevented) return;
      if (document.querySelector('[data-drive-viewer]')) return;
      if (remoteSuppressed(document)) return;
      if (isTvBack(e.keyCode)) {
        e.preventDefault();
        if (isEditable(e.target)) return (e.target as HTMLElement).blur();
        return back();
      }
      if (isEditable(e.target)) return;
      const color = colorButton(e.key, e.keyCode);
      if (color) {
        e.preventDefault();
        show(COLOR_PAGES[color].label);
        return nav(COLOR_PAGES[color].to);
      }
      const dir = arrowDir(e.key);
      if (dir) {
        // Desktop has its own launcher grid; elsewhere arrows move focus in the TV app.
        if (path !== "/os/desktop" && document.documentElement.hasAttribute("data-tv") && moveFocus(dir)) e.preventDefault();
        return;
      }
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
      else if (a.type === "back") back();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [channels, path, navigate, router]);

  return (
    <>
      {overlay && (
        <div className="remote-osd" role="status" aria-live="polite">
          {overlay}
        </div>
      )}
      {confirmExit && <ExitDialog onStay={() => setConfirmExit(false)} />}
    </>
  );
}

function ExitDialog({ onStay }: { onStay: () => void }) {
  const stay = useRef<HTMLButtonElement>(null);
  useEffect(() => stay.current?.focus(), []);
  const exit = () => {
    const w = window as unknown as { webOS?: { platformBack?: () => void } };
    if (w.webOS?.platformBack) w.webOS.platformBack();
    else window.close();
    onStay();
  };
  return (
    <div className="tv-exit" role="dialog" aria-modal="true" aria-label="Exit Command Center?">
      <div className="tv-exit-box">
        <strong>Exit Command Center?</strong>
        <div className="tv-exit-actions">
          <button ref={stay} type="button" onClick={onStay}>
            Stay
          </button>
          <button type="button" onClick={exit}>
            Exit
          </button>
        </div>
      </div>
    </div>
  );
}

/** Color-button legend shown on the Desktop. */
export function ColorLegend() {
  return (
    <div className="tv-legend" aria-label="Remote color buttons">
      {(Object.keys(COLOR_PAGES) as (keyof typeof COLOR_PAGES)[]).map((k) => (
        <span key={k}>
          <i className={`tv-dot tv-dot-${k}`} />
          {COLOR_PAGES[k].label}
        </span>
      ))}
    </div>
  );
}
