create table public.sensor_types(
  code text primary key, name_ar text not null, name_en text not null, model text not null, unit text not null default '', pin text not null);
insert into public.sensor_types values
 ('soil','رطوبة التربة','Soil moisture','Capacitive Soil Moisture V1.2','%','GPIO34'),
 ('air','حرارة ورطوبة الجو','Air temperature and humidity','DHT22','°C / %','GPIO4'),
 ('light','شدة الإضاءة','Light','BH1750','lux','SDA 21 / SCL 22'),
 ('water','مستوى المياه','Water level','Water Level Sensor','%','GPIO32'),
 ('rain','المطر','Rain','Rain Sensor','','GPIO35'),
 ('probe','حرارة المسبار','Probe temperature','DS18B20','°C','GPIO27');
alter table public.sensor_types enable row level security;
revoke all on public.sensor_types from anon, authenticated;
grant select on public.sensor_types to authenticated;
create policy ty_sel on public.sensor_types for select to authenticated using (true);

alter table public.sensor_devices add column channels text[] not null default '{}';
alter table public.sensor_readings add column probe_temperature real;
alter table public.sensor_plant_links drop constraint sensor_plant_links_sensor_check;
alter table public.sensor_plant_links add constraint sensor_plant_links_sensor_check check (sensor in ('air','soil','light','rain','water','probe','ph','all'));

create table public.sensor_thresholds(
  plant_id uuid primary key, garden_id uuid not null,
  soil_min real not null default 25 check (soil_min between 0 and 100),
  temp_min real not null default 4 check (temp_min between -40 and 80),
  temp_max real not null default 42 check (temp_max between -40 and 80),
  lux_min real not null default 1000 check (lux_min between 0 and 65535),
  check (temp_min < temp_max),
  foreign key(plant_id,garden_id) references public.garden_plants(id,garden_id) on delete cascade);
create index on public.sensor_thresholds(garden_id);
alter table public.sensor_thresholds enable row level security;
revoke all on public.sensor_thresholds from anon, authenticated;
grant select, insert, update, delete on public.sensor_thresholds to authenticated;
create policy th_sel on public.sensor_thresholds for select to authenticated using (private.is_member(garden_id));
create policy th_all on public.sensor_thresholds for all to authenticated using (private.is_teacher(garden_id)) with check (private.is_teacher(garden_id));

create or replace function private.check_alerts(d uuid,g uuid) returns void language plpgsql set search_path='' as
$$ declare a record; f text; soil_min real; tmin real; tmax real; lmin real;
  day_ boolean := extract(hour from now() at time zone 'Asia/Baghdad') between 9 and 14;
  function_dummy int; begin
  -- limits come from the plant linked to that sensor, or to the whole device
  select coalesce(t.soil_min,25) into soil_min from (select 1) z left join lateral (select h.* from public.sensor_plant_links l join public.sensor_thresholds h on h.plant_id=l.plant_id where l.device_id=d and l.sensor in ('soil','all') order by l.sensor='all' limit 1) t on true;
  select coalesce(t.temp_min,4), coalesce(t.temp_max,42) into tmin,tmax from (select 1) z left join lateral (select h.* from public.sensor_plant_links l join public.sensor_thresholds h on h.plant_id=l.plant_id where l.device_id=d and l.sensor in ('air','all') order by l.sensor='all' limit 1) t on true;
  select coalesce(t.lux_min,1000) into lmin from (select 1) z left join lateral (select h.* from public.sensor_plant_links l join public.sensor_thresholds h on h.plant_id=l.plant_id where l.device_id=d and l.sensor in ('light','all') order by l.sensor='all' limit 1) t on true;
  select count(*) n, count(soil_moisture) sn, max(soil_moisture) smax, avg(soil_moisture) savg,
    count(temperature) tn, min(temperature) lo, max(temperature) hi,
    count(water_level) wn, max(water_level) wmax, count(lux) ln, max(lux) lmax into a
  from (select * from public.sensor_readings where device_id=d and not is_test and taken_at>now()-interval '2 hours' order by taken_at desc limit 3) x;
  if a.n<3 then return; end if;
  if a.sn=3 then perform private.set_alert(d,g,'soil_dry',a.smax<soil_min,a.savg::real); end if;
  if a.tn=3 then
    perform private.set_alert(d,g,'temp_high',a.lo>tmax,a.hi);
    perform private.set_alert(d,g,'temp_low',a.hi<tmin,a.lo);
  end if;
  if a.wn=3 then perform private.set_alert(d,g,'water_low',a.wmax<20,a.wmax); end if;
  if a.ln=3 and day_ then perform private.set_alert(d,g,'light_low',a.lmax<lmin,a.lmax); end if;
  foreach f in array array['dht22','bh1750','soil','water','rain','ds18b20'] loop
    perform private.set_alert(d,g,'fault_'||f,
      (select count(*) filter (where raw->'faults' ? f)=3 from (select raw from public.sensor_readings where device_id=d and not is_test order by taken_at desc limit 3) y),null);
  end loop;
end $$;

create or replace function public.ingest_sensor(p_device uuid, p_key text, p_readings jsonb) returns int language plpgsql security definer set search_path='' as
$$ declare dev public.sensor_devices; c public.sensor_calibrations; r jsonb; ts timestamptz; n int:=0; k int; ch text[];
  soil real; water real; rainv real; begin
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
    if jsonb_typeof(r->'en')='array' then
      select coalesce(array_agg(distinct e),'{}') into ch from jsonb_array_elements_text(r->'en') e where e in ('soil','air','light','water','rain','probe');
    end if;
    soil:=private.num(r,'soil_raw',1,4094); water:=private.num(r,'water_raw',0,4095); rainv:=private.num(r,'rain_raw',0,4095);
    insert into public.sensor_readings(device_id,garden_id,taken_at,temperature,air_humidity,soil_moisture,lux,rain,water_level,probe_temperature,raw)
    values(p_device,dev.garden_id,ts,private.num(r,'temperature',-40,80),private.num(r,'air_humidity',0,100),
      private.pct(soil,c.soil_dry,c.soil_wet), private.num(r,'lux',0,65535),
      case when rainv is not null and c.rain_threshold is not null then rainv<c.rain_threshold end,
      private.pct(water,c.water_empty,c.water_full), private.num(r,'probe_temperature',-55,125),
      jsonb_strip_nulls(jsonb_build_object('soil',soil,'water',water,'rain',rainv,'faults',case when jsonb_typeof(r->'faults')='array' then r->'faults' end)))
    on conflict do nothing;
    get diagnostics k=row_count; n:=n+k;
  end loop;
  update public.sensor_devices set last_seen=now(), channels=coalesce(ch,channels) where id=p_device;
  perform private.check_alerts(p_device,dev.garden_id);
  return n;
end $$;

drop function public.add_test_reading(uuid);
drop function public.sensor_series(uuid,int);
create function public.sensor_series(p_device uuid, p_hours int) returns table(bucket timestamptz, temperature real, air_humidity real, soil_moisture real, lux real, water_level real, probe_temperature real, rain real)
language sql stable security invoker set search_path='' as
$$ select date_bin(case when p_hours<=24 then interval '30 minutes' else interval '3 hours' end, r.taken_at, timestamptz '2026-01-01'),
  avg(r.temperature)::real, avg(r.air_humidity)::real, avg(r.soil_moisture)::real, avg(r.lux)::real, avg(r.water_level)::real, avg(r.probe_temperature)::real, max(r.rain::int)::real
  from public.sensor_readings r where r.device_id=p_device and not r.is_test and r.taken_at>now()-make_interval(hours=>least(p_hours,168)) group by 1 order by 1 $$;
revoke all on function public.sensor_series(uuid,int) from public, anon;
grant execute on function public.sensor_series(uuid,int) to authenticated;
