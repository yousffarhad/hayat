create table public.announcements(
 id uuid primary key default gen_random_uuid(),
 title text not null check (char_length(title) between 1 and 80),
 body text not null check (char_length(body) between 1 and 500),
 created_at timestamptz not null default now());
alter table public.announcements enable row level security;
revoke all on public.announcements from anon, authenticated;
grant select on public.announcements to anon, authenticated;
grant insert, delete on public.announcements to authenticated;
create policy an_sel on public.announcements for select to anon, authenticated using (true);
create policy an_ins on public.announcements for insert to authenticated with check ((select private.is_admin()));
create policy an_del on public.announcements for delete to authenticated using ((select private.is_admin()));

create table public.community_bans(
 user_id uuid primary key references auth.users(id) on delete cascade,
 created_at timestamptz not null default now());
alter table public.community_bans enable row level security;
revoke all on public.community_bans from anon, authenticated;
grant select, insert, delete on public.community_bans to authenticated;
create policy cb_sel on public.community_bans for select to authenticated using (user_id=(select auth.uid()) or (select private.is_admin()));
create policy cb_ins on public.community_bans for insert to authenticated with check ((select private.is_admin()) and user_id<>(select auth.uid()));
create policy cb_del on public.community_bans for delete to authenticated using ((select private.is_admin()));
create policy cp_ban on public.community_posts as restrictive for insert to authenticated with check (not exists(select 1 from public.community_bans b where b.user_id=(select auth.uid())));
create policy cc_ban on public.community_comments as restrictive for insert to authenticated with check (not exists(select 1 from public.community_bans b where b.user_id=(select auth.uid())));

grant delete on public.community_reports to authenticated;
create policy cr_del on public.community_reports for delete to authenticated using ((select private.is_admin()));

create function public.admin_stats() returns jsonb language plpgsql stable security definer set search_path='' as $$
begin
 if not private.is_admin() then raise exception 'forbidden' using errcode='42501'; end if;
 return jsonb_build_object(
  'users',(select count(*) from auth.users),
  'confirmed',(select count(*) from auth.users where email_confirmed_at is not null),
  'active7',(select count(*) from auth.users where last_sign_in_at>now()-interval '7 days'),
  'posts',(select count(*) from public.community_posts),
  'pending',(select count(*) from public.community_posts where not approved)+(select count(*) from public.community_comments where not approved),
  'reports',(select count(distinct post_id) from public.community_reports),
  'animals',(select count(*) from public.user_animals),
  'photos',(select count(*) from public.growth_photos),
  'gardens',(select count(*) from public.school_gardens),
  'ai_today',(select coalesce(sum(n),0) from private.plant_ai_usage where day=current_date));
end $$;
create function public.admin_users() returns table(id uuid,email text,name text,created_at timestamptz,last_sign_in_at timestamptz,confirmed boolean,banned boolean,admin boolean)
language plpgsql stable security definer set search_path='' as $$
begin
 if not private.is_admin() then raise exception 'forbidden' using errcode='42501'; end if;
 return query select u.id, u.email::text, coalesce(d.data->>'name', u.raw_user_meta_data->>'name'), u.created_at, u.last_sign_in_at, u.email_confirmed_at is not null,
  exists(select 1 from public.community_bans b where b.user_id=u.id), exists(select 1 from private.app_admins a where a.user_id=u.id)
  from auth.users u left join public.user_data d on d.user_id=u.id order by u.created_at desc limit 200;
end $$;
revoke all on function public.admin_stats(), public.admin_users() from public, anon;
grant execute on function public.admin_stats(), public.admin_users() to authenticated;
