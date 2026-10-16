CREATE TABLE public.drive_items (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 user_id uuid NOT NULL,
 parent_id uuid REFERENCES public.drive_items(id) ON DELETE CASCADE,
 type text NOT NULL CHECK (type IN ('folder','file')),
 name text NOT NULL CHECK (char_length(name) BETWEEN 1 AND 255),
 mime_type text,
 size_bytes bigint NOT NULL DEFAULT 0 CHECK (size_bytes >= 0 AND size_bytes <= 52428800),
 storage_path text,
 deleted_at timestamptz,
 created_at timestamptz NOT NULL DEFAULT now(),
 updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX drive_items_live_name ON public.drive_items(user_id, coalesce(parent_id,'00000000-0000-0000-0000-000000000000'::uuid), lower(name)) WHERE deleted_at IS NULL;
CREATE INDEX drive_items_parent ON public.drive_items(user_id, parent_id);
CREATE INDEX drive_items_deleted ON public.drive_items(deleted_at);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.drive_items TO authenticated;
GRANT ALL ON public.drive_items TO service_role;
ALTER TABLE public.drive_items ENABLE ROW LEVEL SECURITY;
CREATE POLICY owner_drive ON public.drive_items FOR ALL TO authenticated
 USING (user_id = auth.uid() AND public.has_role(auth.uid(),'owner'))
 WITH CHECK (user_id = auth.uid() AND public.has_role(auth.uid(),'owner'));
CREATE OR REPLACE FUNCTION public.drive_items_guard() RETURNS trigger LANGUAGE plpgsql SET search_path TO 'public' AS $$
DECLARE cur uuid; depth int := 0;
BEGIN
 NEW.updated_at := now();
 IF NEW.parent_id IS NOT NULL THEN
  IF NOT EXISTS(SELECT 1 FROM public.drive_items WHERE id=NEW.parent_id AND user_id=NEW.user_id AND type='folder') THEN
   RAISE EXCEPTION 'Parent must be one of your folders';
  END IF;
  cur := NEW.parent_id;
  WHILE cur IS NOT NULL LOOP
   IF cur = NEW.id THEN RAISE EXCEPTION 'A folder cannot move into itself'; END IF;
   depth := depth + 1; IF depth > 1000 THEN RAISE EXCEPTION 'Folder nesting too deep'; END IF;
   SELECT parent_id INTO cur FROM public.drive_items WHERE id=cur;
  END LOOP;
 END IF;
 RETURN NEW;
END $$;
CREATE TRIGGER drive_items_guard BEFORE INSERT OR UPDATE ON public.drive_items FOR EACH ROW EXECUTE FUNCTION public.drive_items_guard();
CREATE POLICY drive_owner_select ON storage.objects FOR SELECT TO authenticated USING (bucket_id='drive' AND (storage.foldername(name))[1]=auth.uid()::text AND public.has_role(auth.uid(),'owner'));
CREATE POLICY drive_owner_insert ON storage.objects FOR INSERT TO authenticated WITH CHECK (bucket_id='drive' AND (storage.foldername(name))[1]=auth.uid()::text AND public.has_role(auth.uid(),'owner'));
CREATE POLICY drive_owner_delete ON storage.objects FOR DELETE TO authenticated USING (bucket_id='drive' AND (storage.foldername(name))[1]=auth.uid()::text AND public.has_role(auth.uid(),'owner'));