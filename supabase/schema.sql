-- อัศวินตีมอน: cloud save table. Run once in Supabase → SQL Editor.
-- One row per player; each player can only read and write their own row.
create table if not exists public.saves (
  user_id    uuid primary key default auth.uid() references auth.users(id) on delete cascade,
  data       jsonb  not null,          -- the game state (same JSON as the local save)
  stamp      bigint not null,          -- data.last; used to detect writes from another device
  updated_at timestamptz not null default now()
);

alter table public.saves enable row level security;

drop policy if exists "read own save"   on public.saves;
drop policy if exists "insert own save" on public.saves;
drop policy if exists "update own save" on public.saves;
create policy "read own save"   on public.saves for select to authenticated using (auth.uid() = user_id);
create policy "insert own save" on public.saves for insert to authenticated with check (auth.uid() = user_id);
create policy "update own save" on public.saves for update to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);

grant select, insert, update on public.saves to authenticated;
revoke all on public.saves from anon;
