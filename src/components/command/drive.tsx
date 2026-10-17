import type React from "react";
import { useMemo, useRef, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import {
  Folder,
  FolderPlus,
  FileText,
  Upload,
  Trash2,
  RotateCcw,
  Download,
  Pencil,
  MoveRight,
  HardDrive,
  ChevronRight,
  X,
  Search,
  Link2,
  FolderUp,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { useCommand } from "./context";
import { Section, Empty, IconButton } from "./shared";
import {
  listDrive,
  createFolder,
  prepareUpload,
  updateItem,
  deleteForever,
  signedUrl,
  shareLink,
} from "@/lib/drive/drive.functions";
import {
  formatClock,
  formatDay,
  formatTime,
  formatDateTime,
  formatZoneName,
  dayKey,
} from "@/lib/time/format";
import { SHARE_EXPIRY, type ShareExpiry, folderPaths, parentPath, baseName, isDuplicate, sha256 } from "@/lib/drive/import-rules";
import { MAX_FILE_BYTES, TRASH_DAYS, formatBytes, nameSchema } from "@/lib/drive/rules";

type Item = Awaited<ReturnType<typeof listDrive>>[number];
const TRASH = "__trash__";

export function DriveScreen() {
  const c = useCommand();
  const qc = useQueryClient();
  const list = useServerFn(listDrive);
  const mkdir = useServerFn(createFolder);
  const prep = useServerFn(prepareUpload);
  const update = useServerFn(updateItem);
  const purge = useServerFn(deleteForever);
  const sign = useServerFn(signedUrl);
  const enabled = !!c.session && !!c.data?.owner;
  const q = useQuery({
    queryKey: ["drive", c.session?.user.id],
    queryFn: () => list(),
    enabled,
    retry: false,
    // Files uploaded from another screen (PC browser, phone) show up on the TV without reloading.
    refetchInterval: 15_000,
    refetchOnWindowFocus: true,
  });
  const items = q.data || [];
  const [folder, setFolder] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState<"name" | "date" | "size">("name");
  const [uploads, setUploads] = useState<Record<string, number>>({});
  const [drag, setDrag] = useState(false);
  const [preview, setPreview] = useState<{ item: Item; url: string } | null>(null);
  const [moving, setMoving] = useState<Item | null>(null);
  const fileInput = useRef<HTMLInputElement>(null);
  const dirInput = useRef<HTMLInputElement>(null);
  const shareLinkFn = useServerFn(shareLink);
  const refresh = () => qc.invalidateQueries({ queryKey: ["drive"] });
  const run = async (fn: () => Promise<unknown>, ok?: string) => {
    try {
      await fn();
      await refresh();
      if (ok) toast.success(ok);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Something went wrong");
    }
  };

  const live = items.filter((i) => !i.deleted_at);
  const byId = useMemo(() => Object.fromEntries(items.map((i) => [i.id, i])), [items]);
  const trail = useMemo(() => {
    const t: Item[] = [];
    let cur = folder && folder !== TRASH ? byId[folder] : undefined;
    while (cur) {
      t.unshift(cur);
      cur = cur.parent_id ? byId[cur.parent_id] : undefined;
    }
    return t;
  }, [folder, byId]);
  const shown = (
    folder === TRASH
      ? items.filter((i) => i.deleted_at && !(i.parent_id && byId[i.parent_id]?.deleted_at))
      : search
        ? live.filter((i) => i.name.toLowerCase().includes(search.toLowerCase()))
        : live.filter((i) => i.parent_id === folder)
  ).sort((a, b) =>
    a.type !== b.type
      ? a.type === "folder"
        ? -1
        : 1
      : sort === "name"
        ? a.name.localeCompare(b.name)
        : sort === "size"
          ? b.size_bytes - a.size_bytes
          : Date.parse(b.updated_at) - Date.parse(a.updated_at),
  );
  const used = live.reduce((s, i) => s + (i.type === "file" ? i.size_bytes : 0), 0);

  if (!enabled)
    return (
      <div className="drive-page">
        <Heading />
        <Empty
          icon={HardDrive}
          text={
            c.session ? "Owner access is required for your drive" : "Sign in to open your drive"
          }
        />
        {!c.session && <Button onClick={() => c.setLoginRequested(true)}>Sign in</Button>}
      </div>
    );

  type Pick = { file: File; rel: string };
  const toPicks = (files: FileList | File[]): Pick[] =>
    Array.from(files).map((f) => ({ file: f, rel: (f as any).webkitRelativePath || f.name }));
  const upload = async (input: FileList | File[] | Pick[]) => {
    const picks: Pick[] = Array.isArray(input) && input[0] && "rel" in (input[0] as any) ? (input as Pick[]) : toPicks(input as File[]);
    const root = folder === TRASH ? null : folder;
    const ids: Record<string, string | null> = { "": root };
    const known = [...live];
    let added = 0, skipped = 0, bytes = 0;
    for (const path of folderPaths(picks.map((p) => p.rel))) {
      const parent = ids[parentPath(path)] ?? null;
      const name = baseName(path);
      const existing = known.find((i) => i.type === "folder" && i.parent_id === parent && i.name === name);
      if (existing) { ids[path] = existing.id; continue; }
      try {
        const f = await mkdir({ data: { name, parentId: parent } });
        ids[path] = f.id; known.push(f as Item);
      } catch (e) {
        toast.error(`${path}: ${e instanceof Error ? e.message : "Folder failed"}`);
        ids[path] = parent;
      }
    }
    const one = async ({ file: f, rel }: Pick) => {
      const parent = ids[parentPath(rel)] ?? root;
      if (f.size > MAX_FILE_BYTES) { skipped++; toast.error(`${f.name} is larger than 50 MB`); return; }
      const name = nameSchema.safeParse(f.name);
      if (!name.success) { skipped++; toast.error(`${f.name}: ${name.error.issues[0]?.message}`); return; }
      const key = rel + Date.now();
      setUploads((u) => ({ ...u, [key]: 5 }));
      try {
        const hash = await sha256(f);
        if (isDuplicate(name.data, hash, known.filter((i) => i.parent_id === parent))) { skipped++; return; }
        const { id, path } = await prep({
          data: { name: name.data, parentId: parent, size: f.size, mimeType: f.type, contentHash: hash },
        });
        setUploads((u) => ({ ...u, [key]: 40 }));
        const r = await supabase.storage
          .from("drive")
          .upload(path, f, { contentType: f.type || "application/octet-stream" });
        if (r.error) {
          await purge({ data: { id } }).catch(() => {});
          throw new Error(r.error.message);
        }
        added++; bytes += f.size;
      } catch (e) {
        skipped++;
        toast.error(`${f.name}: ${e instanceof Error ? e.message : "Upload failed"}`);
      } finally {
        setUploads((u) => { const n = { ...u }; delete n[key]; return n; });
      }
    };
    const queue = [...picks];
    await Promise.all([0, 1, 2].map(async () => { while (queue.length) await one(queue.shift()!); }));
    await refresh();
    if (picks.length > 1) toast.success(`Uploaded ${added} files (${formatBytes(bytes)}) · ${skipped} skipped`);
  };
  const readDrop = async (dt: DataTransfer): Promise<Pick[]> => {
    const entries = Array.from(dt.items).map((i) => (i as any).webkitGetAsEntry?.()).filter(Boolean);
    if (!entries.length) return toPicks(dt.files);
    const out: Pick[] = [];
    const walk = async (e: any, prefix: string): Promise<void> => {
      if (e.isFile) { const f: File = await new Promise((res, rej) => e.file(res, rej)); out.push({ file: f, rel: prefix + f.name }); return; }
      const reader = e.createReader();
      for (;;) {
        const batch: any[] = await new Promise((res, rej) => reader.readEntries(res, rej));
        if (!batch.length) break;
        for (const c of batch) await walk(c, `${prefix}${e.name}/`);
      }
    };
    for (const e of entries) await walk(e, "");
    return out;
  };
  const share = async (i: Item) => {
    const choice = window.prompt("Share link lasts: 1h, 1d or 7d", "1d");
    if (!choice) return;
    if (!(choice in SHARE_EXPIRY)) { toast.error("Choose 1h, 1d or 7d"); return; }
    try {
      const { url } = await shareLinkFn({ data: { id: i.id, expiry: choice as ShareExpiry } });
      await navigator.clipboard?.writeText(url).catch(() => {});
      window.prompt("Link copied. It stops working after " + choice + ":", url);
    } catch (e) { toast.error(e instanceof Error ? e.message : "Could not create link"); }
  };
  const open = async (i: Item) => {
    if (i.type === "folder") {
      setSearch("");
      setFolder(i.id);
      return;
    }
    try {
      const { url } = await sign({ data: { id: i.id, download: false } });
      setPreview({ item: i, url });
    } catch (e) {
      toast.error(String(e));
    }
  };
  const download = async (i: Item) => {
    try {
      const { url } = await sign({ data: { id: i.id, download: true } });
      window.location.assign(url);
    } catch (e) {
      toast.error(String(e));
    }
  };
  const rename = (i: Item) => {
    const n = window.prompt("Rename", i.name);
    if (n && n !== i.name) void run(() => update({ data: { id: i.id, name: n } }), "Renamed");
  };
  const newFolder = () => {
    const n = window.prompt("Folder name");
    if (n)
      void run(
        () => mkdir({ data: { name: n, parentId: folder === TRASH ? null : folder } }),
        "Folder created",
      );
  };
  const tree = (parent: string | null, depth = 0): React.ReactElement[] =>
    live
      .filter((i) => i.type === "folder" && i.parent_id === parent)
      .sort((a, b) => a.name.localeCompare(b.name))
      .flatMap((f) => [
        <button
          type="button"
          key={f.id}
          className={`drive-tree-item ${folder === f.id ? "active" : ""}`}
          style={{ paddingLeft: 10 + depth * 14 }}
          onClick={() => {
            setSearch("");
            setFolder(f.id);
          }}
        >
          <Folder size={14} />
          <span>{f.name}</span>
        </button>,
        ...tree(f.id, depth + 1),
      ]);

  return (
    <div
      className="drive-page"
      onDragOver={(e) => {
        e.preventDefault();
        if (folder !== TRASH) setDrag(true);
      }}
      onDragLeave={() => setDrag(false)}
      onDrop={(e) => {
        e.preventDefault();
        setDrag(false);
        if (folder !== TRASH && e.dataTransfer.items.length) void readDrop(e.dataTransfer).then((p) => upload(p));
      }}
    >
      <Heading />
      <div className="drive-layout">
        <aside className="drive-tree">
          <button
            type="button"
            className={`drive-tree-item ${folder === null && !search ? "active" : ""}`}
            onClick={() => {
              setSearch("");
              setFolder(null);
            }}
          >
            <HardDrive size={14} />
            <span>My Drive</span>
          </button>
          {tree(null)}
          <button
            type="button"
            className={`drive-tree-item ${folder === TRASH ? "active" : ""}`}
            onClick={() => setFolder(TRASH)}
          >
            <Trash2 size={14} />
            <span>Trash</span>
          </button>
          <div className="drive-usage">
            <span className="eyebrow">STORAGE USED</span>
            <strong>{formatBytes(used)}</strong>
            <span className="muted">
              {live.filter((i) => i.type === "file").length} files ·{" "}
              {live.filter((i) => i.type === "folder").length} folders
            </span>
          </div>
        </aside>
        <Section
          title={
            folder === TRASH
              ? "Trash"
              : search
                ? "Search results"
                : trail.at(-1)?.name || "My Drive"
          }
          kicker={folder === TRASH ? `ITEMS ARE REMOVED AFTER ${TRASH_DAYS} DAYS` : "FILES"}
          action={
            folder !== TRASH && (
              <div className="flex gap-2">
                <Button size="sm" variant="outline" onClick={newFolder}>
                  <FolderPlus size={14} />
                  New folder
                </Button>
                <Button size="sm" onClick={() => fileInput.current?.click()}>
                  <Upload size={14} />
                  Upload
                </Button>
                <Button size="sm" variant="outline" onClick={() => dirInput.current?.click()}>
                  <FolderUp size={14} />
                  Upload folder
                </Button>
                <input
                  ref={dirInput}
                  type="file"
                  hidden
                  {...({ webkitdirectory: "", directory: "" } as any)}
                  onChange={(e) => {
                    if (e.target.files) void upload(e.target.files);
                    e.target.value = "";
                  }}
                />
                <input
                  ref={fileInput}
                  type="file"
                  multiple
                  hidden
                  onChange={(e) => {
                    if (e.target.files) void upload(e.target.files);
                    e.target.value = "";
                  }}
                />
              </div>
            )
          }
        >
          <div className="drive-toolbar">
            <div className="drive-crumbs">
              <button type="button" onClick={() => setFolder(null)}>
                My Drive
              </button>
              {trail.map((t) => (
                <span key={t.id}>
                  <ChevronRight size={12} />
                  <button type="button" onClick={() => setFolder(t.id)}>
                    {t.name}
                  </button>
                </span>
              ))}
            </div>
            <label className="drive-search">
              <Search size={14} />
              <input
                aria-label="Search drive"
                placeholder="Search by name"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </label>
            <select aria-label="Sort" value={sort} onChange={(e) => setSort(e.target.value as any)}>
              <option value="name">Name</option>
              <option value="date">Last changed</option>
              <option value="size">Size</option>
            </select>
          </div>
          {Object.entries(uploads).map(([k, v]) => (
            <div key={k} className="drive-upload">
              <span>{k.replace(/\d+$/, "")}</span>
              <progress value={v} max={100} />
            </div>
          ))}
          {folder === null && !search && (
            <details className="drive-upload">
              <summary>Move from Proton Drive</summary>
              <ol className="muted">
                <li>On your PC, open Proton Drive, select your folders and choose Download.</li>
                <li>Unzip the download if Proton gives you a .zip.</li>
                <li>Press Upload folder here (or drag the folder in). Sub-folders are kept and identical files are skipped, so it is safe to run again.</li>
              </ol>
            </details>
          )}
          {drag && <div className="drive-drop">Drop files to upload here</div>}
          {q.isLoading ? (
            <Empty text="Opening your drive…" />
          ) : shown.length === 0 ? (
            <Empty
              icon={folder === TRASH ? Trash2 : Folder}
              text={
                folder === TRASH
                  ? "Trash is empty"
                  : search
                    ? "No matching files"
                    : "This folder is empty — drop files here or upload"
              }
            />
          ) : (
            <div className="drive-list">
              {shown.map((i) => (
                <div key={i.id} className="drive-row">
                  <button
                    type="button"
                    className="drive-name"
                    onClick={() => folder !== TRASH && void open(i)}
                  >
                    {i.type === "folder" ? (
                      <Folder size={17} className="text-primary" />
                    ) : (
                      <FileText size={17} />
                    )}
                    <strong>{i.name}</strong>
                  </button>
                  <span className="muted">
                    {i.type === "file" ? formatBytes(i.size_bytes) : "—"}
                  </span>
                  <span className="muted">
                    {formatDay(i.deleted_at || i.updated_at, c.timeZone, "medium")}
                  </span>
                  <div className="drive-actions">
                    {folder === TRASH ? (
                      <>
                        <IconButton
                          label="Restore"
                          onClick={() =>
                            void run(
                              () => update({ data: { id: i.id, trashed: false } }),
                              "Restored",
                            )
                          }
                        >
                          <RotateCcw size={15} />
                        </IconButton>
                        <IconButton
                          label="Delete forever"
                          onClick={() => {
                            if (window.confirm(`Permanently delete ${i.name}?`))
                              void run(() => purge({ data: { id: i.id } }), "Deleted forever");
                          }}
                        >
                          <X size={15} />
                        </IconButton>
                      </>
                    ) : (
                      <>
                        {i.type === "file" && (
                          <IconButton label="Download" onClick={() => void download(i)}>
                            <Download size={15} />
                          </IconButton>
                        )}
                        {i.type === "file" && (
                          <IconButton label="Share link" onClick={() => void share(i)}>
                            <Link2 size={15} />
                          </IconButton>
                        )}
                        <IconButton label="Rename" onClick={() => rename(i)}>
                          <Pencil size={15} />
                        </IconButton>
                        <IconButton label="Move" onClick={() => setMoving(i)}>
                          <MoveRight size={15} />
                        </IconButton>
                        <IconButton
                          label="Move to trash"
                          onClick={() =>
                            void run(
                              () => update({ data: { id: i.id, trashed: true } }),
                              "Moved to trash",
                            )
                          }
                        >
                          <Trash2 size={15} />
                        </IconButton>
                      </>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </Section>
      </div>
      {moving && (
        <div className="modal-backdrop" onClick={() => setMoving(null)}>
          <div className="dialog-box" onClick={(e) => e.stopPropagation()}>
            <h2>Move “{moving.name}”</h2>
            <div className="drive-move-list">
              <button
                type="button"
                className="drive-tree-item"
                onClick={() => {
                  const m = moving;
                  setMoving(null);
                  void run(() => update({ data: { id: m.id, parentId: null } }), "Moved");
                }}
              >
                <HardDrive size={14} />
                <span>My Drive</span>
              </button>
              {live
                .filter((f) => f.type === "folder" && f.id !== moving.id)
                .map((f) => (
                  <button
                    type="button"
                    key={f.id}
                    className="drive-tree-item"
                    onClick={() => {
                      const m = moving;
                      setMoving(null);
                      void run(() => update({ data: { id: m.id, parentId: f.id } }), "Moved");
                    }}
                  >
                    <Folder size={14} />
                    <span>{f.name}</span>
                  </button>
                ))}
            </div>
            <Button variant="ghost" onClick={() => setMoving(null)}>
              Cancel
            </Button>
          </div>
        </div>
      )}
      {preview && (
        <div className="modal-backdrop" onClick={() => setPreview(null)}>
          <div className="dialog-box drive-preview" onClick={(e) => e.stopPropagation()}>
            <h2>{preview.item.name}</h2>
            <Viewer item={preview.item} url={preview.url} />
            <div className="flex gap-2 mt-4">
              <Button onClick={() => void download(preview.item)}>
                <Download size={14} />
                Download
              </Button>
              <Button variant="ghost" onClick={() => setPreview(null)}>
                Close
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
function Heading() {
  return (
    <div className="page-heading">
      <div>
        <span className="eyebrow">OS DRIVE</span>
        <h1>
          Drive<span className="heading-dot">.</span>
        </h1>
        <p>Your private folders and files, stored in the cloud and independent of Windows.</p>
      </div>
    </div>
  );
}
function Viewer({ item, url }: { item: Item; url: string }) {
  const t = item.mime_type || "";
  if (t.startsWith("image/")) return <img src={url} alt={item.name} className="drive-media" />;
  if (t.startsWith("video/")) return <video src={url} controls className="drive-media" />;
  if (t.startsWith("audio/")) return <audio src={url} controls className="w-full" />;
  if (t === "application/pdf" || t.startsWith("text/") || t === "application/json")
    return <iframe src={url} title={item.name} className="drive-frame" />;
  return <p className="muted">No preview for this file type. Download it to open it.</p>;
}
