import { useState } from "react";
import { timeZones } from "@/lib/time/format";
import { useServerFn } from "@tanstack/react-start";
import { MapPin, Search, Save, Plus, Trash2, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useCommand } from "./context";
import { Section, IconButton } from "./shared";
import { searchLocations } from "@/lib/command/services.functions";
import { settingsSchema, type WorkspaceSettings } from "@/lib/command/settings";
import { toast } from "sonner";

export function SettingsSources() {
  const c = useCommand();
  if (c.session && c.loading && !c.data)
    return (
      <Section title="Workspace sources">
        <p className="muted">Loading your saved settings…</p>
      </Section>
    );
  return <SourcesForm key={c.session?.user.id || "signed-out"} />;
}
function SourcesForm() {
  const c = useCommand();
  const [draft, setDraft] = useState<WorkspaceSettings>(c.settings);
  const [query, setQuery] = useState("");
  const [locations, setLocations] = useState<WorkspaceSettings["location"][]>([]);
  const [searching, setSearching] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);
  const search = useServerFn(searchLocations);
  const change = <K extends keyof WorkspaceSettings>(key: K, value: WorkspaceSettings[K]) => {
    setDraft((d) => ({ ...d, [key]: value }));
    setSaved(false);
    setError("");
  };
  const find = async () => {
    setSearching(true);
    setError("");
    try {
      const found = await search({ data: { query } });
      setLocations(found);
      if (!found.length) setError("No locations found. Try a nearby city.");
    } catch {
      setError("Location search is unavailable. Please try again.");
    } finally {
      setSearching(false);
    }
  };
  return (
    <form
      className="settings-sources"
      onSubmit={async (e) => {
        e.preventDefault();
        if (!c.session) {
          c.setLoginRequested(true);
          return;
        }
        const result = settingsSchema.safeParse({
          ...draft,
          density: c.settings.density,
          textSize: c.settings.textSize,
          notifications: c.settings.notifications,
        });
        if (!result.success) {
          setError(result.error.issues[0]?.message || "Check your settings");
          return;
        }
        setSaving(true);
        setError("");
        try {
          const entry = await c.persist("settings", "Workspace settings", result.data);
          if (entry) {
            setSaved(true);
            toast.success("Workspace sources saved");
          } else setError("Settings were not saved. Please try again.");
        } finally {
          setSaving(false);
        }
      }}
    >
      <Section title="Location & time" kicker="WEATHER AND CLOCK">
        <div className="event-row">
          <MapPin className="text-primary" />
          <div>
            <strong>{draft.location.name}</strong>
            <span>{draft.location.timeZone}</span>
          </div>
        </div>
        <label htmlFor="location-search">Find a city</label>
        <div className="flex gap-2">
          <input
            id="location-search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="City or ZIP code"
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                if (query.trim().length >= 2) void find();
              }
            }}
          />
          <Button
            type="button"
            variant="outline"
            disabled={searching || query.trim().length < 2}
            onClick={find}
          >
            <Search />
            {searching ? "Searching…" : "Search"}
          </Button>
        </div>
        {locations.length > 0 && (
          <div className="grid gap-2 mt-3">
            {locations.map((location) => (
              <Button
                type="button"
                variant="outline"
                className="h-auto whitespace-normal justify-start text-left py-3"
                key={`${location.latitude},${location.longitude}`}
                onClick={() => {
                  change("location", location);
                  setLocations([]);
                  setQuery("");
                }}
              >
                <MapPin />
                {location.name}
              </Button>
            ))}
          </div>
        )}
        <div className="settings-fields">
          <label>
            Time zone
            <input
              list="tz-options"
              value={draft.location.timeZone}
              onChange={(e) => change("location", { ...draft.location, timeZone: e.target.value })}
              required
            />
            <datalist id="tz-options">
              {timeZones.map((z) => (
                <option key={z} value={z} />
              ))}
            </datalist>
          </label>
          <label>
            Clock
            <select
              value={draft.clockFormat}
              onChange={(e) =>
                change("clockFormat", e.target.value as WorkspaceSettings["clockFormat"])
              }
            >
              <option value="12h">12-hour · 3:45 PM</option>
              <option value="24h">24-hour · 15:45</option>
            </select>
          </label>
          <label>
            Temperature
            <select
              value={draft.temperatureUnit}
              onChange={(e) =>
                change("temperatureUnit", e.target.value as WorkspaceSettings["temperatureUnit"])
              }
            >
              <option value="fahrenheit">Fahrenheit · °F</option>
              <option value="celsius">Celsius · °C</option>
            </select>
          </label>
        </div>
      </Section>
      <Section title="Email sources" kicker="INBOX AND SENDING">
        <div className="settings-fields">
          <label>
            Default sending service
            <select
              value={draft.emailService}
              onChange={(e) =>
                change("emailService", e.target.value as WorkspaceSettings["emailService"])
              }
            >
              <option value="gmail">Gmail · connected account</option>
              <option value="resend">Resend</option>
            </select>
          </label>
          <label>
            Sender email
            <input
              type="email"
              value={draft.senderEmail}
              onChange={(e) => change("senderEmail", e.target.value)}
              placeholder="you@yourdomain.com"
              maxLength={254}
            />
          </label>
        </div>
        <label>
          Gmail label
          <select value={draft.gmailLabel} onChange={(e) => change("gmailLabel", e.target.value)}>
            {[
              ["INBOX", "Inbox"],
              ["IMPORTANT", "Important"],
              ["STARRED", "Starred"],
              ["SENT", "Sent"],
              ["DRAFT", "Drafts"],
            ].map(([value, name]) => (
              <option value={value} key={value}>
                {name}
              </option>
            ))}
            {!["INBOX", "IMPORTANT", "STARRED", "SENT", "DRAFT"].includes(draft.gmailLabel) && (
              <option value={draft.gmailLabel}>{draft.gmailLabel}</option>
            )}
          </select>
        </label>
        <p className="settings-note">
          Gmail uses the connected Google account; Resend requires a verified sender. These settings
          do not change your sign-in email.
        </p>
      </Section>
      <Section title="Calendar source" kicker="GOOGLE CALENDAR">
        <label>
          Calendar ID
          <input
            required
            value={draft.calendarId}
            onChange={(e) => change("calendarId", e.target.value)}
            placeholder="primary or calendar@example.com"
            maxLength={300}
          />
        </label>
        <p className="settings-note">
          Use primary or a calendar ID from Google Calendar’s “Integrate calendar” settings,
          accessible to the connected account.
        </p>
      </Section>
      <Section title="Playlist sources" kicker="YOUTUBE">
        <div className="grid gap-3">
          {draft.playlists.map((playlist, index) => (
            <div className="settings-playlist" key={index}>
              <label>
                Name
                <input
                  required
                  value={playlist.name}
                  maxLength={100}
                  onChange={(e) =>
                    change(
                      "playlists",
                      draft.playlists.map((p, i) =>
                        i === index ? { ...p, name: e.target.value } : p,
                      ),
                    )
                  }
                />
              </label>
              <label>
                Playlist link
                <input
                  required
                  type="url"
                  value={playlist.url}
                  placeholder="https://www.youtube.com/playlist?list=…"
                  onChange={(e) =>
                    change(
                      "playlists",
                      draft.playlists.map((p, i) =>
                        i === index ? { ...p, url: e.target.value } : p,
                      ),
                    )
                  }
                />
              </label>
              <IconButton
                label={`Remove playlist ${index + 1}`}
                onClick={() =>
                  change(
                    "playlists",
                    draft.playlists.filter((_, i) => i !== index),
                  )
                }
              >
                <Trash2 />
              </IconButton>
            </div>
          ))}
        </div>
        <Button
          type="button"
          variant="outline"
          className="self-start mt-4"
          disabled={draft.playlists.length >= 20}
          onClick={() => change("playlists", [...draft.playlists, { name: "", url: "" }])}
        >
          <Plus />
          Add playlist
        </Button>
        <p className="settings-note">
          Public and unlisted YouTube playlists can play here. Private playlists require separate
          authorization.
        </p>
      </Section>
      {error && (
        <p role="alert" className="text-destructive">
          {error}
        </p>
      )}
      <div className="settings-save">
        <span role="status" className="muted">
          {saved
            ? "All sources saved"
            : !c.session
              ? "Sign in to save your sources"
              : !c.data?.owner
                ? "Owner access required"
                : ""}
        </span>
        <Button
          type="button"
          variant="ghost"
          disabled={saving}
          onClick={() => {
            setDraft(c.settings);
            setSaved(false);
            setError("");
            setLocations([]);
            setQuery("");
          }}
        >
          Discard changes
        </Button>
        <Button type="submit" disabled={saving || (!!c.session && !c.data?.owner)}>
          {saved ? <Check /> : <Save />}
          {saving ? "Saving…" : !c.session ? "Sign in to save" : "Save sources"}
        </Button>
      </div>
    </form>
  );
}
