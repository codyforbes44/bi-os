CREATE TABLE public.pc_requests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  tool text NOT NULL CHECK (char_length(tool) <= 40),
  args jsonb NOT NULL DEFAULT '{}'::jsonb,
  summary text NOT NULL DEFAULT '' CHECK (char_length(summary) <= 200),
  needs_approval boolean NOT NULL DEFAULT false,
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','awaiting_approval','approved','denied','running','done','error','expired')),
  result jsonb,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX pc_requests_user_status ON public.pc_requests (user_id, status, created_at DESC);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.pc_requests TO authenticated;
GRANT ALL ON public.pc_requests TO service_role;
ALTER TABLE public.pc_requests ENABLE ROW LEVEL SECURITY;
CREATE POLICY pc_requests_owner_select ON public.pc_requests FOR SELECT TO authenticated
  USING (user_id = auth.uid() AND public.has_role(auth.uid(), 'owner'));
CREATE POLICY pc_requests_owner_insert ON public.pc_requests FOR INSERT TO authenticated
  WITH CHECK (user_id = auth.uid() AND public.has_role(auth.uid(), 'owner') AND status IN ('pending','awaiting_approval'));
CREATE POLICY pc_requests_owner_update ON public.pc_requests FOR UPDATE TO authenticated
  USING (user_id = auth.uid() AND public.has_role(auth.uid(), 'owner'))
  WITH CHECK (user_id = auth.uid() AND status IN ('approved','denied','expired','pending','awaiting_approval'));
CREATE POLICY pc_requests_owner_delete ON public.pc_requests FOR DELETE TO authenticated
  USING (user_id = auth.uid() AND public.has_role(auth.uid(), 'owner'));