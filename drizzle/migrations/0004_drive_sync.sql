ALTER TABLE public.drive_items ADD COLUMN version integer NOT NULL DEFAULT 1, ADD COLUMN content_hash text;

CREATE TABLE public.drive_changes (
 id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
 user_id uuid NOT NULL,
 item_id uuid NOT NULL,
 op text NOT NULL,
 version integer NOT NULL,
 created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.drive_changes TO authenticated;
GRANT ALL ON public.drive_changes TO service_role;
ALTER TABLE public.drive_changes ENABLE ROW LEVEL SECURITY;
CREATE POLICY owner_changes_read ON public.drive_changes FOR SELECT TO authenticated USING (user_id = auth.uid() AND public.has_role(auth.uid(),'owner'));
CREATE INDEX drive_changes_user_id_idx ON public.drive_changes(user_id, id);

CREATE TABLE public.drive_devices (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 user_id uuid NOT NULL,
 name text NOT NULL,
 last_cursor bigint NOT NULL DEFAULT 0,
 created_at timestamptz NOT NULL DEFAULT now(),
 last_seen_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.drive_devices TO authenticated;
GRANT ALL ON public.drive_devices TO service_role;
ALTER TABLE public.drive_devices ENABLE ROW LEVEL SECURITY;
CREATE POLICY owner_devices ON public.drive_devices FOR ALL TO authenticated USING (user_id = auth.uid() AND public.has_role(auth.uid(),'owner')) WITH CHECK (user_id = auth.uid() AND public.has_role(auth.uid(),'owner'));

CREATE OR REPLACE FUNCTION public.drive_items_version() RETURNS trigger LANGUAGE plpgsql SET search_path TO 'public' AS $$
BEGIN
 IF TG_OP='UPDATE' THEN NEW.version := OLD.version + 1; END IF;
 RETURN NEW;
END $$;
CREATE TRIGGER drive_items_version BEFORE UPDATE ON public.drive_items FOR EACH ROW EXECUTE FUNCTION public.drive_items_version();

CREATE OR REPLACE FUNCTION public.drive_items_log() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE o text;
BEGIN
 IF TG_OP='DELETE' THEN
  INSERT INTO public.drive_changes(user_id,item_id,op,version) VALUES(OLD.user_id,OLD.id,'purge',OLD.version+1);
  RETURN OLD;
 END IF;
 IF TG_OP='INSERT' THEN o:='create';
 ELSIF OLD.deleted_at IS NULL AND NEW.deleted_at IS NOT NULL THEN o:='trash';
 ELSIF OLD.deleted_at IS NOT NULL AND NEW.deleted_at IS NULL THEN o:='restore';
 ELSIF OLD.parent_id IS DISTINCT FROM NEW.parent_id THEN o:='move';
 ELSIF OLD.name IS DISTINCT FROM NEW.name THEN o:='rename';
 ELSE o:='update'; END IF;
 INSERT INTO public.drive_changes(user_id,item_id,op,version) VALUES(NEW.user_id,NEW.id,o,NEW.version);
 RETURN NEW;
END $$;
CREATE TRIGGER drive_items_log AFTER INSERT OR UPDATE OR DELETE ON public.drive_items FOR EACH ROW EXECUTE FUNCTION public.drive_items_log();