create extension http with schema extensions;
do $$
declare d jsonb; r extensions.http_response;
begin
  r := extensions.http_get('https://raw.githubusercontent.com/yousffarhad/hayat/bbd889feed753569f1f0504e46838c5dd662208c/supabase/seed/animals.json');
  if r.status <> 200 then raise exception 'seed download failed %', r.status; end if;
  d := r.content::jsonb;
  insert into public.animal_categories(id,name_ar,name_en,emoji,kind,sort) select id,name_ar,name_en,emoji,kind,sort from jsonb_populate_recordset(null::public.animal_categories, d->'categories');
  insert into public.animal_care_guides(id,category_id,env_ar,env_en,care_ar,care_en,health_ar,health_en,repro_ar,repro_en) select id,category_id,env_ar,env_en,care_ar,care_en,health_ar,health_en,repro_ar,repro_en from jsonb_populate_recordset(null::public.animal_care_guides, d->'guides');
  insert into public.animal_species(id,category_id,care_group,name_ar,name_en,sci_name,emoji,tags,envs,origin_ar,origin_en,diet_ar,diet_en,lifespan,desc_ar,desc_en,sort) select id,category_id,care_group,name_ar,name_en,sci_name,emoji,tags,envs,origin_ar,origin_en,diet_ar,diet_en,lifespan,desc_ar,desc_en,sort from jsonb_populate_recordset(null::public.animal_species, d->'species');
  insert into public.animal_breeds(species_id,name_ar,name_en) select species_id,name_ar,name_en from jsonb_populate_recordset(null::public.animal_breeds, d->'breeds');
  insert into public.animal_images(species_id,page_url,source) select species_id,page_url,source from jsonb_populate_recordset(null::public.animal_images, d->'images');
end $$;
drop extension http;
