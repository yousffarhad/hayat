create table public.user_data(
  user_id uuid primary key default auth.uid() references auth.users(id) on delete cascade,
  data jsonb not null default '{}' check (jsonb_typeof(data)='object' and octet_length(data::text)<=600000),
  updated_at timestamptz not null default now());
alter table public.user_data enable row level security;
revoke all on public.user_data from anon, authenticated;
grant select, insert, update on public.user_data to authenticated;
create policy ud_sel on public.user_data for select to authenticated using (user_id=(select auth.uid()));
create policy ud_ins on public.user_data for insert to authenticated with check (user_id=(select auth.uid()));
create policy ud_upd on public.user_data for update to authenticated using (user_id=(select auth.uid())) with check (user_id=(select auth.uid()));
