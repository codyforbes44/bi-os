import { useMemo, useRef, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { FileSpreadsheet, Upload, Download, Save, X, Table2, FolderOpen } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { useCommand } from "./context";
import { Section, Empty, IconButton } from "./shared";
import { listDrive, prepareUpload, signedUrl, recordSave } from "@/lib/drive/drive.functions";
import {
  isSpreadsheetFile,
  fileKind,
  colName,
  parseWorkbook,
  gridsToBlob,
  MAX_ROWS,
  MAX_COLS,
  type Grid,
} from "@/lib/sheets/grid";

type Item = Awaited<ReturnType<typeof listDrive>>[number];
type SheetDoc = {
  itemId: string | null;
  name: string;
  kind: "xlsx" | "csv";
  sheets: Array<{ name: string; grid: Grid }>;
  active: number;
  dirty: boolean;
  truncated: boolean;
};

export function SheetsScreen() {
  const c = useCommand();
  const qc = useQueryClient();
  const list = useServerFn(listDrive);
  const prep = useServerFn(prepareUpload);
  const sign = useServerFn(signedUrl);
  const save = useServerFn(recordSave);
  const enabled = !!c.session && !!c.data?.owner;
  const q = useQuery({
    queryKey: ["drive", c.session?.user.id],
    queryFn: () => list(),
    enabled,
    retry: false,
  });
  const files = useMemo(
    () =>
      (q.data || []).filter((i) => !i.deleted_at && i.type === "file" && isSpreadsheetFile(i.name)),
    [q.data],
  );
  const [doc, setDoc] = useState<SheetDoc | null>(null);
  const [busy, setBusy] = useState(false);
  const fileInput = useRef<HTMLInputElement>(null);

  if (!enabled)
    return (
      <div className="drive-page">
        <Heading />
        <Empty
          icon={Table2}
          text={
            c.session ? "Owner access is required for sheets" : "Sign in to open your spreadsheets"
          }
        />
        {!c.session && <Button onClick={() => c.setLoginRequested(true)}>Sign in</Button>}
      </div>
    );

  const loadBytes = async (name: string, buf: ArrayBuffer, itemId: string | null) => {
    const kind = fileKind(name);
    const sheets = parseWorkbook(buf, kind);
    if (!sheets.length) {
      toast.error("No worksheets found in this file");
      return;
    }
    const truncated = sheets.some(
      (s) => s.grid.length >= MAX_ROWS || s.grid.some((r) => r.length >= MAX_COLS),
    );
    setDoc({ itemId, name, kind, sheets, active: 0, dirty: false, truncated });
  };
  const openFromDrive = async (i: Item) => {
    setBusy(true);
    try {
      const { url } = await sign({ data: { id: i.id, download: false } });
      const res = await fetch(url);
      if (!res.ok) throw new Error(`Download failed (${res.status})`);
      await loadBytes(i.name, await res.arrayBuffer(), i.id);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Could not open file");
    }
    setBusy(false);
  };
  const findByName = (name: string) =>
    (q.data || []).find(
      (i) => !i.deleted_at && i.type === "file" && i.parent_id === null && i.name === name,
    );
  const openFromDevice = async (f: File) => {
    setBusy(true);
    try {
      const buf = await f.arrayBuffer();
      await loadBytes(f.name, buf, null);
      // Persist a copy to Drive so the file survives this device; overwrite a same-named file at the root.
      const existing = findByName(f.name);
      if (existing?.storage_path) {
        const r = await supabase.storage.from("drive").upload(existing.storage_path, f, {
          contentType: f.type || "application/octet-stream",
          upsert: true,
        });
        if (r.error) throw new Error(r.error.message);
        await save({ data: { id: existing.id, size: f.size } });
        setDoc((d) => (d ? { ...d, itemId: existing.id } : d));
      } else {
        const { id, path } = await prep({
          data: {
            name: f.name,
            parentId: null,
            size: f.size,
            mimeType: f.type || "application/octet-stream",
          },
        });
        const r = await supabase.storage
          .from("drive")
          .upload(path, f, { contentType: f.type || "application/octet-stream" });
        if (r.error) throw new Error(r.error.message);
        setDoc((d) => (d ? { ...d, itemId: id } : d));
      }
      await qc.invalidateQueries({ queryKey: ["drive"] });
      toast.success("Saved a copy to your Drive");
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Could not open file");
    }
    setBusy(false);
  };
  const editCell = (row: number, col: number, value: string) => {
    setDoc((d) => {
      if (!d) return d;
      const sheets = d.sheets.map((s, i) => {
        if (i !== d.active) return s;
        const grid = s.grid.map((r, ri) =>
          ri === row ? r.map((cell, ci) => (ci === col ? value : cell)) : r,
        );
        return { ...s, grid };
      });
      return { ...d, sheets, dirty: true };
    });
  };
  const buildBlob = () => (doc ? gridsToBlob(doc.sheets, doc.kind) : null);
  const saveToDrive = async () => {
    if (!doc) return;
    const blob = buildBlob();
    if (!blob) return;
    setBusy(true);
    try {
      let id = doc.itemId || findByName(doc.name)?.id || null;
      if (!id) {
        const p = await prep({
          data: { name: doc.name, parentId: null, size: blob.size, mimeType: blob.type },
        });
        id = p.id;
        const r = await supabase.storage
          .from("drive")
          .upload(p.path, blob, { contentType: blob.type });
        if (r.error) throw new Error(r.error.message);
      } else {
        const item = (q.data || []).find((i) => i.id === id);
        if (!item?.storage_path) throw new Error("File not found in your Drive");
        const r = await supabase.storage
          .from("drive")
          .upload(item.storage_path, blob, { contentType: blob.type, upsert: true });
        if (r.error) throw new Error(r.error.message);
        await save({ data: { id, size: blob.size } });
      }
      setDoc((d) => (d ? { ...d, itemId: id, dirty: false } : d));
      await qc.invalidateQueries({ queryKey: ["drive"] });
      toast.success("Saved to your Drive");
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Save failed");
    }
    setBusy(false);
  };
  const download = () => {
    const blob = buildBlob();
    if (!blob || !doc) return;
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = doc.name;
    a.click();
    URL.revokeObjectURL(a.href);
  };
  const close = () => {
    if (doc?.dirty && !window.confirm("You have unsaved changes. Close anyway?")) return;
    setDoc(null);
  };

  const sheet = doc?.sheets[doc.active];
  return (
    <div className="drive-page">
      <Heading />
      {!doc ? (
        <Section
          title="Open a spreadsheet"
          kicker="EXCEL & CSV"
          action={
            <Button size="sm" onClick={() => fileInput.current?.click()}>
              <Upload size={14} />
              Open from device
              <input
                ref={fileInput}
                type="file"
                hidden
                accept=".xlsx,.xls,.csv"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) void openFromDevice(f);
                  e.target.value = "";
                }}
              />
            </Button>
          }
        >
          {q.isLoading ? (
            <Empty text="Looking for spreadsheets in your Drive…" />
          ) : files.length === 0 ? (
            <Empty
              icon={FileSpreadsheet}
              text="No spreadsheets in your Drive yet — open one from this device to get started"
            />
          ) : (
            <div className="drive-list">
              {files.map((i) => (
                <div key={i.id} className="drive-row">
                  <button
                    type="button"
                    className="drive-name"
                    onClick={() => void openFromDrive(i)}
                  >
                    <FileSpreadsheet size={17} className="text-primary" />
                    <strong>{i.name}</strong>
                  </button>
                  <span className="muted">
                    {i.size_bytes < 1024
                      ? i.size_bytes + " B"
                      : i.size_bytes < 1048576
                        ? (i.size_bytes / 1024).toFixed(1) + " KB"
                        : (i.size_bytes / 1048576).toFixed(1) + " MB"}
                  </span>
                  <span className="muted">{fileKind(i.name).toUpperCase()}</span>
                  <div className="drive-actions">
                    <IconButton label="Open" onClick={() => void openFromDrive(i)}>
                      <FolderOpen size={15} />
                    </IconButton>
                  </div>
                </div>
              ))}
            </div>
          )}
        </Section>
      ) : (
        <Section
          title={doc.name}
          kicker={doc.dirty ? "UNSAVED CHANGES" : doc.kind.toUpperCase()}
          action={
            <div className="flex gap-2">
              <Button size="sm" onClick={() => void saveToDrive()} disabled={busy || !doc.dirty}>
                <Save size={14} />
                Save to Drive
              </Button>
              <Button size="sm" variant="outline" onClick={download}>
                <Download size={14} />
                Download
              </Button>
              <Button size="sm" variant="ghost" onClick={close}>
                <X size={14} />
                Close
              </Button>
            </div>
          }
        >
          {doc.truncated && (
            <p className="muted sheets-note">
              This file is very large — showing the first {MAX_ROWS.toLocaleString()} rows and{" "}
              {MAX_COLS} columns.
            </p>
          )}
          {doc.sheets.length > 1 && (
            <div className="sheet-tabs">
              {doc.sheets.map((s, i) => (
                <button
                  type="button"
                  key={i}
                  className={i === doc.active ? "active" : ""}
                  onClick={() => setDoc((d) => (d ? { ...d, active: i } : d))}
                >
                  {s.name}
                </button>
              ))}
            </div>
          )}
          <div className="sheets-grid-wrap">
            <table className="sheets-grid">
              <thead>
                <tr>
                  <th className="sheets-corner" />
                  {Array.from({ length: sheet?.grid[0]?.length || 0 }, (_, ci) => (
                    <th key={ci}>{colName(ci)}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {sheet?.grid.map((row, ri) => (
                  <tr key={ri}>
                    <th>{ri + 1}</th>
                    {row.map((cell, ci) => (
                      <td key={ci}>
                        <input
                          aria-label={`${colName(ci)}${ri + 1}`}
                          value={cell}
                          onChange={(e) => editCell(ri, ci, e.target.value)}
                        />
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Section>
      )}
    </div>
  );
}
function Heading() {
  return (
    <div className="page-heading">
      <div>
        <span className="eyebrow">OS SHEETS</span>
        <h1>
          Sheets<span className="heading-dot">.</span>
        </h1>
        <p>Open, edit and save Excel and CSV files from your Drive or this device.</p>
      </div>
    </div>
  );
}
