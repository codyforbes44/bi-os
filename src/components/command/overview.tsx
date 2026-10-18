import { Link } from "@tanstack/react-router";
import { useState } from "react";
import {
  ArrowUpRight,
  CalendarDays,
  Mail,
  FolderKanban,
  CheckCheck,
  Plus,
  Sun,
  Sparkles,
  ArrowRight,
  ContactRound,
  Clock3,
  CloudSun,
  ChevronRight,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useCommand, type Entry } from "./context";
import { Section, Empty, FocusTimer, TaskRows } from "./shared";
import {
  formatClock,
  formatDay,
  formatTime,
  formatDateTime,
  formatZoneName,
  dayKey,
} from "@/lib/time/format";
import { EntryDialog } from "./screens";
export function Overview() {
  const c = useCommand();
  const [add, setAdd] = useState(false);
  const projects = c.entries.filter((e: Entry) => e.kind === "project");
  const tasks = c.entries.filter((e: Entry) => e.kind === "task");
  const completed = tasks.filter((e: Entry) => e.payload["done"]).length;
  const events = c.data?.events || [];
  const mail = c.data?.mail || [];
  const contacts = c.entries.filter((e: Entry) => e.kind === "contact");
  const localHour = c.now
    ? Number(
        c.now.toLocaleTimeString("en-US", { timeZone: c.timeZone, hour: "numeric", hour12: false }),
      )
    : 12;
  return (
    <>
      <div className="page-heading">
        <div>
          <span className="eyebrow">YOUR DAY, AT A GLANCE</span>
          <h1>
            Good {localHour < 12 ? "morning" : localHour < 18 ? "afternoon" : "evening"}, Cody
            <span className="heading-dot">.</span>
          </h1>
          <p>Clear mind. Connected workspace. Let’s make it count.</p>
        </div>
        <Button variant="outline" size="sm" onClick={() => setAdd(true)}>
          <Plus />
          New project
        </Button>
      </div>
      <div className="overview-metrics">
        {[
          {
            label: "Unread emails",
            value: c.data?.owner ? c.data.unread : "—",
            note: "Your Gmail inbox",
            Icon: Mail,
            accent: "mint",
            link: "/communications",
          },
          {
            label: "Upcoming events",
            value: c.data?.owner ? events.length : "—",
            note: "Google Calendar",
            Icon: CalendarDays,
            accent: "blue",
            link: "/calendar",
          },
          {
            label: "Active projects",
            value: projects.length,
            note: "In your workspace",
            Icon: FolderKanban,
            accent: "amber",
            link: "/home",
          },
          {
            label: "Tasks completed",
            value: `${completed}/${tasks.length}`,
            note: "Keep moving forward",
            Icon: CheckCheck,
            accent: "violet",
            link: "/calendar",
          },
        ].map((m) => (
          <Link to={m.link as any} className="metric-tile" key={m.label}>
            <div className="metric-top">
              <span>{m.label}</span>
              <m.Icon size={18} className={`tone-${m.accent}`} />
            </div>
            <strong>{m.value}</strong>
            <div className="metric-foot">
              <span>{m.note}</span>
              <ArrowUpRight size={14} />
            </div>
          </Link>
        ))}
      </div>
      <div className="overview-priority">
        <Section
          title="Today’s agenda"
          kicker="MAKE SPACE FOR WHAT MATTERS"
          action={
            <Button asChild size="icon" variant="ghost">
              <Link to="/calendar" aria-label="Open calendar">
                <ArrowUpRight size={18} />
              </Link>
            </Button>
          }
        >
          <div className="agenda-date">
            <CalendarDays size={17} />
            {c.now?.toLocaleDateString("en-US", {
              timeZone: c.timeZone,
              weekday: "long",
              month: "long",
              day: "numeric",
            }) || "Today"}
            <span className="tag mint">{events.length} upcoming</span>
          </div>
          {events.length ? (
            <div className="agenda-list">
              {events.slice(0, 4).map((e: any) => (
                <div key={e.id} className="agenda-row">
                  <div className="agenda-time">
                    {formatTime(e.start, c.timeZone, c.clockFormat)}
                    <span>{formatDay(e.start, c.timeZone)}</span>
                  </div>
                  <i />
                  <div>
                    <strong>{e.title}</strong>
                    <span>{e.location || "Google Calendar"}</span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <Empty
              text={c.session ? "No upcoming events" : "Your calendar, once you sign in"}
              icon={CalendarDays}
            />
          )}
          <Link to="/calendar" className="section-bottom-link">
            View calendar <ArrowRight size={14} />
          </Link>
        </Section>
        <Section title="Focus session" kicker="ONE THING AT A TIME">
          <FocusTimer />
        </Section>
      </div>
      <div className="overview-middle">
        <Section
          title="Project requests"
          kicker="FROM IDEA TO DONE"
          action={
            <Button size="sm" variant="ghost" onClick={() => setAdd(true)}>
              <Plus size={15} />
              Add
            </Button>
          }
        >
          <div className="segmented">
            <span className="selected">
              Active <b>{projects.length}</b>
            </span>
            <span>
              Completed{" "}
              <b>{projects.filter((p: Entry) => p.payload["status"] === "Completed").length}</b>
            </span>
          </div>
          {projects.length ? (
            <div>
              {projects.slice(0, 4).map((p: Entry) => (
                <div className="project-row" key={p.id}>
                  <span className="project-icon">
                    <FolderKanban size={19} />
                  </span>
                  <div>
                    <strong>{p.title}</strong>
                    <span>{p.payload["notes"] || "Personal project"}</span>
                  </div>
                  <span className="tag mint">{p.payload["status"] || "In progress"}</span>
                </div>
              ))}
            </div>
          ) : (
            <Empty text="A clean slate for your next project" icon={FolderKanban} />
          )}
          <div className="project-summary">
            <span>
              <i className="status-dot" /> {projects.length} active projects
            </span>
            <span>PERSONAL WORKSPACE</span>
          </div>
        </Section>
        <Section
          title="Today’s tasks"
          kicker="SMALL STEPS, REAL PROGRESS"
          action={
            <Button asChild variant="ghost" size="icon">
              <Link to="/calendar" aria-label="Open tasks">
                <ArrowUpRight size={18} />
              </Link>
            </Button>
          }
        >
          <TaskRows limit={5} />
          <div className="task-completion">
            <span>Completion</span>
            <strong>{tasks.length ? Math.round((completed / tasks.length) * 100) : 0}%</strong>
          </div>
          <progress value={completed} max={tasks.length || 1} />
        </Section>
      </div>
      <Section
        title="Communications"
        kicker="STAY IN THE LOOP"
        action={
          <Button asChild size="sm" variant="ghost">
            <Link to="/communications">
              Open inbox
              <ArrowUpRight size={15} />
            </Link>
          </Button>
        }
      >
        <div className="inbox-header">
          <span>
            <Mail size={16} /> Gmail inbox
          </span>
          <span className="tag mint">{c.data?.unread || 0} unread</span>
        </div>
        {mail.length ? (
          <div className="inbox-preview">
            {mail.slice(0, 4).map((m: any) => (
              <Link to="/communications" className="mail-row" key={m.id}>
                <span className="sender-avatar">
                  {m.from.replace(/"/g, "").slice(0, 1).toUpperCase()}
                </span>
                <div>
                  <strong>{m.from.replace(/<.*>/, "").replace(/"/g, "")}</strong>
                  <span>{m.subject}</span>
                  <p>{m.snippet}</p>
                </div>
                <span className="mail-time">
                  {m.date ? formatDay(new Date(m.date), c.timeZone) : ""}
                  {m.unread && <i className="status-dot" />}
                </span>
                <ChevronRight size={15} />
              </Link>
            ))}
          </div>
        ) : (
          <Empty
            text={
              c.session
                ? "Your inbox is clear"
                : "Your conversations stay private until you sign in"
            }
            icon={Mail}
          />
        )}
      </Section>
      <div className="overview-bottom">
        <Section
          title="Your network"
          kicker="PEOPLE BEHIND THE PROJECTS"
          action={
            <Button asChild variant="ghost" size="icon">
              <Link to="/contacts" aria-label="Open contacts">
                <ArrowUpRight size={18} />
              </Link>
            </Button>
          }
        >
          {contacts.length ? (
            <div className="contact-preview">
              <span className="large-avatar">{contacts[0].title.slice(0, 2).toUpperCase()}</span>
              <h3>{contacts[0].title}</h3>
              <p>{contacts[0].payload["company"] || "Personal contact"}</p>
              <Link to="/contacts" className="inline-link">
                View contact
                <ArrowRight size={14} />
              </Link>
            </div>
          ) : (
            <Empty text="Good work starts with good people" icon={ContactRound} />
          )}
          <Link to="/contacts" className="section-bottom-link">
            Manage contacts
            <ArrowRight size={14} />
          </Link>
        </Section>
        <Section title="Outside your window" kicker={c.settings.location.name.toUpperCase()}>
          <div className="weather-detail">
            <CloudSun size={55} />
            <strong>
              {c.weather ? Math.round(c.weather.temperature) + "°" : "—°"}
              <span>{c.temperatureSymbol}</span>
            </strong>
            <p>
              {c.weather
                ? c.weather.code === 0
                  ? "Clear skies"
                  : c.weather.code < 4
                    ? "Partly cloudy"
                    : "Current conditions"
                : "Weather unavailable"}
            </p>
            <div>
              <span>H {c.weather ? Math.round(c.weather.high) + "°" : "—"}</span>
              <span>L {c.weather ? Math.round(c.weather.low) + "°" : "—"}</span>
            </div>
          </div>
          <a
            className="weather-source"
            href="https://open-meteo.com"
            target="_blank"
            rel="noreferrer"
          >
            Weather by Open-Meteo
            <ArrowUpRight size={12} />
          </a>
        </Section>
      </div>
      <div className="assistant-strip">
        <span className="assistant-mark">
          <Sparkles size={23} />
        </span>
        <div>
          <span className="eyebrow">A LITTLE EXTRA CLARITY</span>
          <h3>What’s on your mind?</h3>
          <p>Your assistant is here when you need a second perspective.</p>
        </div>
        <Button asChild variant="outline" size="sm">
          <Link to="/assistant">
            Ask assistant
            <ArrowUpRight />
          </Link>
        </Button>
      </div>
      {add && <EntryDialog kind="project" onClose={() => setAdd(false)} />}
    </>
  );
}
