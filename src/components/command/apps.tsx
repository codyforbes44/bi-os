import { useState } from "react";
import { toast } from "sonner";
import { Blocks, Download, Pencil, Save, Trash2 } from "lucide-react";
import { useImportApps } from "./replacement";
import { Button } from "@/components/ui/button";
import { useCommand, type Entry } from "./context";
import { Empty, IconButton, Section } from "./shared";
import { PageHeading } from "./screens";

export function AppsScreen() {
  const c = useCommand();
  const apps = c.entries.filter((e: Entry) => e.kind === "app");
  const [name, setName] = useState("");
  const [purpose, setPurpose] = useState("");
  const [required, setRequired] = useState(true);
  const [notes, setNotes] = useState("");
  const [editing, setEditing] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const startEdit = (e: Entry) => {
    setEditing(e.id);
    setName(e.title);
    setPurpose(e.payload["purpose"] || "");
    setRequired(e.payload["required"] !== false);
    setNotes(e.payload["notes"] || "");
  };
  const reset = () => {
    setEditing(null);
    setName("");
    setPurpose("");
    setNotes("");
    setRequired(true);
  };
  const imp = useImportApps();
  const submit = async (ev: React.FormEvent) => {
    ev.preventDefault();
    if (!name.trim()) {
      toast.error("Give the app a name");
      return;
    }
    setBusy(true);
    const prev = editing
      ? apps.find((a: Entry) => a.id === editing)?.payload || {}
      : { source: "manual" };
    const ok = await c.persist(
      "app",
      name.trim(),
      { ...prev, purpose: purpose.trim(), required, notes: notes.trim() },
      editing ?? undefined,
    );
    setBusy(false);
    if (ok) {
      toast.success(editing ? "Entry updated" : "Saved to your inventory");
      reset();
    }
  };
  return (
    <>
      <PageHeading
        title="Apps & Workflows"
        description="What your PC must keep doing — the list that plans the move off Windows."
        action={
          <Button size="sm" disabled={imp.busy || !c.session} onClick={imp.run}>
            <Download size={15} />
            {imp.busy ? "Importing…" : "Import from my PC"}
          </Button>
        }
      />
      <Section
        title={editing ? "Edit entry" : "Add an app or workflow"}
        kicker="YOUR ESSENTIAL LIST"
      >
        <form className="settings-form" onSubmit={submit}>
          <label>
            Name
            <input
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              maxLength={120}
            />
          </label>
          <label>
            What you use it for
            <input value={purpose} onChange={(e) => setPurpose(e.target.value)} maxLength={400} />
          </label>
          <label>
            Importance
            <select
              aria-label="Importance"
              value={required ? "required" : "optional"}
              onChange={(e) => setRequired(e.target.value === "required")}
            >
              <option value="required">Required — daily use</option>
              <option value="optional">Optional</option>
            </select>
          </label>
          <label>
            Notes
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              maxLength={1000}
            />
          </label>
          <div className="flex gap-2">
            <Button type="submit" disabled={busy}>
              <Save size={15} />
              {busy ? "Saving…" : editing ? "Save changes" : "Add to list"}
            </Button>
            {editing && (
              <Button type="button" variant="ghost" onClick={reset}>
                Cancel
              </Button>
            )}
          </div>
        </form>
      </Section>
      <Section
        title="Your list"
        kicker={apps.length ? apps.length + " ENTRIES" : "CANDIDATE REPLACEMENTS"}
      >
        {apps.length ? (
          apps.map((e: Entry) => (
            <div className="event-row" key={e.id}>
              <Blocks className="text-primary" />
              <div>
                <strong>{e.title}</strong>
                <span>{e.payload["purpose"] || "Purpose not described"}</span>
                {e.payload["notes"] && <p>{e.payload["notes"]}</p>}
              </div>
              <span className={`tag ${e.payload["required"] !== false ? "mint" : "neutral"}`}>
                {e.payload["required"] !== false ? "Required" : "Optional"}
              </span>
              <IconButton label={"Edit " + e.title} onClick={() => startEdit(e)}>
                <Pencil size={15} />
              </IconButton>
              <IconButton label={"Remove " + e.title} onClick={() => c.remove(e.id)}>
                <Trash2 size={15} />
              </IconButton>
            </div>
          ))
        ) : (
          <Empty
            text={
              c.session
                ? "No apps listed yet — add the first one above"
                : "Sign in to save your list"
            }
            icon={Blocks}
          />
        )}
      </Section>
    </>
  );
}
