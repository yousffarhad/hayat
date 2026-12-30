create table public.growth_photos(id uuid primary key default gen_random_uuid(), user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  plant_key text not null check(char_length(plant_key)<=64), photo_path text not null check(photo_path like user_id::text||'/%'), note text check(char_length(note)<=300), taken_on date not null default current_date, created_at timestamptz not null default now());
create index growth_photos_user_idx on public.growth_photos(user_id,plant_key,taken_on);
create table public.animal_reminders(id uuid primary key default gen_random_uuid(), user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  animal_id uuid references public.user_animals(id) on delete cascade, kind text not null check(kind in ('vaccine','feed','birth','care')), title text not null check(char_length(title) between 1 and 120),
  due date not null default current_date, at time not null default '08:00', repeat_days int not null default 0 check(repeat_days between 0 and 400), created_at timestamptz not null default now());
create index animal_reminders_user_idx on public.animal_reminders(user_id,due);
create index animal_reminders_animal_idx on public.animal_reminders(animal_id);
alter table public.growth_photos enable row level security;
alter table public.animal_reminders enable row level security;
revoke all on public.growth_photos, public.animal_reminders from anon, authenticated;
grant select,insert,delete on public.growth_photos to authenticated;
grant select,insert,update,delete on public.animal_reminders to authenticated;
create policy gp_own on public.growth_photos for all to authenticated using (user_id=(select auth.uid())) with check (user_id=(select auth.uid()));
create policy ar_own on public.animal_reminders for all to authenticated using (user_id=(select auth.uid())) with check (user_id=(select auth.uid()) and (animal_id is null or exists(select 1 from public.user_animals a where a.id=animal_id and a.user_id=(select auth.uid()))));

create table public.community_posts(id uuid primary key default gen_random_uuid(), user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  author text not null check(char_length(author) between 1 and 40), body text not null check(char_length(body) between 3 and 1500), photo_path text check(photo_path is null or photo_path like user_id::text||'/%'),
  approved boolean not null default false, created_at timestamptz not null default now());
create table public.community_comments(id uuid primary key default gen_random_uuid(), post_id uuid not null references public.community_posts(id) on delete cascade, user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  author text not null check(char_length(author) between 1 and 40), body text not null check(char_length(body) between 1 and 600), approved boolean not null default false, created_at timestamptz not null default now());
create table public.community_reports(post_id uuid not null references public.community_posts(id) on delete cascade, user_id uuid not null default auth.uid() references auth.users(id) on delete cascade, created_at timestamptz not null default now(), primary key(post_id,user_id));
create index community_posts_idx on public.community_posts(approved,created_at desc);
create index community_posts_user_idx on public.community_posts(user_id);
create index community_posts_photo_idx on public.community_posts(photo_path);
create index community_comments_idx on public.community_comments(post_id,created_at);
create index community_comments_user_idx on public.community_comments(user_id);
create index community_reports_user_idx on public.community_reports(user_id);
alter table public.community_posts enable row level security;
alter table public.community_comments enable row level security;
alter table public.community_reports enable row level security;
revoke all on public.community_posts, public.community_comments, public.community_reports from anon, authenticated;
grant select,insert,delete on public.community_posts, public.community_comments to authenticated;
grant update(approved) on public.community_posts, public.community_comments to authenticated;
grant select,insert on public.community_reports to authenticated;
create policy cp_sel on public.community_posts for select to authenticated using (approved or user_id=(select auth.uid()) or (select private.is_admin()));
create policy cp_ins on public.community_posts for insert to authenticated with check (user_id=(select auth.uid()) and not approved);
create policy cp_upd on public.community_posts for update to authenticated using ((select private.is_admin())) with check ((select private.is_admin()));
create policy cp_del on public.community_posts for delete to authenticated using (user_id=(select auth.uid()) or (select private.is_admin()));
create policy cc_sel on public.community_comments for select to authenticated using (approved or user_id=(select auth.uid()) or (select private.is_admin()));
create policy cc_ins on public.community_comments for insert to authenticated with check (user_id=(select auth.uid()) and not approved and exists(select 1 from public.community_posts p where p.id=post_id and p.approved));
create policy cc_upd on public.community_comments for update to authenticated using ((select private.is_admin())) with check ((select private.is_admin()));
create policy cc_del on public.community_comments for delete to authenticated using (user_id=(select auth.uid()) or (select private.is_admin()));
create policy cr_sel on public.community_reports for select to authenticated using (user_id=(select auth.uid()) or (select private.is_admin()));
create policy cr_ins on public.community_reports for insert to authenticated with check (user_id=(select auth.uid()));
create function private.community_limit() returns trigger language plpgsql security definer set search_path='' as $$
declare n int; begin
  if tg_table_name='community_posts' then select count(*) into n from public.community_posts where user_id=new.user_id and created_at>now()-interval '1 day'; if n>=10 then raise exception 'daily_limit'; end if;
  else select count(*) into n from public.community_comments where user_id=new.user_id and created_at>now()-interval '1 day'; if n>=50 then raise exception 'daily_limit'; end if; end if;
  new.created_at:=now(); return new; end $$;
revoke all on function private.community_limit() from public;
create trigger cp_limit before insert on public.community_posts for each row execute function private.community_limit();
create trigger cc_limit before insert on public.community_comments for each row execute function private.community_limit();

insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types) values('growth-photos','growth-photos',false,2097152,array['image/jpeg']),('community-photos','community-photos',false,2097152,array['image/jpeg']);
create policy grw_sel on storage.objects for select to authenticated using (bucket_id='growth-photos' and (storage.foldername(name))[1]=(select auth.uid())::text);
create policy grw_ins on storage.objects for insert to authenticated with check (bucket_id='growth-photos' and (storage.foldername(name))[1]=(select auth.uid())::text);
create policy grw_del on storage.objects for delete to authenticated using (bucket_id='growth-photos' and (storage.foldername(name))[1]=(select auth.uid())::text);
create policy com_sel on storage.objects for select to authenticated using (bucket_id='community-photos' and ((storage.foldername(name))[1]=(select auth.uid())::text or (select private.is_admin()) or exists(select 1 from public.community_posts p where p.photo_path=objects.name and p.approved)));
create policy com_ins on storage.objects for insert to authenticated with check (bucket_id='community-photos' and (storage.foldername(name))[1]=(select auth.uid())::text and not exists(select 1 from public.community_posts p where p.photo_path=objects.name));
create policy com_del on storage.objects for delete to authenticated using (bucket_id='community-photos' and ((storage.foldername(name))[1]=(select auth.uid())::text or (select private.is_admin())));

create table private.plant_ai_usage(user_id uuid not null, day date not null default current_date, n int not null default 0, primary key(user_id,day));
alter table private.plant_ai_usage enable row level security;
revoke all on private.plant_ai_usage from anon, authenticated;
create function public.use_plant_ai() returns boolean language plpgsql security definer set search_path='' as $$
declare u uuid:=auth.uid(); mine int; total int; begin
  if u is null then return false; end if;
  select coalesce(sum(n),0) into total from private.plant_ai_usage where day=current_date; if total>=500 then return false; end if;
  insert into private.plant_ai_usage(user_id,n) values(u,1) on conflict(user_id,day) do update set n=private.plant_ai_usage.n+1 returning n into mine;
  return mine<=15; end $$;
revoke all on function public.use_plant_ai() from public, anon;
grant execute on function public.use_plant_ai() to authenticated;
