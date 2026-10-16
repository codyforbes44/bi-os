import { useState } from "react";
import { toast } from "sonner";
import { Bookmark, ExternalLink, Globe, History, Plus, Trash2, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useCommand, type Entry } from "./context";
import { Empty, IconButton, Section } from "./shared";
import { PageHeading } from "./screens";
import {
  addTab,
  closeTab,
  historyPayloadSchema,
  hostOf,
  pushHistory,
  resolveInput,
  type Tab,
} from "@/lib/browser/rules";

export function BrowserScreen() {
  const c = useCommand();
  const [tabs, setTabs] = useState<Tab[]>([]);
  const [active, setActive] = useState<string | null>(null);
  const [input, setInput] = useState("");
  const tab = tabs.find((t) => t.id === active) || null;

  const bookmarks = c.entries.filter((e: Entry) => e.kind === "bookmark");
  const historyEntry = c.entries.find((e: Entry) => e.kind === "history");
  const historyParsed = historyPayloadSchema.safeParse(historyEntry?.payload ?? { items: [] });
  const history = historyParsed.success ? historyParsed.data.items : [];

  const recordHistory = (url: string, title: string) => {
    if (!c.session) return;
    void c.persist(
      "history",
      "Browser history",
      { items: pushHistory(history, url, title, new Date().toISOString()) },
      historyEntry?.id,
    );
  };

  const go = (raw: string) => {
    const url = resolveInput(raw);
    if (!url) return;
    const r = addTab(tabs, url);
    setTabs(r.tabs);
    setActive(r.active);
    setInput("");
    recordHistory(url, hostOf(url));
  };

  const close = (id: string) => {
    const r = closeTab(tabs, id, active || "");
    setTabs(r.tabs);
    setActive(r.active);
  };

  const saveBookmark = (url: string, title: string) => {
    if (!c.session) {
      toast.error("Sign in to save bookmarks");
      return;
    }
    if (bookmarks.some((b: Entry) => (b.payload as any).url === url)) {
      toast.success("Already bookmarked");
      return;
    }
    void c.persist("bookmark", title, { url }).then(() => toast.success("Bookmark saved"));
  };

  return (
    <>
      <PageHeading
        title="Browser"
        description="Chrome's replacement — browse the web without leaving your command center."
        action={
          tab ? (
            <Button variant="outline" onClick={() => window.open(tab.url, "_blank", "noopener")}>
              <ExternalLink size={15} />
              Open in new tab
            </Button>
          ) : undefined
        }
      />
      <Section title="Address bar" kicker="SEARCH OR ENTER A URL">
        <form
          className="browser-bar"
          onSubmit={(e) => {
            e.preventDefault();
            go(input);
          }}
        >
          <Globe size={17} className="text-primary" />
          <input
            aria-label="Address bar"
            placeholder="Search the web or type an address…"
            value={input}
            onChange={(e) => setInput(e.target.value)}
          />
          <Button type="submit" size="sm">
            <Plus size={15} />
            Open tab
          </Button>
        </form>
        {tabs.length > 0 && (
          <div className="sheet-tabs browser-tabs">
            {tabs.map((t) => (
              <span key={t.id} className={`sheet-tab ${t.id === active ? "active" : ""}`}>
                <button type="button" onClick={() => setActive(t.id)}>
                  {t.title}
                </button>
                <IconButton label={`Close ${t.title}`} onClick={() => close(t.id)}>
                  <X size={13} />
                </IconButton>
              </span>
            ))}
          </div>
        )}
      </Section>
      {tab ? (
        <Section
          title={tab.title}
          kicker="CURRENT TAB"
          action={
            <Button size="sm" variant="outline" onClick={() => saveBookmark(tab.url, tab.title)}>
              <Bookmark size={14} />
              Bookmark
            </Button>
          }
        >
          <p className="muted browser-note">
            Some sites (Google, banks, social media) refuse to load inside another app. If the page
            stays blank, use <b>Open in new tab</b> — this is a web security rule, not a fault.
          </p>
          <iframe
            key={tab.id}
            className="browser-frame"
            src={tab.url}
            title={tab.title}
            sandbox="allow-scripts allow-same-origin allow-forms allow-popups"
          />
        </Section>
      ) : (
        <Section title="No page open" kicker="BROWSER">
          <Empty text="Search or enter an address above to open your first tab" icon={Globe} />
        </Section>
      )}
      <Section title="Bookmarks" kicker="SAVED PAGES">
        {bookmarks.length ? (
          bookmarks.map((b: Entry) => (
            <div className="event-row" key={b.id}>
              <Bookmark className="text-primary" size={16} />
              <button
                type="button"
                className="browser-link"
                onClick={() => go((b.payload as any).url)}
              >
                {b.title}
              </button>
              <span className="muted">{hostOf((b.payload as any).url || "")}</span>
              <IconButton label={`Delete bookmark ${b.title}`} onClick={() => void c.remove(b.id)}>
                <Trash2 size={14} />
              </IconButton>
            </div>
          ))
        ) : (
          <Empty
            text={
              c.session
                ? "No bookmarks yet — open a page and press Bookmark"
                : "Sign in to save bookmarks"
            }
            icon={Bookmark}
          />
        )}
      </Section>
      <Section
        title="History"
        kicker="RECENTLY VISITED"
        action={
          history.length ? (
            <Button
              size="sm"
              variant="ghost"
              onClick={() =>
                historyEntry &&
                void c.persist("history", "Browser history", { items: [] }, historyEntry.id)
              }
            >
              <History size={14} />
              Clear
            </Button>
          ) : undefined
        }
      >
        {history.length ? (
          history.slice(0, 12).map((h) => (
            <div className="event-row" key={h.url + h.at}>
              <History size={15} className="text-primary" />
              <button type="button" className="browser-link" onClick={() => go(h.url)}>
                {h.title}
              </button>
              <span className="muted">{new Date(h.at).toLocaleString()}</span>
            </div>
          ))
        ) : (
          <Empty text="Pages you open will appear here" icon={History} />
        )}
      </Section>
    </>
  );
}
