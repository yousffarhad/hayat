// HAYAT SMART SENSORS: a tab inside the teacher garden. Real and test readings are always labelled.
(()=>{
const H=window.HG; if(!H)return;
let S={dev:[],last:{},alerts:[],links:[],cal:{},series:[]}, pick=null, metric='soil_moisture', hours=24, newKey=null;
const M={temperature:['حرارة الجو','Air temp','°C','🌡️'],air_humidity:['رطوبة الجو','Air humidity','%','💨'],soil_moisture:['رطوبة التربة','Soil moisture','%','🌱'],lux:['الإضاءة','Light',' lux','☀️'],water_level:['مستوى الماء','Water level','%','🚰'],ph:['حموضة التربة pH','Soil pH','','🧪']};
const AL={soil_dry:['التربة جافة بآخر 3 قراءات، افحصها واسقِ إذا يلزم.','Soil dry in the last 3 readings. Check it and water if needed.'],temp_high:['حرارة عالية، ظلّل النبات.','High temperature, shade the plants.'],temp_low:['برد شديد، احمِ النبات.','Very cold, protect the plants.'],water_low:['ماء الخزان قليل.','Water tank is low.']};
const online=d=>d.last_seen&&Date.now()-new Date(d.last_seen)<9e5;
const when=s=>s?new Date(s).toLocaleString(t('ar-IQ','en-GB'),{dateStyle:'short',timeStyle:'short'}):'—';
const alertText=a=>a.kind.startsWith('fault_')?t('عطل بالحساس أو التوصيل: ','Sensor or wiring fault: ')+a.kind.slice(6):t(...(AL[a.kind]||[a.kind,a.kind]));
const num=v=>v==null?'—':Math.round(v*10)/10;

async function load(){const g=H.cur().id,q='garden_id=eq.'+g,T=H.cur().role==='teacher';
 const [dev,alerts,links,cal]=await Promise.all([H.rest(`sensor_devices?${q}&order=created_at`),H.rest(`sensor_alerts?${q}&resolved_at=is.null&order=created_at.desc`),H.rest(`sensor_plant_links?${q}`),T?H.rest(`sensor_calibrations?${q}`):[]]);
 const last={};await Promise.all(dev.map(async d=>{const r=await H.rest(`sensor_readings?device_id=eq.${d.id}&order=is_test,taken_at.desc&limit=1`);last[d.id]=r[0]}));
 if(!dev.some(d=>d.id===pick))pick=dev[0]?.id||null;
 const [series,log]=pick?await Promise.all([H.rest('rpc/sensor_series',{method:'POST',body:{p_device:pick,p_hours:hours}}),H.rest(`sensor_readings?device_id=eq.${pick}&order=taken_at.desc&limit=20`)]):[[],[]];
 S={dev,alerts,links,cal:Object.fromEntries(cal.map(c=>[c.device_id,c])),last,series,log,at:Date.now()}}

function chart(){const real=S.series.some(x=>!x.is_test&&x[metric]!=null),pts=S.series.filter(x=>x[metric]!=null&&x.is_test===!real).map(x=>[new Date(x.bucket).getTime(),x[metric]]);
 if(!pts.length)return `<small>${t('ماكو قراءات بهذي الفترة.','No readings in this period.')}</small>`;
 const ys=pts.map(p=>p[1]),lo=Math.min(...ys),hi=Math.max(...ys),end=Date.now(),start=end-hours*36e5,x=v=>8+(v-start)/(end-start)*304,y=v=>110-(hi===lo?50:(v-lo)/(hi-lo)*95);
 return `${real?'':`<b>🧪 ${t('بيانات تجريبية وليست حقيقية','TEST data, not real')}</b>`}<svg viewBox="0 0 320 120" style="width:100%;direction:ltr"><polyline fill="none" stroke="#e7c873" stroke-width="2.5" points="${pts.map(p=>x(p[0])+','+y(p[1])).join(' ')}"/>${pts.map(p=>`<circle cx="${x(p[0])}" cy="${y(p[1])}" r="2.5" fill="#8fe0a0"/>`).join('')}</svg><small>${t('الأدنى','Min')} ${num(lo)} · ${t('الأعلى','Max')} ${num(hi)} ${M[metric][2]}</small>`}

H.views.sensors=T=>{const D=H.data(),name=id=>esc(S.dev.find(d=>d.id===id)?.name||'');
 const key=newKey?`<div class="g"><b>${t('انسخهم هسه، المفتاح ما يظهر مرة ثانية','Copy now, the key is shown only once')}</b><br><small>Device ID</small><div dir="ltr" style="user-select:all;word-break:break-all">${newKey.id}</div><small>Device key</small><div dir="ltr" style="user-select:all;word-break:break-all">${newKey.key}</div><button data-s="hidekey">${t('تم النسخ','Copied')}</button></div>`:'';
 const head=`<div class="stats"><div class="g"><b>${S.dev.filter(online).length}/${S.dev.length}</b><small>${t('أجهزة متصلة','Online')}</small></div><div class="g"><b>${S.alerts.length+S.dev.filter(d=>d.last_seen&&!online(d)).length}</b><small>${t('تنبيهات','Alerts')}</small></div></div>`;
 const alerts=S.alerts.map(a=>`<div class="g" style="border-color:#e7a04b">⚠️ <b>${name(a.device_id)}</b>: ${alertText(a)}<br><small>${when(a.created_at)}</small></div>`).join('')+S.dev.filter(d=>d.last_seen&&!online(d)).map(d=>`<div class="g" style="border-color:#e76b4b">📡 <b>${esc(d.name)}</b>: ${t('انقطع الاتصال','Connection lost')}<br><small>${when(d.last_seen)}</small></div>`).join('');
 const cards=S.dev.map(d=>{const r=S.last[d.id],c=S.cal[d.id]||{},link=S.links.find(l=>l.device_id===d.id&&l.sensor==='all');
  return `<div class="g"><b>${online(d)?'🟢':'⚪'} ${esc(d.name)}</b> <small>${esc(d.zone)}</small><br><small>${d.last_seen?(online(d)?t('متصل','Online'):t('غير متصل','Offline')):t('لم يتصل أبداً','Never connected')} · ${t('آخر قراءة','Last reading')}: ${when(r?.taken_at)}</small>${r?.is_test?`<br><b>🧪 ${t('القيم تجريبية وليست من حساس','TEST values, not from a sensor')}</b>`:''}
  <div class="tiles" style="margin:8px 0">${Object.entries(M).map(([k,m])=>`<div class="g" style="margin:0">${m[3]} <b>${num(r?.[k])}</b>${r?.[k]!=null?m[2]:''}<br><small>${t(m[0],m[1])}</small></div>`).join('')}<div class="g" style="margin:0">🌧️ <b>${r?.rain==null?'—':r.rain?t('مطر','Rain'):t('جاف','Dry')}</b></div></div>
  <small>${t('النبتة','Plant')}: ${esc(D.plants.find(p=>p.id===link?.plant_id)?.name||'—')}</small>
  ${T?`<select data-link="${d.id}"><option value="">${t('اربط بنبتة','Link to a plant')}</option>${D.plants.map(p=>`<option value="${p.id}" ${p.id===link?.plant_id?'selected':''}>${esc(p.name)}</option>`).join('')}</select>
  <details><summary>${t('الإعدادات والمعايرة','Settings and calibration')}</summary><form data-sf="edit" data-id="${d.id}"><input name="name" value="${esc(d.name)}" required maxlength="60"><input name="zone" value="${esc(d.zone)}" placeholder="${t('المنطقة','Zone')}" maxlength="60"><label><input type="checkbox" name="vis" style="width:auto" ${d.students_visible?'checked':''}> ${t('الطلاب يشوفون القراءات','Students can see readings')}</label>
  <small>${t('آخر قيم خام','Latest raw values')}: <span dir="ltr">${esc(JSON.stringify(r?.raw||{}))}</span></small>
  ${[['soil_dry','تربة جافة','Soil dry'],['soil_wet','تربة مغمورة','Soil wet'],['water_empty','خزان فارغ','Tank empty'],['water_full','خزان ممتلئ','Tank full'],['rain_threshold','حد المطر','Rain threshold'],['ph_raw4','محلول pH 4','pH 4 buffer'],['ph_raw7','محلول pH 7','pH 7 buffer']].map(x=>`<input name="${x[0]}" type="number" min="0" max="4095" placeholder="${t(x[1],x[2])}" value="${c[x[0]]??''}">`).join('')}<button>${t('حفظ','Save')}</button></form>
  <div class="row"><button data-s="task" data-id="${d.id}">${t('مهمة متابعة للطلاب','Student monitoring task')}</button><button data-s="test" data-id="${d.id}">🧪 ${t('قراءة تجريبية','Test reading')}</button><button data-s="cleartest" data-id="${d.id}">${t('مسح التجريبية','Clear test data')}</button><button data-s="del" data-id="${d.id}">${t('حذف الجهاز','Delete device')}</button></div></details>`:''}</div>`}).join('');
 const graph=S.dev.length?`<div class="g"><select data-pick>${S.dev.map(d=>`<option value="${d.id}" ${d.id===pick?'selected':''}>${esc(d.name)}</option>`).join('')}</select><select data-metric>${Object.entries(M).map(([k,m])=>`<option value="${k}" ${k===metric?'selected':''}>${t(m[0],m[1])}</option>`).join('')}</select><div class="row"><button data-s="day" class="${hours===24?'on':''}">${hours===24?'● ':''}${t('يومي','Daily')}</button><button data-s="week">${hours===168?'● ':''}${t('أسبوعي','Weekly')}</button></div>${chart()}</div>
 <div class="g"><b>${t('سجل القراءات','Reading log')}</b><br>${(S.log||[]).map(r=>`<small>${r.is_test?'🧪 ':''}${when(r.taken_at)} · ${num(r.temperature)}°C · ${t('تربة','soil')} ${num(r.soil_moisture)}% · ${num(r.lux)} lux</small>`).join('<br>')||'—'}</div>`:`<div class="g">${t('ماكو أجهزة مسجلة.','No devices registered.')}</div>`;
 const add=T?`<form class="g" data-sf="add"><b>${t('أضف جهاز ESP32','Add an ESP32 device')}</b><input name="name" placeholder="${t('اسم الجهاز','Device name')}" required maxlength="60"><input name="zone" placeholder="${t('المنطقة','Zone')}" maxlength="60"><button>${t('تسجيل','Register')}</button></form>`:'';
 return key+head+alerts+cards+graph+add};

H.onLoad.push(load);
const redo=fn=>H.run(async()=>{await fn?.();await load()});
document.addEventListener('click',e=>{const b=e.target.closest('[data-s]');if(!b)return;const {s,id}=b.dataset,rpc=(n,body)=>H.rest('rpc/'+n,{method:'POST',body});
 if(s==='hidekey'){newKey=null;return render()}
 if(s==='day'||s==='week'){hours=s==='day'?24:168;return redo()}
 if((s==='del'||s==='cleartest')&&!b.dataset.sure){b.dataset.sure=1;b.textContent=t('اضغط للتأكيد','Tap to confirm');return}
 if(s==='test')redo(()=>rpc('add_test_reading',{p_device:id}));
 if(s==='cleartest')redo(()=>H.rest(`sensor_readings?device_id=eq.${id}&is_test=eq.true`,{method:'DELETE'}));
 if(s==='del')redo(()=>H.rest('sensor_devices?id=eq.'+id,{method:'DELETE'}));
 if(s==='task')H.run(async()=>{const d=S.dev.find(x=>x.id===id);await H.rest('garden_tasks',{method:'POST',body:{garden_id:H.cur().id,title:(t('متابعة حساس: ','Monitor sensor: ')+d.name).slice(0,120),details:t('سجّل القراءات وملاحظتك عن النبتة، تحت إشراف المدرّس.','Note the readings and what you see on the plant, with your teacher.')},prefer:'return=minimal'});await H.reload()})});
document.addEventListener('change',e=>{const el=e.target,d=el.dataset||{};
 if('pick'in d){pick=el.value;return redo()}
 if('metric'in d){metric=el.value;return render()}
 if(d.link)redo(async()=>{const f=`sensor_plant_links?device_id=eq.${d.link}&sensor=eq.all`;await H.rest(f,{method:'DELETE'});if(el.value)await H.rest('sensor_plant_links',{method:'POST',body:{device_id:d.link,garden_id:H.cur().id,sensor:'all',plant_id:el.value}})})});
document.addEventListener('submit',e=>{const f=e.target,k=f.dataset.sf;if(!k)return;e.preventDefault();const v=Object.fromEntries(new FormData(f)),id=f.dataset.id,g=H.cur().id;
 if(k==='add')redo(async()=>{newKey=await H.rest('rpc/register_sensor_device',{method:'POST',body:{p_garden:g,p_name:v.name,p_zone:v.zone}})});
 if(k==='edit')redo(async()=>{await H.rest('sensor_devices?id=eq.'+id,{method:'PATCH',body:{name:v.name,zone:v.zone,students_visible:'vis'in v}});
  const c={device_id:id,garden_id:g};for(const n of ['soil_dry','soil_wet','water_empty','water_full','rain_threshold','ph_raw4','ph_raw7'])c[n]=v[n]===''?null:+v[n];
  await H.rest('sensor_calibrations?on_conflict=device_id',{method:'POST',body:c,prefer:'resolution=merge-duplicates'})})});
// refresh every minute while the page is open and nobody is typing
setInterval(()=>{if(tab==='garden'&&H.cur()&&H.sub()==='sensors'&&!document.hidden&&!/INPUT|SELECT|TEXTAREA/.test(document.activeElement?.tagName)&&!document.querySelector('details[open]'))redo()},60000);
render();
})();
