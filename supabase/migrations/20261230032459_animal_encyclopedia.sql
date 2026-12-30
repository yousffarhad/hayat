create table private.app_admins(user_id uuid primary key references auth.users(id) on delete cascade);
alter table private.app_admins enable row level security;
revoke all on private.app_admins from anon, authenticated;
create function private.is_admin() returns boolean language sql stable security definer set search_path='' as $$ select exists(select 1 from private.app_admins where user_id=(select auth.uid())) $$;
revoke all on function private.is_admin() from public;
grant usage on schema private to authenticated;
grant execute on function private.is_admin() to authenticated;

create table public.animal_categories(id text primary key, name_ar text not null, name_en text not null, emoji text, kind text not null check(kind in ('class','group')), sort int not null default 0);
create table public.animal_care_guides(id text primary key, category_id text not null references public.animal_categories(id), env_ar text, env_en text, care_ar text, care_en text, health_ar text, health_en text, repro_ar text, repro_en text, updated_at timestamptz not null default now());
create table public.animal_species(id text primary key, category_id text not null references public.animal_categories(id), care_group text not null references public.animal_care_guides(id), name_ar text not null, name_en text not null, sci_name text not null unique, emoji text, tags text[] not null default '{}', envs text[] not null default '{}', origin_ar text, origin_en text, diet_ar text, diet_en text, lifespan text, desc_ar text, desc_en text, sort int not null default 0, updated_at timestamptz not null default now());
create table public.animal_breeds(id bigint generated always as identity primary key, species_id text not null references public.animal_species(id) on delete cascade, name_ar text not null, name_en text not null, unique(species_id,name_en));
create table public.animal_images(id bigint generated always as identity primary key, species_id text not null references public.animal_species(id) on delete cascade, url text, page_url text, source text not null, license text, is_primary boolean not null default true);
create table public.user_animals(
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  species_id text not null references public.animal_species(id),
  breed text check(char_length(breed)<=80), nickname text check(char_length(nickname)<=60),
  qty int not null default 1 check(qty between 1 and 100000), age text check(char_length(age)<=40),
  sex text not null default 'unknown' check(sex in ('male','female','mixed','unknown')),
  photo_path text check(photo_path is null or photo_path like user_id::text||'/%'),
  notes text check(char_length(notes)<=2000), added_on date not null default current_date,
  archived boolean not null default false, created_at timestamptz not null default now(), updated_at timestamptz not null default now());

create extension if not exists pg_trgm with schema extensions;
create index animal_species_cat_idx on public.animal_species(category_id);
create index animal_species_group_idx on public.animal_species(care_group);
create index animal_species_tags_idx on public.animal_species using gin(tags);
create index animal_species_envs_idx on public.animal_species using gin(envs);
create index animal_species_search_idx on public.animal_species using gin((name_ar||' '||name_en||' '||sci_name) extensions.gin_trgm_ops);
create index animal_guides_cat_idx on public.animal_care_guides(category_id);
create index animal_breeds_species_idx on public.animal_breeds(species_id);
create index animal_images_species_idx on public.animal_images(species_id);
create index user_animals_user_idx on public.user_animals(user_id);
create index user_animals_species_idx on public.user_animals(species_id);

do $$ declare tb text; begin
  foreach tb in array array['animal_categories','animal_care_guides','animal_species','animal_breeds','animal_images'] loop
    execute format('alter table public.%I enable row level security', tb);
    execute format('revoke all on public.%I from anon, authenticated', tb);
    execute format('grant select on public.%I to anon, authenticated', tb);
    execute format('grant insert, update, delete on public.%I to authenticated', tb);
    execute format('create policy %I on public.%I for select to anon, authenticated using (true)', tb||'_read', tb);
    execute format('create policy %I on public.%I for insert to authenticated with check ((select private.is_admin()))', tb||'_ins', tb);
    execute format('create policy %I on public.%I for update to authenticated using ((select private.is_admin())) with check ((select private.is_admin()))', tb||'_upd', tb);
    execute format('create policy %I on public.%I for delete to authenticated using ((select private.is_admin()))', tb||'_del', tb);
  end loop;
end $$;

alter table public.user_animals enable row level security;
revoke all on public.user_animals from anon, authenticated;
grant select, insert, update, delete on public.user_animals to authenticated;
create policy ua_sel on public.user_animals for select to authenticated using (user_id=(select auth.uid()));
create policy ua_ins on public.user_animals for insert to authenticated with check (user_id=(select auth.uid()));
create policy ua_upd on public.user_animals for update to authenticated using (user_id=(select auth.uid())) with check (user_id=(select auth.uid()));
create policy ua_del on public.user_animals for delete to authenticated using (user_id=(select auth.uid()));

insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types) values('animal-photos','animal-photos',false,2097152,array['image/jpeg']);
create policy ap_sel on storage.objects for select to authenticated using (bucket_id='animal-photos' and (storage.foldername(name))[1]=(select auth.uid())::text);
create policy ap_ins on storage.objects for insert to authenticated with check (bucket_id='animal-photos' and (storage.foldername(name))[1]=(select auth.uid())::text);
create policy ap_del on storage.objects for delete to authenticated using (bucket_id='animal-photos' and (storage.foldername(name))[1]=(select auth.uid())::text);
