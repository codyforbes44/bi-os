import { useEffect, useRef, useState } from "react";
import { applyKey, ARROW_DIRS, keyRows, moveKey, OSK_ATTR, type KeyPos } from "@/lib/os/keyboard";

const LABEL: Record<string, string> = { SPACE: "Space", DEL: "⌫ Delete", SEND: "Send", CLOSE: "Close", SHIFT: "⇧ Shift", SYM: "?123", ABC: "ABC" };

/** TV-remote keyboard: arrows move, OK types, Back deletes (or closes when empty). Owns the remote while open. */
export function OnScreenKeyboard({
  value,
  onChange,
  onSend,
  onClose,
  quick,
}: {
  value: string;
  onChange: (v: string) => void;
  onSend: (v: string) => void;
  onClose: () => void;
  quick: string[];
}) {
  const [pos, setPos] = useState<KeyPos>({ row: 1, col: 0 });
  const [quickIdx, setQuickIdx] = useState<number | null>(null);
  const [layer, setLayer] = useState<"letters" | "symbols">("letters");
  const [shift, setShift] = useState(false);
  const KEY_ROWS = keyRows(layer, shift);
  const val = useRef(value);
  val.current = value;

  useEffect(() => {
    document.documentElement.setAttribute(OSK_ATTR, "");
    return () => document.documentElement.removeAttribute(OSK_ATTR);
  }, []);

  useEffect(() => {
    const press = (key: string) => {
      const r = applyKey(val.current, key);
      if (r.action === "send") return onSend(val.current);
      if (r.action === "close") return onClose();
      if (r.action === "shift") return setShift((v) => !v);
      if (r.action === "layer") return setLayer((l) => (l === "letters" ? "symbols" : "letters"));
      onChange(r.text);
      if (key.length === 1) setShift(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const dir = ARROW_DIRS[e.key];
      const consume = () => {
        e.preventDefault();
        e.stopPropagation();
      };
      if (quickIdx !== null) {
        if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
          consume();
          setQuickIdx((i) => ((i ?? 0) + (e.key === "ArrowRight" ? 1 : -1) + quick.length) % quick.length);
        } else if (e.key === "ArrowDown" || e.key === "ArrowUp") {
          consume();
          setQuickIdx(null);
          setPos({ row: e.key === "ArrowDown" ? 0 : KEY_ROWS.length - 1, col: 0 });
        } else if (e.key === "Enter") {
          consume();
          onSend(quick[quickIdx]!);
        }
        return;
      }
      if (dir) {
        consume();
        if (dir === "up" && pos.row === 0) return setQuickIdx(0);
        if (dir === "down" && pos.row === KEY_ROWS.length - 1) return setQuickIdx(0);
        return setPos((p) => moveKey(p, dir));
      }
      if (e.key === "Enter") {
        consume();
        return press(KEY_ROWS[pos.row]![pos.col]!);
      }
      if (e.key === "Backspace" || e.key === "GoBack" || e.key === "BrowserBack" || e.key === "Escape") {
        consume();
        return val.current ? onChange(val.current.slice(0, -1)) : onClose();
      }
      if (e.key.length === 1) {
        consume();
        onChange(val.current + e.key);
      }
    };
    window.addEventListener("keydown", onKey, true);
    return () => window.removeEventListener("keydown", onKey, true);
  }, [pos, quickIdx, quick, onChange, onSend, onClose, KEY_ROWS]);

  return (
    <div className="osk" role="dialog" aria-label="On-screen keyboard">
      <div className="osk-draft">{value || <span>Use the arrows and OK to type…</span>}</div>
      <div className="osk-quick">
        {quick.map((q, i) => (
          <button type="button" key={q} className={quickIdx === i ? "on" : ""} onClick={() => onSend(q)}>
            {q}
          </button>
        ))}
      </div>
      {KEY_ROWS.map((row, r) => (
        <div className="osk-row" key={r}>
          {row.map((k, col) => (
            <button
              type="button"
              key={k}
              className={`osk-key ${k === "SPACE" ? "space" : k.length > 1 ? "wide" : ""} ${k === "SHIFT" && shift ? "active" : ""} ${quickIdx === null && pos.row === r && pos.col === col ? "on" : ""}`}
              onClick={() => {
                setPos({ row: r, col });
                const res = applyKey(value, k);
                if (res.action === "send") onSend(value);
                else if (res.action === "close") onClose();
                else if (res.action === "shift") setShift((v) => !v);
                else if (res.action === "layer") setLayer((l) => (l === "letters" ? "symbols" : "letters"));
                else {
                  onChange(res.text);
                  if (k.length === 1) setShift(false);
                }
              }}
            >
              {LABEL[k] ?? k}
            </button>
          ))}
        </div>
      ))}
    </div>
  );
}
