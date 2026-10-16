ALTER TABLE public.pc_connections ADD COLUMN history jsonb NOT NULL DEFAULT '[]'::jsonb;
CREATE TABLE public.pc_messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  author text NOT NULL CHECK (author IN ('owner','pc')),
  kind text NOT NULL DEFAULT 'message' CHECK (kind IN ('message','alert')),
  body text NOT NULL CHECK (char_length(body) BETWEEN 1 AND 1000),
  delivered boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX pc_messages_user_created ON public.pc_messages (user_id, created_at DESC);
GRANT SELECT, INSERT, DELETE ON public.pc_messages TO authenticated;
GRANT ALL ON public.pc_messages TO service_role;
ALTER TABLE public.pc_messages ENABLE ROW LEVEL SECURITY;
CREATE POLICY pc_messages_owner_select ON public.pc_messages FOR SELECT TO authenticated
  USING (user_id = auth.uid() AND public.has_role(auth.uid(), 'owner'));
CREATE POLICY pc_messages_owner_insert ON public.pc_messages FOR INSERT TO authenticated
  WITH CHECK (user_id = auth.uid() AND public.has_role(auth.uid(), 'owner') AND author = 'owner' AND kind = 'message' AND delivered = false);
CREATE POLICY pc_messages_owner_delete ON public.pc_messages FOR DELETE TO authenticated
  USING (user_id = auth.uid() AND public.has_role(auth.uid(), 'owner'));