-- ============================================================================
-- IPP Journey — feedback comments backend (Supabase / Postgres)
-- ============================================================================
-- Run this ONCE in your Supabase project:  Dashboard -> SQL Editor -> New query
-- -> paste -> Run.
--
-- This matches exactly what the feedback widget in app/ipp-journey.dc.html
-- expects (see the CX_SUPABASE block + sbFetch/pushRemote/pullRemote/delRemote):
--   * table name:  comments
--   * columns:     id (text, primary key), data (jsonb), updated_at (timestamptz)
--   * access:      the public "anon" key can read + write (no login — matches the
--                  "just a name field" design). RLS is ON with permissive policies.
--
-- NOTE ON SECURITY: this is an open feedback board behind the page's soft
-- password gate. Anyone who loads the page can add / edit / delete comments.
-- That is appropriate for a prototype. If you later want to stop anonymous
-- deletes/edits, tighten the policies below (see the commented alternative).
-- ============================================================================

create table if not exists public.comments (
  id         text primary key,
  data       jsonb       not null,
  updated_at timestamptz not null default now()
);

create index if not exists comments_updated_at_idx on public.comments (updated_at);

-- Enable Row Level Security, then explicitly allow the anon role.
alter table public.comments enable row level security;

-- Clean re-run: drop old policies if they exist.
drop policy if exists "comments_anon_select" on public.comments;
drop policy if exists "comments_anon_insert" on public.comments;
drop policy if exists "comments_anon_update" on public.comments;
drop policy if exists "comments_anon_delete" on public.comments;

create policy "comments_anon_select" on public.comments
  for select to anon using (true);

create policy "comments_anon_insert" on public.comments
  for insert to anon with check (true);

create policy "comments_anon_update" on public.comments
  for update to anon using (true) with check (true);

create policy "comments_anon_delete" on public.comments
  for delete to anon using (true);

-- ---------------------------------------------------------------------------
-- OPTIONAL hardening (read + create + reply, but no anonymous delete):
-- comment out the "comments_anon_delete" policy above and the board will keep
-- working for everything except deleting threads from the browser.
-- ---------------------------------------------------------------------------
