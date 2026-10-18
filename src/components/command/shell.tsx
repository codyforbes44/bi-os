import { LogoMark } from "@/components/site/logo-mark";
import { CONTACT, PARENT, SUPPORT_EMAIL } from "@/lib/site/public";
import { UpdatePill } from "./update-pill";
import { RemoteControl } from "./remote";
import { Link, useLocation } from "@tanstack/react-router";
import { useState, type ReactNode } from "react";
import {
  Gauge,
  Activity,
  AppWindow,
  ListChecks,
  MessagesSquare,
  SlidersHorizontal,
  HardDrive,
  LayoutGrid,
  CalendarDays,
  Mail,
  Music2,
  ChartNoAxesCombined,
  ContactRound,
  Monitor,
  Settings2,
  Sparkles,
  Search,
  Bell,
  CloudSun,
  Wifi,
  Maximize,
  LogOut,
  ArrowUpRight,
  ChevronRight,
  Headphones,
  Volume2,
  ListMusic,
  Blocks,
  Table2,
  ShieldCheck,
  Globe,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { lovable } from "@/integrations/lovable";
import { supabase } from "@/integrations/supabase/client";
import { useCommand, type Entry } from "./context";
import { IconButton } from "./shared";
import { telemetryIsFresh } from "@/lib/command/rules";
import mountain from "@/assets/focus-landscape.jpg";
import {
  formatClock,
  formatDay,
  formatTime,
  formatDateTime,
  formatZoneName,
  dayKey,
} from "@/lib/time/format";
import { toast } from "sonner";
const navigation = [
  ["/dashboard", "Dashboard", Gauge],
  ["/home", "Overview", LayoutGrid],
  ["/calendar", "Calendar & Tasks", CalendarDays],
  ["/communications", "Communications", Mail],
  ["/media", "Media", Music2],
  ["/drive", "Drive", HardDrive],
  ["/sheets", "Sheets", Table2],
  ["/browser", "Browser", Globe],
  ["/analytics", "Analytics & Insights", ChartNoAxesCombined],
  ["/contacts", "Contacts & CRM", ContactRound],
  ["/system", "System Monitoring", Monitor],
  ["/assistant", "AI Assistant", Sparkles],
  ["/settings", "Settings", Settings2],
] as const;
const osNavigation = [
  ["/os/desktop", "Desktop", AppWindow],
  ["/os/tasks", "Task Manager", ListChecks],
  ["/pc-status", "PC Status", Activity],
  ["/pc-chat", "PC Chat", MessagesSquare],
  ["/inventory", "Apps & Workflows", Blocks],
  ["/os/replacement", "Windows Replacement", ShieldCheck],
  ["/os/settings", "OS Settings", SlidersHorizontal],
] as const;
const allNav = [...navigation, ...osNavigation];
export function CommandShell({ children }: { children: ReactNode }) {
  const c = useCommand();
  const path = useLocation().pathname;
  const [login, setLogin] = useState(false);
  const [search, setSearch] = useState("");
  const [searchOpen, setSearchOpen] = useState(false);
  const [notifications, setNotifications] = useState(false);
  const date = c.now
    ? c.now.toLocaleDateString("en-US", {
        timeZone: c.timeZone,
        weekday: "short",
        month: "short",
        day: "numeric",
      })
    : undefined;
  const time = c.now ? formatClock(c.now, c.timeZone, c.clockFormat) : undefined;
  const pcFresh = telemetryIsFresh(c.data?.pc?.updated_at || null);
  const readings = c.data?.pc?.readings || {};
  const signIn = async (provider: "google" | "lovable") => {
    const r = await lovable.auth.signInWithOAuth(provider, {
      redirect_uri: window.location.origin + (window.location.pathname === "/" ? "/home" : window.location.pathname),
    });
    if (r.error) toast.error(r.error.message);
    else setLogin(false);
    c.setLoginRequested(false);
  };
  const isOwner = c.data?.owner;
  return (
    <div
      className={`command-shell density-${c.settings.density || "comfortable"} type-${c.settings.textSize || "normal"}`}
    >
      <header className="status-strip">
        <div className="status-clock">
          <strong>{time || "--:--"}</strong>
          <span>
            {date || "LOCAL TIME"} <b>{c.now ? formatZoneName(c.now, c.timeZone) : ""}</b>
            {c.clockWrong && (
              <b
                className="text-destructive"
                title="Your device clock is wrong; showing corrected time"
              >
                {" "}
                · device clock off
              </b>
            )}
          </span>
        </div>
        <div className="status-weather">
          <CloudSun className="weather-icon" size={25} />
          <div>
            <strong>
              {c.weather
                ? Math.round(c.weather.temperature) + "°" + c.temperatureSymbol
                : "—°" + c.temperatureSymbol}
            </strong>
            <span title={c.settings.location.name}>{c.settings.location.name}</span>
          </div>
        </div>
        <div className="status-hardware">
          <div>
            <Monitor size={14} />
            <span>CPU</span>
            <strong>{pcFresh ? Math.round(readings.cpu) + "%" : "—"}</strong>
            <i className={pcFresh ? "sensor-active" : ""} />
          </div>
          <div>
            <span>RAM</span>
            <strong>{pcFresh ? Math.round(readings.ram) + "%" : "—"}</strong>
            <i className={pcFresh ? "sensor-active" : ""} />
          </div>
        </div>
        <div className="status-right">
          <UpdatePill />
          <RemoteControl />
          <span className={`connection-label ${isOwner ? "text-primary" : ""}`}>
            <Wifi size={14} />
            {isOwner ? "Connected" : "Standby"}
          </span>
          <IconButton label="Notifications" onClick={() => setNotifications(!notifications)}>
            <Bell size={18} />
          </IconButton>
          <Button
            className="avatar"
            size="icon"
            variant="secondary"
            title={c.session ? "Account" : "Sign in"}
            onClick={() => c.setLoginRequested(true)}
          >
            CF
          </Button>
        </div>
      </header>
      <aside className="sidebar">
        <Link to="/home" className="wordmark">
          <LogoMark size={26} className="wordmark-mark" />
          <div>
            OS<span>by {PARENT.name} (3BI)</span>
          </div>
        </Link>
        <span className="nav-caption">WORKSPACE</span>
        <nav>
          {navigation.map(([to, label, Icon]) => (
            <Button
              key={to}
              variant="ghost"
              asChild
              className={`nav-link ${path === to ? "active" : ""}`}
            >
              <Link to={to} aria-label={label} aria-current={path === to ? "page" : undefined}>
                <Icon size={18} />
                <span>{label}</span>
                {path === to && <i />}
              </Link>
            </Button>
          ))}
        </nav>
        <span className="nav-caption">SYSTEM</span>
        <nav>
          {osNavigation.map(([to, label, Icon]) => (
            <Button
              key={to}
              variant="ghost"
              asChild
              className={`nav-link ${path === to ? "active" : ""}`}
            >
              <Link to={to} aria-label={label} aria-current={path === to ? "page" : undefined}>
                <Icon size={18} />
                <span>{label}</span>
                {path === to && <i />}
              </Link>
            </Button>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <a href={PARENT.url}>Part of {PARENT.name} (3BI)</a>
          <Link to="/contact">Help & contact</Link>
          <div className="system-label">
            <span className="status-dot" />
            {pcFresh ? "Windows connected" : "Windows offline"}
          </div>
          <div className="sidebar-profile">
            <div className="profile-initials">CF</div>
            <div>
              <strong>Cody Forbes</strong>
              <span>Personal workspace</span>
            </div>
          </div>
          <Button
            size="sm"
            variant="ghost"
            className="w-full justify-start text-muted-foreground"
            onClick={() => {
              if (c.session) {
                void supabase.auth.signOut();
              } else setLogin(true);
            }}
          >
            <LogOut size={15} />
            {c.session ? "Sign out" : "Sign in"}
          </Button>
        </div>
      </aside>
      <main className="main-workspace">
        <div className="workspace-topline">
          <span>
            <span className="status-dot" /> PERSONAL COMMAND CENTER <span className="muted">/</span>{" "}
            <b>{allNav.find((n) => n[0] === path)?.[1]?.toUpperCase()}</b>
          </span>
          <div>
            <IconButton label="Search workspace" onClick={() => setSearchOpen(!searchOpen)}>
              <Search size={17} />
            </IconButton>
            <IconButton
              label="Enter full screen"
              onClick={() => {
                if (!document.fullscreenElement)
                  void document.documentElement
                    .requestFullscreen()
                    .catch(() => toast.error("Full screen is unavailable here"));
                else void document.exitFullscreen();
              }}
            >
              <Maximize size={16} />
            </IconButton>
          </div>
        </div>
        {c.session && c.data && !isOwner && (
          <div className="notice">
            This account does not have owner access.
            <Button size="sm" variant="outline" onClick={() => void supabase.auth.signOut()}>
              Switch account
            </Button>
          </div>
        )}
        {c.error && (
          <div className="notice">
            Your information could not load.
            <Button size="sm" variant="outline" onClick={c.refresh}>
              Try again
            </Button>
          </div>
        )}
        {children}
        <footer className="workspace-footer">
          <span>
            <span className="status-dot" />{" "}
            {isOwner
              ? "All systems in view"
              : "Personal workspace · sign in for connected information"}
          </span>
          <span>
            COMMAND CENTER <b>01</b>
          </span>
        </footer>
      </main>
      <div className="media-dock">
        <div className="dock-art">
          <img src={mountain} width={1024} height={1024} loading="lazy" alt="Mountain landscape" />
          <Headphones size={16} />
        </div>
        <div className="dock-track">
          <span className="eyebrow">
            {c.video || c.playlist ? "NOW PLAYING" : "YOUR SOUNDTRACK"}
          </span>
          <strong>
            {c.playlist
              ? c.playlist.name
              : c.video
                ? c.entries.find(
                    (e: Entry) => e.kind === "video" && e.payload["videoId"] === c.video,
                  )?.title || "YouTube video"
                : "A little room to focus"}
          </strong>
          <span className="muted">{c.video || c.playlist ? "YouTube" : "No video selected"}</span>
        </div>
        {c.video || c.playlist ? (
          <iframe
            className="youtube-persistent"
            width="320"
            height="180"
            src={
              c.playlist
                ? `https://www.youtube.com/embed/videoseries?list=${c.playlist.id}&autoplay=1`
                : `https://www.youtube.com/embed/${c.video}?autoplay=1`
            }
            title="YouTube player"
            allow="autoplay; encrypted-media; picture-in-picture"
            allowFullScreen
          />
        ) : (
          <div className="dock-controls">
            <Link to="/media" className="dock-play" aria-label="Open media">
              <Music2 size={21} />
            </Link>
            <span>Choose a video</span>
            <div className="silent-wave">
              {Array.from({ length: 30 }, (_, i) => (
                <i key={i} />
              ))}
            </div>
          </div>
        )}
        <div className="dock-right">
          <Button asChild variant="ghost" size="icon" title="Open media queue">
            <Link to="/media" aria-label="Open media queue">
              <ListMusic size={19} />
            </Link>
          </Button>
          <Volume2 size={18} />
          <span>YOUTUBE</span>
        </div>
      </div>
      {(login || c.loginRequested) && (
        <div
          className="modal-backdrop"
          onClick={() => {
            setLogin(false);
            c.setLoginRequested(false);
          }}
        >
          <div className="dialog-box" onClick={(e) => e.stopPropagation()}>
            <span className="eyebrow">PERSONAL ACCESS</span>
            <h2>{c.session ? "Your account" : "Welcome back, Cody"}</h2>
            <p className="muted">
              {c.session
                ? "Your connected services are private."
                : "Sign in with the Google account connected to this workspace."}
            </p>
            <p className="muted">Need help? <a href={`mailto:${SUPPORT_EMAIL}`}>{SUPPORT_EMAIL}</a> · <a href={CONTACT.tel}>{CONTACT.phone}</a></p>
            {c.session ? (
              <Button
                onClick={() => {
                  void supabase.auth.signOut();
                  setLogin(false);
                  c.setLoginRequested(false);
                }}
              >
                Sign out
              </Button>
            ) : (
              <div className="grid gap-3 mt-6">
                <Button onClick={() => signIn("google")}>
                  Continue with Google <ArrowUpRight />
                </Button>
                <Button variant="outline" onClick={() => signIn("lovable")}>
                  Sign in with Lovable
                </Button>
              </div>
            )}
            <Button
              variant="ghost"
              className="mt-3"
              onClick={() => {
                setLogin(false);
                c.setLoginRequested(false);
              }}
            >
              Close
            </Button>
          </div>
        </div>
      )}
      {searchOpen && (
        <div className="modal-backdrop" onClick={() => setSearchOpen(false)}>
          <div className="dialog-box" onClick={(e) => e.stopPropagation()}>
            <h2>Search workspace</h2>
            <input
              autoFocus
              aria-label="Search workspace"
              placeholder="Tasks, contacts, projects…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            {c.entries
              .filter((e: Entry) => e.title.toLowerCase().includes(search.toLowerCase()))
              .slice(0, 8)
              .map((e: Entry) => (
                <div className="search-result" key={e.id}>
                  <span>{e.title}</span>
                  <span className="tag">{e.kind}</span>
                </div>
              ))}
            <Button variant="ghost" onClick={() => setSearchOpen(false)}>
              Close
            </Button>
          </div>
        </div>
      )}
      {notifications && (
        <div className="notification-popover">
          <h3>Notifications</h3>
          <p>
            {isOwner
              ? `${c.data?.unread || 0} unread emails in the latest inbox messages`
              : "Sign in to see your notifications"}
          </p>
          <Button size="sm" variant="outline" onClick={() => setNotifications(false)}>
            Dismiss
          </Button>
        </div>
      )}
    </div>
  );
}
