create table public.sensor_devices(
  id uuid primary key default gen_random_uuid(),
  garden_id uuid not null references public.school_gardens(id) on delete cascade,
  name text not null check (length(name) between 1 and 60),
  zone text not null default '' check (length(zone)<=60),
  students_visible boolean not null default true,
  last_seen timestamptz,
  created_at timestamptz not null default now(),
  unique(id,garden_id));
create index on public.sensor_devices(garden_id);
create table private.sensor_secrets(device_id uuid primary key references public.sensor_devices(id) on delete cascade, key_hash bytea not null);
create table public.sensor_plant_links(
  device_id uuid not null, garden_id uuid not null,
  sensor text not null check (sensor in ('air','soil','light','rain','water','ph','all')),
  plant_id uuid not null,
  primary key(device_id,sensor),
  foreign key(device_id,garden_id) references public.sensor_devices(id,garden_id) on delete cascade,
  foreign key(plant_id,garden_id) references public.garden_plants(id,garden_id) on delete cascade);
create table public.sensor_calibrations(
  device_id uuid primary key, garden_id uuid not null,
  soil_dry int check (soil_dry between 0 and 4095), soil_wet int check (soil_wet between 0 and 4095),
  water_empty int check (water_empty between 0 and 4095), water_full int check (water_full between 0 and 4095),
  rain_threshold int check (rain_threshold between 0 and 4095),
  ph_raw4 int check (ph_raw4 between 0 and 4095), ph_raw7 int check (ph_raw7 between 0 and 4095),
  updated_at timestamptz not null default now(),
  foreign key(device_id,garden_id) references public.sensor_devices(id,garden_id) on delete cascade);
create table public.sensor_readings(
  id bigint generated always as identity primary key,
  device_id uuid not null, garden_id uuid not null,
  taken_at timestamptz not null, received_at timestamptz not null default now(),
  temperature real, air_humidity real, soil_moisture real, lux real, rain boolean, water_level real, ph real,
  raw jsonb not null default '{}', is_test boolean not null default false,
  unique(device_id,taken_at,is_test),
  foreign key(device_id,garden_id) references public.sensor_devices(id,garden_id) on delete cascade);
create index on public.sensor_readings(garden_id,taken_at desc);
create table public.sensor_alerts(
  id uuid primary key default gen_random_uuid(),
  device_id uuid not null, garden_id uuid not null,
  kind text not null, value real,
  created_at timestamptz not null default now(), resolved_at timestamptz,
  foreign key(device_id,garden_id) references public.sensor_devices(id,garden_id) on delete cascade);
create unique index on public.sensor_alerts(device_id,kind) where resolved_at is null;

create function private.sees_device(d uuid) returns boolean language sql stable security definer set search_path='' as
$$ select exists(select 1 from public.sensor_devices s where s.id=d and (private.is_teacher(s.garden_id) or (s.students_visible and private.is_member(s.garden_id)))) $$;
revoke all on function private.sees_device(uuid) from public;
grant execute on function private.sees_device(uuid) to authenticated;

alter table public.sensor_devices enable row level security;
alter table public.sensor_plant_links enable row level security;
alter table public.sensor_calibrations enable row level security;
alter table public.sensor_readings enable row level security;
alter table public.sensor_alerts enable row level security;
revoke all on public.sensor_devices, public.sensor_plant_links, public.sensor_calibrations, public.sensor_readings, public.sensor_alerts from anon, authenticated;
grant select, delete on public.sensor_devices to authenticated;
grant update(name,zone,students_visible) on public.sensor_devices to authenticated;
grant select, insert, update, delete on public.sensor_plant_links, public.sensor_calibrations to authenticated;
grant select on public.sensor_readings, public.sensor_alerts to authenticated;
grant delete on public.sensor_readings to authenticated;

create policy d_sel on public.sensor_devices for select to authenticated using (private.is_teacher(garden_id) or (students_visible and private.is_member(garden_id)));
create policy d_upd on public.sensor_devices for update to authenticated using (private.is_teacher(garden_id)) with check (private.is_teacher(garden_id));
create policy d_del on public.sensor_devices for delete to authenticated using (private.is_teacher(garden_id));
create policy l_sel on public.sensor_plant_links for select to authenticated using (private.sees_device(device_id));
create policy l_all on public.sensor_plant_links for all to authenticated using (private.is_teacher(garden_id)) with check (private.is_teacher(garden_id));
create policy k_all on public.sensor_calibrations for all to authenticated using (private.is_teacher(garden_id)) with check (private.is_teacher(garden_id));
create policy r_sel on public.sensor_readings for select to authenticated using (private.sees_device(device_id));
create policy r_del on public.sensor_readings for delete to authenticated using (is_test and private.is_teacher(garden_id));
create policy al_sel on public.sensor_alerts for select to authenticated using (private.sees_device(device_id));

-- returns the device key once; only its hash is stored
create function public.register_sensor_device(p_garden uuid, p_name text, p_zone text) returns json language plpgsql security definer set search_path='' as
$$ declare d uuid; k text; begin
  if not private.is_teacher(p_garden) then raise exception 'teacher only'; end if;
  if (select count(*) from public.sensor_devices where garden_id=p_garden)>=20 then raise exception 'device limit'; end if;
  k:=replace(gen_random_uuid()::text||gen_random_uuid()::text,'-','');
  insert into public.sensor_devices(garden_id,name,zone) values(p_garden,p_name,coalesce(p_zone,'')) returning id into d;
  insert into private.sensor_secrets values(d,sha256(convert_to(k,'UTF8')));
  return json_build_object('id',d,'key',k);
end $$;

create function private.num(j jsonb, k text, lo numeric, hi numeric) returns real language sql immutable set search_path='' as
$$ select case when jsonb_typeof(j->k)='number' then case when (j->>k)::numeric between lo and hi then (j->>k)::real end end $$;
create function private.pct(raw real, zero int, full_ int) returns real language sql immutable set search_path='' as
$$ select case when raw is null or zero is null or full_ is null or abs(full_-zero)<200 then null else greatest(0,least(100,(raw-zero)*100/(full_-zero)))::real end $$;

create function private.set_alert(d uuid,g uuid,k text,on_ boolean,v real) returns void language plpgsql set search_path='' as
$$ begin
  if on_ then insert into public.sensor_alerts(device_id,garden_id,kind,value) values(d,g,k,v) on conflict (device_id,kind) where resolved_at is null do nothing;
  elsif on_ is false then update public.sensor_alerts set resolved_at=now() where device_id=d and kind=k and resolved_at is null;
  end if;
end $$;

-- alerts need three recent real readings that agree; one reading never raises one
create function private.check_alerts(d uuid,g uuid) returns void language plpgsql set search_path='' as
$$ declare a record; f text; begin
  select count(*) n, count(soil_moisture) sn, max(soil_moisture) smax, avg(soil_moisture) savg,
    count(temperature) tn, min(temperature) tmin, max(temperature) tmax,
    count(water_level) wn, max(water_level) wmax into a
  from (select * from public.sensor_readings where device_id=d and not is_test and taken_at>now()-interval '2 hours' order by taken_at desc limit 3) x;
  if a.n<3 then return; end if;
  if a.sn=3 then perform private.set_alert(d,g,'soil_dry',a.smax<25,a.savg::real); end if;
  if a.tn=3 then
    perform private.set_alert(d,g,'temp_high',a.tmin>42,a.tmax);
    perform private.set_alert(d,g,'temp_low',a.tmax<4,a.tmin);
  end if;
  if a.wn=3 then perform private.set_alert(d,g,'water_low',a.wmax<20,a.wmax); end if;
  foreach f in array array['dht22','bh1750','soil','water','rain','ph'] loop
    perform private.set_alert(d,g,'fault_'||f,
      (select count(*) filter (where raw->'faults' ? f)=3 from (select raw from public.sensor_readings where device_id=d and not is_test order by taken_at desc limit 3) y),null);
  end loop;
end $$;

create function public.ingest_sensor(p_device uuid, p_key text, p_readings jsonb) returns int language plpgsql security definer set search_path='' as
$$ declare dev public.sensor_devices; c public.sensor_calibrations; r jsonb; ts timestamptz; n int:=0; k int;
  soil real; water real; rainv real; phv real; begin
  select s.* into dev from public.sensor_devices s join private.sensor_secrets x on x.device_id=s.id
    where s.id=p_device and x.key_hash=sha256(convert_to(p_key,'UTF8'));
  if dev.id is null then raise exception 'unauthorized'; end if;
  if dev.last_seen>now()-interval '10 seconds' then raise exception 'too fast'; end if;
  if jsonb_typeof(p_readings)<>'array' or jsonb_array_length(p_readings) not between 1 and 30 then raise exception 'bad payload'; end if;
  select * into c from public.sensor_calibrations where device_id=p_device;
  for r in select * from jsonb_array_elements(p_readings) loop
    if jsonb_typeof(r->'ts')<>'number' then continue; end if;
    ts:=to_timestamp((r->>'ts')::double precision);
    if ts>now()+interval '5 minutes' or ts<now()-interval '7 days' then continue; end if;
    soil:=private.num(r,'soil_raw',1,4094); water:=private.num(r,'water_raw',0,4095);
    rainv:=private.num(r,'rain_raw',0,4095); phv:=private.num(r,'ph_raw',1,4094);
    insert into public.sensor_readings(device_id,garden_id,taken_at,temperature,air_humidity,soil_moisture,lux,rain,water_level,ph,raw)
    values(p_device,dev.garden_id,ts,private.num(r,'temperature',-40,80),private.num(r,'air_humidity',0,100),
      private.pct(soil,c.soil_dry,c.soil_wet), private.num(r,'lux',0,65535),
      case when rainv is not null and c.rain_threshold is not null then rainv<c.rain_threshold end,
      private.pct(water,c.water_empty,c.water_full),
      case when phv is not null and abs(c.ph_raw4-c.ph_raw7)>=50 then (select case when v between 0 and 14 then v::real end from (select 7+(phv-c.ph_raw7)*(-3.0)/(c.ph_raw4-c.ph_raw7) v) q) end,
      jsonb_strip_nulls(jsonb_build_object('soil',soil,'water',water,'rain',rainv,'ph',phv,'faults',case when jsonb_typeof(r->'faults')='array' then r->'faults' end)))
    on conflict do nothing;
    get diagnostics k=row_count; n:=n+k;
  end loop;
  update public.sensor_devices set last_seen=now() where id=p_device;
  perform private.check_alerts(p_device,dev.garden_id);
  return n;
end $$;

-- clearly flagged demo data for lessons; never raises alerts or marks a device online
create function public.add_test_reading(p_device uuid) returns void language plpgsql security definer set search_path='' as
$$ declare g uuid; begin
  select garden_id into g from public.sensor_devices where id=p_device;
  if g is null or not private.is_teacher(g) then raise exception 'teacher only'; end if;
  if (select count(*) from public.sensor_readings where device_id=p_device and is_test)>=200 then raise exception 'test limit'; end if;
  insert into public.sensor_readings(device_id,garden_id,taken_at,temperature,air_humidity,soil_moisture,lux,rain,water_level,is_test)
  values(p_device,g,now(),18+random()*12,30+random()*40,20+random()*60,500+random()*20000,false,30+random()*60,true);
end $$;

create function public.sensor_series(p_device uuid, p_hours int) returns table(bucket timestamptz, temperature real, air_humidity real, soil_moisture real, lux real, water_level real, ph real, is_test boolean)
language sql stable security invoker set search_path='' as
$$ select date_bin(case when p_hours<=24 then interval '30 minutes' else interval '3 hours' end, r.taken_at, timestamptz '2026-01-01'),
  avg(r.temperature)::real, avg(r.air_humidity)::real, avg(r.soil_moisture)::real, avg(r.lux)::real, avg(r.water_level)::real, avg(r.ph)::real, r.is_test
  from public.sensor_readings r where r.device_id=p_device and r.taken_at>now()-make_interval(hours=>least(p_hours,168)) group by 1,r.is_test order by 1 $$;

revoke all on function public.register_sensor_device(uuid,text,text), public.ingest_sensor(uuid,text,jsonb), public.add_test_reading(uuid), public.sensor_series(uuid,int) from public, anon, authenticated;
grant execute on function public.register_sensor_device(uuid,text,text), public.add_test_reading(uuid), public.sensor_series(uuid,int) to authenticated;
grant execute on function public.ingest_sensor(uuid,text,jsonb) to service_role;
