import { useRef } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import { ImageUp } from "lucide-react";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { listDrive, prepareUpload, signedUrl } from "@/lib/drive/drive.functions";
import { MAX_FILE_BYTES } from "@/lib/drive/rules";
import { useCommand } from "./context";

/** Short-lived link to the chosen Drive image, refreshed before it expires. */
export function useWallpaperUrl(id: string | null) {
  const c = useCommand();
  const sign = useServerFn(signedUrl);
  const q = useQuery({
    queryKey: ["wallpaper", id],
    queryFn: async () => (await sign({ data: { id: id!, download: false } })).url,
    enabled: !!id && !!c.data?.owner,
    staleTime: 240_000,
    refetchInterval: 240_000,
    retry: false,
  });
  return q.data ?? null;
}

/** Choose a Drive picture (or upload a new one) as the TV desktop background. */
export function WallpaperPicker({ value, onChange }: { value: string | null; onChange: (id: string | null) => void }) {
  const c = useCommand();
  const qc = useQueryClient();
  const list = useServerFn(listDrive);
  const prep = useServerFn(prepareUpload);
  const input = useRef<HTMLInputElement>(null);
  const owner = !!c.data?.owner;
  const q = useQuery({ queryKey: ["drive", c.session?.user.id], queryFn: () => list(), enabled: owner, retry: false });
  if (!owner) return <p className="muted">Sign in to choose a background picture.</p>;
  const images = (q.data ?? []).filter((i) => i.type === "file" && !i.deleted_at && i.mime_type?.startsWith("image/"));
  const pictures = (q.data ?? []).find((i) => i.type === "folder" && i.parent_id === null && i.name === "Pictures" && !i.deleted_at);
  const upload = async (f: File) => {
    if (!f.type.startsWith("image/")) { toast.error("Choose a picture file"); return; }
    if (f.size > MAX_FILE_BYTES) { toast.error("Pictures must be 50 MB or smaller"); return; }
    try {
      const { id, path } = await prep({ data: { name: `wallpaper-${Date.now()}-${f.name}`.slice(0, 255), parentId: pictures?.id ?? null, size: f.size, mimeType: f.type } });
      const r = await supabase.storage.from("drive").upload(path, f, { contentType: f.type });
      if (r.error) throw new Error(r.error.message);
      await qc.invalidateQueries({ queryKey: ["drive"] });
      onChange(id);
      toast.success("Background set");
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Upload failed");
    }
  };
  return (
    <div className="launcher-editor-head" aria-label="Background picture">
      <strong>Background picture</strong>
      <select
        aria-label="Background picture"
        value={value ?? ""}
        onChange={(e) => onChange(e.target.value || null)}
      >
        <option value="">None (gradient)</option>
        {images.map((i) => <option key={i.id} value={i.id}>{i.name}</option>)}
      </select>
      <Button size="sm" variant="outline" onClick={() => input.current?.click()}>
        <ImageUp size={14} /> Upload picture
      </Button>
      <input ref={input} type="file" accept="image/*" hidden onChange={(e) => { const f = e.target.files?.[0]; if (f) void upload(f); e.target.value = ""; }} />
    </div>
  );
}
