create schema if not exists private;

create table public.school_gardens(
  id uuid primary key default gen_random_uuid(),
  name text not null check (length(name) between 1 and 80),
  school text not null default '' check (length(school) <= 120),
  owner_id uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now());

create table public.garden_codes(
  garden_id uuid primary key references public.school_gardens(id) on delete cascade,
  code text not null unique);

create table public.garden_members(
  garden_id uuid not null references public.school_gardens(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  role text not null check (role in ('teacher','student')),
  display_name text not null check (length(display_name) between 1 and 60),
  joined_at timestamptz not null default now(),
  primary key (garden_id,user_id));
create index on public.garden_members(user_id);

create table public.garden_plants(
  id uuid primary key default gen_random_uuid(),
  garden_id uuid not null references public.school_gardens(id) on delete cascade,
  name text not null check (length(name) between 1 and 80),
  species text not null default '' check (length(species) <= 100),
  status text not null default 'healthy' check (status in ('healthy','watch','sick')),
  planted_on date not null default current_date,
  water_every int not null default 3 check (water_every between 1 and 90),
  last_watered date,
  unique (id,garden_id));
create index on public.garden_plants(garden_id);

create table public.garden_tasks(
  id uuid primary key default gen_random_uuid(),
  garden_id uuid not null references public.school_gardens(id) on delete cascade,
  plant_id uuid,
  title text not null check (length(title) between 1 and 120),
  details text not null default '' check (length(details) <= 1000),
  due date,
  done boolean not null default false,
  created_at timestamptz not null default now(),
  unique (id,garden_id),
  foreign key (plant_id,garden_id) references public.garden_plants(id,garden_id) on delete set null (plant_id));
create index on public.garden_tasks(garden_id);

create table public.garden_activities(
  id uuid primary key default gen_random_uuid(),
  garden_id uuid not null references public.school_gardens(id) on delete cascade,
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  plant_id uuid,
  task_id uuid,
  kind text not null check (kind in ('watering','planting','care','task')),
  note text not null default '' check (length(note) <= 500),
  created_at timestamptz not null default now(),
  foreign key (plant_id,garden_id) references public.garden_plants(id,garden_id) on delete set null (plant_id),
  foreign key (task_id,garden_id) references public.garden_tasks(id,garden_id) on delete set null (task_id));
create index on public.garden_activities(garden_id,created_at desc);

create table public.garden_observations(
  id uuid primary key default gen_random_uuid(),
  garden_id uuid not null references public.school_gardens(id) on delete cascade,
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  plant_id uuid not null,
  note text not null default '' check (length(note) <= 1000),
  height_cm numeric check (height_cm between 0 and 5000),
  photo_path text,
  created_at timestamptz not null default now(),
  foreign key (plant_id,garden_id) references public.garden_plants(id,garden_id) on delete cascade,
  check (photo_path is null or photo_path like garden_id::text || '/' || user_id::text || '/%'));
create index on public.garden_observations(garden_id,created_at desc);

create table private.ai_usage(user_id uuid not null, day date not null default current_date, n int not null default 0, primary key(user_id,day));

create function private.is_member(g uuid) returns boolean language sql stable security definer set search_path='' as
$$ select exists(select 1 from public.garden_members where garden_id=g and user_id=(select auth.uid())) $$;
create function private.is_teacher(g uuid) returns boolean language sql stable security definer set search_path='' as
$$ select exists(select 1 from public.garden_members where garden_id=g and user_id=(select auth.uid()) and role='teacher') $$;
grant usage on schema private to authenticated;
revoke all on function private.is_member(uuid), private.is_teacher(uuid) from public;
grant execute on function private.is_member(uuid), private.is_teacher(uuid) to authenticated;

alter table public.school_gardens enable row level security;
alter table public.garden_codes enable row level security;
alter table public.garden_members enable row level security;
alter table public.garden_plants enable row level security;
alter table public.garden_tasks enable row level security;
alter table public.garden_activities enable row level security;
alter table public.garden_observations enable row level security;

revoke all on public.school_gardens, public.garden_codes, public.garden_members, public.garden_plants, public.garden_tasks, public.garden_activities, public.garden_observations from anon, authenticated;
grant select, delete on public.school_gardens to authenticated;
grant update (name,school) on public.school_gardens to authenticated;
grant select on public.garden_codes to authenticated;
grant select, delete on public.garden_members to authenticated;
grant select, insert, update, delete on public.garden_plants, public.garden_tasks to authenticated;
grant select, insert, delete on public.garden_activities, public.garden_observations to authenticated;

create policy g_sel on public.school_gardens for select to authenticated using (private.is_member(id));
create policy g_upd on public.school_gardens for update to authenticated using (private.is_teacher(id)) with check (private.is_teacher(id));
create policy g_del on public.school_gardens for delete to authenticated using (owner_id=(select auth.uid()));
create policy c_sel on public.garden_codes for select to authenticated using (private.is_teacher(garden_id));
create policy m_sel on public.garden_members for select to authenticated using (user_id=(select auth.uid()) or private.is_teacher(garden_id));
create policy m_del on public.garden_members for delete to authenticated using (role='student' and (user_id=(select auth.uid()) or private.is_teacher(garden_id)));
create policy p_sel on public.garden_plants for select to authenticated using (private.is_member(garden_id));
create policy p_ins on public.garden_plants for insert to authenticated with check (private.is_teacher(garden_id));
create policy p_upd on public.garden_plants for update to authenticated using (private.is_teacher(garden_id)) with check (private.is_teacher(garden_id));
create policy p_del on public.garden_plants for delete to authenticated using (private.is_teacher(garden_id));
create policy t_sel on public.garden_tasks for select to authenticated using (private.is_member(garden_id));
create policy t_ins on public.garden_tasks for insert to authenticated with check (private.is_teacher(garden_id));
create policy t_upd on public.garden_tasks for update to authenticated using (private.is_teacher(garden_id)) with check (private.is_teacher(garden_id));
create policy t_del on public.garden_tasks for delete to authenticated using (private.is_teacher(garden_id));
create policy a_sel on public.garden_activities for select to authenticated using (private.is_member(garden_id));
create policy a_ins on public.garden_activities for insert to authenticated with check (private.is_member(garden_id) and user_id=(select auth.uid()));
create policy a_del on public.garden_activities for delete to authenticated using (private.is_teacher(garden_id));
create policy o_sel on public.garden_observations for select to authenticated using (private.is_member(garden_id));
create policy o_ins on public.garden_observations for insert to authenticated with check (private.is_member(garden_id) and user_id=(select auth.uid()));
create policy o_del on public.garden_observations for delete to authenticated using (private.is_teacher(garden_id));

create function private.after_activity() returns trigger language plpgsql security definer set search_path='' as
$$ begin
  if new.kind='watering' and new.plant_id is not null then
    update public.garden_plants set last_watered=(new.created_at at time zone 'Asia/Baghdad')::date where id=new.plant_id and garden_id=new.garden_id;
  end if;
  return new;
end $$;
create trigger garden_activity_water after insert on public.garden_activities for each row execute function private.after_activity();

-- created_at is always set by the server
create function private.stamp() returns trigger language plpgsql set search_path='' as
$$ begin new.created_at=now(); return new; end $$;
create trigger stamp_a before insert on public.garden_activities for each row execute function private.stamp();
create trigger stamp_o before insert on public.garden_observations for each row execute function private.stamp();

create function public.create_garden(p_name text, p_school text, p_display text) returns uuid language plpgsql security definer set search_path='' as
$$ declare g uuid; begin
  if auth.uid() is null then raise exception 'not signed in'; end if;
  if (select count(*) from public.school_gardens where owner_id=auth.uid())>=10 then raise exception 'garden limit'; end if;
  insert into public.school_gardens(name,school,owner_id) values(p_name,coalesce(p_school,''),auth.uid()) returning id into g;
  insert into public.garden_members values(g,auth.uid(),'teacher',p_display);
  insert into public.garden_codes values(g,upper(substr(replace(gen_random_uuid()::text,'-',''),1,10)));
  return g;
end $$;
create function public.join_garden(p_code text, p_display text) returns uuid language plpgsql security definer set search_path='' as
$$ declare g uuid; begin
  if auth.uid() is null then raise exception 'not signed in'; end if;
  select garden_id into g from public.garden_codes where code=upper(trim(p_code));
  if g is null then raise exception 'bad code'; end if;
  insert into public.garden_members values(g,auth.uid(),'student',p_display) on conflict do nothing;
  return g;
end $$;
-- AI quota: teachers only, 30 a day each, 300 a day in total
create function public.use_garden_ai(p_garden uuid) returns boolean language plpgsql security definer set search_path='' as
$$ declare c int; begin
  if not private.is_teacher(p_garden) then return false; end if;
  if (select coalesce(sum(n),0) from private.ai_usage where day=current_date)>=300 then return false; end if;
  insert into private.ai_usage(user_id,n) values(auth.uid(),1) on conflict(user_id,day) do update set n=private.ai_usage.n+1 returning n into c;
  return c<=30;
end $$;
revoke all on function public.create_garden(text,text,text), public.join_garden(text,text), public.use_garden_ai(uuid) from public, anon;
grant execute on function public.create_garden(text,text,text), public.join_garden(text,text), public.use_garden_ai(uuid) to authenticated;

insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types) values('garden-photos','garden-photos',false,3145728,array['image/jpeg']);
create function private.folder_garden(n text) returns uuid language sql immutable set search_path='' as
$$ select case when split_part(n,'/',1) ~ '^[0-9a-f-]{36}$' then split_part(n,'/',1)::uuid end $$;
grant execute on function private.folder_garden(text) to authenticated;
create policy gp_sel on storage.objects for select to authenticated using (bucket_id='garden-photos' and private.is_member(private.folder_garden(name)));
create policy gp_ins on storage.objects for insert to authenticated with check (bucket_id='garden-photos' and private.is_member(private.folder_garden(name)) and split_part(name,'/',2)=(select auth.uid())::text);
create policy gp_del on storage.objects for delete to authenticated using (bucket_id='garden-photos' and private.is_teacher(private.folder_garden(name)));
