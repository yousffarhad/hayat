// Writes supabase/seed/animals.json from the bundled data: node tools/seed-animals.js
const fs=require('fs'),A=require('../app/src/main/assets/animals-data.js');
const cat=([id,v],kind,i)=>({id,name_ar:v[0],name_en:v[1],emoji:v[2]||null,kind,sort:i});
const out={
 categories:[...Object.entries(A.cats).map((e,i)=>cat(e,'class',i)),...Object.entries(A.tags).map((e,i)=>cat(e,'group',i))],
 guides:Object.entries(A.guides).map(([id,g])=>({id,category_id:g.c,env_ar:g.env[0],env_en:g.env[1],care_ar:g.care[0],care_en:g.care[1],health_ar:g.health[0],health_en:g.health[1],repro_ar:g.repro[0],repro_en:g.repro[1]})),
 species:A.sp.map((s,i)=>({id:s.id,category_id:s.c,care_group:s.g,name_ar:s.ar,name_en:s.en,sci_name:s.sci,emoji:s.i,tags:s.tags,envs:s.envs,origin_ar:s.oa||null,origin_en:s.oe||null,diet_ar:s.diet?.[0]||null,diet_en:s.diet?.[1]||null,lifespan:s.life||null,desc_ar:s.da,desc_en:s.de,sort:i})),
 breeds:A.sp.flatMap(s=>s.breeds.map(b=>({species_id:s.id,name_ar:b[0],name_en:b[1]}))),
 images:A.sp.map(s=>({species_id:s.id,page_url:'https://en.wikipedia.org/wiki/'+encodeURIComponent(s.sci.replace(/ /g,'_')),source:'Wikipedia / Wikimedia Commons'}))};
fs.mkdirSync(__dirname+'/../supabase/seed',{recursive:true});fs.writeFileSync(__dirname+'/../supabase/seed/animals.json',JSON.stringify(out));
const bad=A.sp.filter(s=>!s.diet||!s.ar||!s.da||!s.de||!s.envs.every(e=>A.envs[e])||!s.tags.every(t=>A.tags[t])).map(s=>s.id),dup=k=>A.sp.length-new Set(A.sp.map(s=>s[k])).size;
console.log('species',out.species.length,'breeds',out.breeds.length,'guides',out.guides.length,'bytes',JSON.stringify(out).length,'bad',bad,'dupId',dup('id'),'dupSci',dup('sci'));
