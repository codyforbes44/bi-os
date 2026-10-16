import { type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import {
  ArrowUpRight,
  Plus,
  Inbox,
  Play,
  Pause,
  RotateCcw,
  Timer,
  CircleCheck,
  Circle,
} from "lucide-react";
import { useCommand, type Entry } from "./context";
export function Section({
  title,
  kicker,
  children,
  action,
  className = "",
}: {
  title: string;
  kicker?: string;
  children: ReactNode;
  action?: ReactNode;
  className?: string;
}) {
  return (
    <section className={`workspace-section ${className}`}>
      <div className="section-heading">
        <div>
          {kicker && <span className="eyebrow">{kicker}</span>}
          <h2>{title}</h2>
        </div>
        {action}
      </div>
      {children}
    </section>
  );
}
export function Empty({
  text = "Nothing here yet",
  icon: Icon = Inbox,
}: {
  text?: string;
  icon?: any;
}) {
  return (
    <div className="empty">
      <Icon size={25} />
      <span>{text}</span>
    </div>
  );
}
export function IconButton({
  label,
  children,
  onClick,
  disabled,
}: {
  label: string;
  children: ReactNode;
  onClick?: () => void;
  disabled?: boolean;
}) {
  return (
    <Button
      type="button"
      variant="ghost"
      size="icon"
      title={label}
      aria-label={label}
      onClick={onClick}
      disabled={disabled}
    >
      {children}
    </Button>
  );
}
export function FocusTimer() {
  const { focus, setFocus, running, setRunning } = useCommand();
  return (
    <div className="focus-widget">
      <div className="focus-caption">
        <Timer size={15} />
        <span>DEEP WORK</span>
        <span className="status-dot" />
      </div>
      <div className={`focus-ring ${running ? "is-running" : ""}`}>
        <span className="timer-time">
          {String(Math.floor(focus / 60)).padStart(2, "0")}
          <b>:</b>
          {String(focus % 60).padStart(2, "0")}
        </span>
        <span className="muted text-xs">{running ? "Stay in the zone" : "Ready when you are"}</span>
      </div>
      <div className="flex justify-center gap-3">
        <Button onClick={() => setRunning(!running)} size="sm">
          {running ? <Pause /> : <Play />}
          {running ? "Pause" : "Start focus"}
        </Button>
        <IconButton
          label="Reset focus"
          onClick={() => {
            setRunning(false);
            setFocus(25 * 60);
          }}
        >
          <RotateCcw size={16} />
        </IconButton>
      </div>
    </div>
  );
}
export function TaskRows({ limit = 8 }: { limit?: number }) {
  const { entries, persist } = useCommand();
  const tasks = entries.filter((e: Entry) => e.kind === "task").slice(0, limit);
  return tasks.length ? (
    <div className="task-list">
      {tasks.map((e: Entry) => (
        <div className="task-row" key={e.id}>
          <IconButton
            label={e.payload["done"] ? "Reopen task" : "Complete task"}
            onClick={() =>
              persist("task", e.title, { ...e.payload, done: !e.payload["done"] }, e.id)
            }
          >
            {e.payload["done"] ? <CircleCheck className="text-primary" /> : <Circle />}
          </IconButton>
          <div className={e.payload["done"] ? "completed" : ""}>
            <strong>{e.title}</strong>
            <span>
              {e.payload["date"] || "No deadline"}
              {e.payload["priority"] ? " · " + e.payload["priority"] : ""}
            </span>
          </div>
          <span className={`tag ${e.payload["done"] ? "mint" : "neutral"}`}>
            {e.payload["done"] ? "Done" : "To do"}
          </span>
        </div>
      ))}
    </div>
  ) : (
    <Empty text="Your next task starts here" />
  );
}
export function ArrowLink({
  href = "/calendar",
  children,
}: {
  href?: string;
  children: ReactNode;
}) {
  return (
    <a className="inline-link" href={href}>
      {children}
      <ArrowUpRight size={14} />
    </a>
  );
}
export function AddAction({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <Button size="sm" variant="outline" onClick={onClick}>
      <Plus size={14} />
      {label}
    </Button>
  );
}
/** Shown when a service card cannot load; Retry re-reads that service without leaving the page. */
export function Unavailable({ text, onRetry }: { text: string; onRetry: () => void }) {
  return (
    <span className="unavailable-row">
      <span className="muted">{text}</span>
      <Button
        type="button"
        size="sm"
        variant="outline"
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          onRetry();
        }}
      >
        <RotateCcw size={13} />
        Retry
      </Button>
    </span>
  );
}
