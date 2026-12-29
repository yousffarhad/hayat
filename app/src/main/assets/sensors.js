// HAYAT REAL SENSORS. Only rows received from a registered ESP32 are shown (test rows are never requested).
(()=>{
const H=window.HG; if(!H)return;
// code: names, model, unit, ESP32 pin, readings column, chip icon
const TY={soil:['رطوبة التربة','Soil moisture','Capacitive V1.2','%','GPIO34','soil_moisture','🌱'],
 air:['حرارة ورطوبة الجو','Air temp and humidity','DHT22','°C','GPIO4','temperature','🌡️'],
 light:['شدة الإضاءة','Light','BH1750','lux','SDA21/SCL22','lux','☀️'],
 water:['مستوى المياه','Water level','Water Level','%','GPIO32','water_level','🚰'],
 rain:['المطر','Rain','Rain Sensor','','GPIO35','rain','🌧️'],
 probe:['حرارة المسبار','Probe temperature','DS18B20','°C','GPIO27','probe_temperature','🧪']};
const fault={air:'dht22',light:'bh1750',probe:'ds18b20',soil:'soil',water:'water',rain:'rain'};
const AL={soil_dry:['رطوبة التربة أقل من حد النبتة.','Soil moisture is below the plant limit.'],temp_high:['الحرارة أعلى من نطاق النبتة.','Temperature is above the plant range.'],temp_low:['الحرارة أقل من نطاق النبتة.','Temperature is below the plant range.'],light_low:['الإضاءة ضعيفة بالنهار.','Light is weak during the day.'],water_low:['مستوى المياه منخفض.','Water level is low.']};
let S={dev:[],rows:{},alerts:[],links:[],cal:{},th:[]}, open=null, series=[], hours=24, newKey=null;
const stale=d=>!d.last_seen||Date.now()-new Date(d.last_seen)>9e5;
const when=s=>s?new Date(s).toLocaleString(t('ar-IQ','en-GB'),{dateStyle:'short',timeStyle:'short'}):'—';
const num=v=>Math.round(v*10)/10;
const show=(k,v)=>k==='rain'?(v?t('يوجد مطر','Rain detected'):t('ماكو مطر','No rain')):num(v)+' '+TY[k][3];
const tag=(txt,c)=>`<span style="padding:2px 10px;border-radius:20px;font-size:.75rem;background:${c}33;border:1px solid ${c}">${txt}</span>`;

async function load(){const g=H.cur().id,q='garden_id=eq.'+g,T=H.cur().role==='teacher';
 const [dev,alerts,links,th,cal]=await Promise.all([H.rest(`sensor_devices?${q}&order=created_at`),H.rest(`sensor_alerts?${q}&resolved_at=is.null&order=created_at.desc`),H.rest(`sensor_plant_links?${q}`),H.rest(`sensor_thresholds?${q}`),T?H.rest(`sensor_calibrations?${q}`):[]]);
 const rows={};await Promise.all(dev.map(async d=>{rows[d.id]=await H.rest(`sensor_readings?device_id=eq.${d.id}&is_test=eq.false&order=taken_at.desc&limit=40`)}));
 S={dev,alerts,links,th,cal:Object.fromEntries(cal.map(c=>[c.device_id,c])),rows};
 if(open&&!dev.some(d=>d.id===open.d))open=null;
 if(open)series=await H.rest('rpc/sensor_series',{method:'POST',body:{p_device:open.d,p_hours:hours}})}

function state(d,k){const list=S.rows[d.id]||[],col=TY[k][5],r=list.find(x=>x[col]!=null);
 if(!d.channels.includes(k))return {s:t('لم تتم تهيئته','Not configured'),c:'#999999'};
 if(stale(d))return {r,s:t('غير متصل','Offline'),c:'#e76b4b'};
 if(list[0]?.raw?.faults?.includes(fault[k]))return {r,s:t('عطل بالحساس','Sensor fault'),c:'#e76b4b'};
 if(list[0]&&list[0][col]==null&&list[0].raw?.[k]!=null)return {r,s:t('يحتاج معايرة','Needs calibration'),c:'#e7a04b'};
 return {r,s:t('متصل','Online'),c:'#8fe0a0'}}

function chart(k){const col=TY[k][5],pts=series.filter(x=>x[col]!=null).map(x=>[new Date(x.bucket).getTime(),x[col]]);
 if(!pts.length)return `<small>${t('ماكو قراءات حقيقية بهذي الفترة.','No real readings in this period.')}</small>`;
 const ys=pts.map(p=>p[1]),lo=Math.min(...ys),hi=Math.max(...ys),start=Date.now()-hours*36e5,x=v=>8+Math.max(0,v-start)/(hours*36e5)*304,y=v=>110-(hi===lo?50:(v-lo)/(hi-lo)*95);
 return `<svg viewBox="0 0 320 120" style="width:100%;direction:ltr"><polyline fill="none" stroke="#e7c873" stroke-width="2.5" points="${pts.map(p=>x(p[0])+','+y(p[1])).join(' ')}"/>${pts.map(p=>`<circle cx="${x(p[0])}" cy="${y(p[1])}" r="2.5" fill="#8fe0a0"/>`).join('')}</svg><small>${t('الأدنى','Min')} ${num(lo)} · ${t('الأعلى','Max')} ${num(hi)} ${TY[k][3]}</small>`}

function card(d,k,T){const m=TY[k],v=state(d,k),D=H.data(),link=S.links.find(l=>l.device_id===d.id&&l.sensor===k),plant=D.plants.find(p=>p.id===link?.plant_id),on=open&&open.d===d.id&&open.k===k;
 const hist=(S.rows[d.id]||[]).filter(x=>x[m[5]]!=null).slice(0,10);
 return `<div class="g"><div style="display:flex;justify-content:space-between;gap:8px"><b>${m[6]} ${t(m[0],m[1])}</b>${tag(v.s,v.c)}</div><small>${m[2]} · ${esc(d.name)} · ${plant?esc(plant.name):esc(H.cur().name)}</small>
 <div style="font-size:1.6rem;color:#e7c873;margin:6px 0">${v.r?`<span>${show(k,v.r[m[5]])}</span>${k==='air'&&v.r.air_humidity!=null?` · ${num(v.r.air_humidity)}% ${t('رطوبة','RH')}`:''}`:`<span style="font-size:1rem">${v.c==='#e7a04b'?t('وصلت إشارة حقيقية، عاير الحساس حتى تظهر القيمة','Signal received. Calibrate to see the value'):'⏳ '+t('بانتظار توصيل الحساس','Waiting for the sensor to be connected')}</span>`}</div>
 <small>${t('آخر تحديث','Updated')}: ${when(v.r?.taken_at)}</small>
 ${T?`<select data-rlink="${d.id}" data-k="${k}"><option value="">${t('مربوط بالحديقة (اختر نبتة)','Linked to garden (pick a plant)')}</option>${D.plants.map(p=>`<option value="${p.id}" ${p.id===link?.plant_id?'selected':''}>${esc(p.name)}</option>`).join('')}</select>`:''}
 <button data-r="hist" data-id="${d.id}" data-k="${k}">📈 ${t('السجل والرسم','History')}</button>
 ${on?`<div class="row"><button data-r="day">${hours===24?'● ':''}${t('يوم','Day')}</button><button data-r="week">${hours===168?'● ':''}${t('أسبوع','Week')}</button></div>${chart(k)}<br>${hist.map(x=>`<small>${when(x.taken_at)} · ${show(k,x[m[5]])}</small>`).join('<br>')}`:''}</div>`}

H.views.sensors=T=>{const D=H.data(),name=id=>esc(S.dev.find(d=>d.id===id)?.name||'');
 const title=sec('HAYAT REAL SENSORS'),chips=Object.values(TY).map(m=>`<span style="display:inline-block;margin:3px">${m[6]} ${m[2]}</span>`).join('');
 const key=newKey?`<div class="g"><b>${t('انسخهم هسه، المفتاح ما يظهر مرة ثانية','Copy now, the key is shown only once')}</b><br><small>Device ID</small><div dir="ltr" style="user-select:all;word-break:break-all">${newKey.id}</div><small>Device key</small><div dir="ltr" style="user-select:all;word-break:break-all">${newKey.key}</div><button data-r="hidekey">${t('تم النسخ','Copied')}</button></div>`:'';
 const online=S.dev.filter(d=>!stale(d)).length;
 const head=`<div class="stats"><div class="g"><b>${S.dev.length}</b><small>${t('أجهزة','Devices')}</small></div><div class="g"><b>${online}</b><small>${t('متصلة','Online')}</small></div><div class="g"><b>${S.alerts.length+S.dev.filter(d=>d.last_seen&&stale(d)).length}</b><small>${t('تنبيهات','Alerts')}</small></div></div>`;
 const alerts=S.alerts.map(a=>`<div class="g" style="border-color:#e7a04b">⚠️ <b>${name(a.device_id)}</b>: ${a.kind.startsWith('fault_')?t('عطل بالحساس أو التوصيل: ','Sensor or wiring fault: ')+a.kind.slice(6):t(...(AL[a.kind]||[a.kind,a.kind]))}<br><small>${when(a.created_at)}</small></div>`).join('')+S.dev.filter(d=>d.last_seen&&stale(d)).map(d=>`<div class="g" style="border-color:#e76b4b">📡 <b>${esc(d.name)}</b>: ${t('انقطع اتصال الجهاز','Device connection lost')}<br><small>${when(d.last_seen)}</small></div>`).join('');
 const empty=S.dev.length?'':`<div class="g"><b>⏳ ${t('بانتظار توصيل الحساس','Waiting for the sensor to be connected')}</b><br><small>${t('سجّل جهاز ESP32 من الأسفل.','Register an ESP32 below.')}</small><br>${chips}</div>`;
 const devices=S.dev.map(d=>{const c=S.cal[d.id]||{},have=Object.keys(TY).filter(k=>d.channels.includes(k)),rest=Object.keys(TY).filter(k=>!d.channels.includes(k));
  return `<h3 class="sec">📟 ${esc(d.name)}</h3><div class="g"><small dir="ltr" style="word-break:break-all">ID: ${d.id}</small><br>${!d.last_seen?tag(t('بانتظار أول اتصال','Waiting for first contact'),'#999999'):stale(d)?tag(t('غير متصل','Offline'),'#e76b4b'):tag(t('متصل','Online'),'#8fe0a0')} <small>${esc(d.zone)} · ${when(d.last_seen)}</small></div>
  ${have.map(k=>card(d,k,T)).join('')}${rest.length?`<div class="g"><small>${t('لم تتم تهيئته','Not configured')}: ${rest.map(k=>TY[k][6]+' '+t(TY[k][0],TY[k][1])+' ('+TY[k][4]+')').join('، ')}</small></div>`:''}
  ${T?`<details class="g"><summary>${t('إعدادات الجهاز والمعايرة','Device settings and calibration')}</summary><form data-rf="edit" data-id="${d.id}"><input name="name" value="${esc(d.name)}" required maxlength="60"><input name="zone" value="${esc(d.zone)}" placeholder="${t('المنطقة','Zone')}" maxlength="60"><label><input type="checkbox" name="vis" style="width:auto" ${d.students_visible?'checked':''}> ${t('الطلاب يشوفون القراءات','Students can see readings')}</label><br><small>${t('آخر قيم خام','Latest raw values')}: <span dir="ltr">${esc(JSON.stringify(S.rows[d.id]?.[0]?.raw||{}))}</span></small>
  ${[['soil_dry','تربة جافة','Soil dry'],['soil_wet','تربة مغمورة','Soil wet'],['water_empty','خزان فارغ','Tank empty'],['water_full','خزان ممتلئ','Tank full'],['rain_threshold','حد المطر','Rain threshold']].map(x=>`<input name="${x[0]}" type="number" min="0" max="4095" placeholder="${t(x[1],x[2])}" value="${c[x[0]]??''}">`).join('')}<button>${t('حفظ','Save')}</button></form><div class="row"><button data-r="task" data-id="${d.id}">${t('مهمة متابعة للطلاب','Student monitoring task')}</button><button data-r="del" data-id="${d.id}">${t('حذف الجهاز','Delete device')}</button></div></details>`:''}`}).join('');
 const limits=T&&D.plants.length?`<details class="g"><summary>🎚️ ${t('حدود التنبيه حسب النبتة','Alert limits per plant')}</summary>${D.plants.map(p=>{const h=S.th.find(x=>x.plant_id===p.id)||{soil_min:25,temp_min:4,temp_max:42,lux_min:1000};
  return `<form data-rf="limit" data-id="${p.id}"><b>${esc(p.name)}</b> <small>${esc(p.species)}</small>${[['soil_min','أقل رطوبة تربة %','Min soil %'],['temp_min','أقل حرارة','Min temp'],['temp_max','أعلى حرارة','Max temp'],['lux_min','أقل إضاءة lux','Min lux']].map(f=>`<label><small>${t(f[1],f[2])}</small><input name="${f[0]}" type="number" step="0.5" value="${h[f[0]]}" required></label>`).join('')}<div class="row"><button name="m" value="preset">${t('اقتراح حسب نوع النبتة','Suggest by plant type')}</button><button name="m" value="save">${t('حفظ','Save')}</button></div></form>`}).join('')}</details>`:'';
 const add=T?`<form class="g" data-rf="add"><b>➕ ${t('تسجيل جهاز ESP32 جديد','Register a new ESP32')}</b><input name="name" placeholder="${t('اسم الجهاز','Device name')}" required maxlength="60"><input name="zone" placeholder="${t('المنطقة','Zone')}" maxlength="60"><button>${t('تسجيل','Register')}</button></form>`:'';
 return title+key+head+alerts+empty+devices+limits+add};

H.onLoad.push(load);
const redo=fn=>H.run(async()=>{await fn?.();await load()});
document.addEventListener('click',e=>{const b=e.target.closest('[data-r]');if(!b)return;const {r,id,k}=b.dataset;
 if(r==='hidekey'){newKey=null;return render()}
 if(r==='hist'){open=open&&open.d===id&&open.k===k?null:{d:id,k};series=[];return redo()}
 if(r==='day'||r==='week'){hours=r==='day'?24:168;return redo()}
 if(r==='del'){if(!b.dataset.sure){b.dataset.sure=1;b.textContent=t('اضغط للتأكيد','Tap to confirm');return}redo(()=>H.rest('sensor_devices?id=eq.'+id,{method:'DELETE'}))}
 if(r==='task')H.run(async()=>{const d=S.dev.find(x=>x.id===id);await H.rest('garden_tasks',{method:'POST',body:{garden_id:H.cur().id,title:(t('متابعة حساس: ','Monitor sensor: ')+d.name).slice(0,120),details:t('سجّل القراءات وملاحظتك عن النبتة، تحت إشراف المدرّس.','Note the readings and what you see on the plant, with your teacher.')},prefer:'return=minimal'});await H.reload()})});
document.addEventListener('change',e=>{const el=e.target,d=el.dataset||{};if(!d.rlink)return;
 redo(async()=>{await H.rest(`sensor_plant_links?device_id=eq.${d.rlink}&sensor=eq.${d.k}`,{method:'DELETE'});if(el.value)await H.rest('sensor_plant_links',{method:'POST',body:{device_id:d.rlink,garden_id:H.cur().id,sensor:d.k,plant_id:el.value}})})});
document.addEventListener('submit',e=>{const f=e.target,kind=f.dataset.rf;if(!kind)return;e.preventDefault();const v=Object.fromEntries(new FormData(f)),id=f.dataset.id,g=H.cur().id;
 if(kind==='add')return redo(async()=>{newKey=await H.rest('rpc/register_sensor_device',{method:'POST',body:{p_garden:g,p_name:v.name,p_zone:v.zone}})});
 if(kind==='limit'){if(e.submitter?.value==='preset'){const p=H.data().plants.find(x=>x.id===id),n=norm(p.species||p.name),c=P.find(x=>[x.ar,x.en,x.sci].some(z=>norm(z)===n))?.c;
   // starting points by plant group; the teacher should adjust them
   const pre={v:[35,10,35,5000],h:[30,8,35,4000],f:[30,5,42,8000],t:[20,0,45,8000],c:[10,8,45,5000],i:[30,15,32,800],o:[30,5,35,4000]}[c]||[25,4,42,1000];
   ['soil_min','temp_min','temp_max','lux_min'].forEach((x,i)=>f.elements[x].value=pre[i]);return}
  return redo(()=>H.rest('sensor_thresholds?on_conflict=plant_id',{method:'POST',body:{plant_id:id,garden_id:g,soil_min:+v.soil_min,temp_min:+v.temp_min,temp_max:+v.temp_max,lux_min:+v.lux_min},prefer:'resolution=merge-duplicates'}))}
 if(kind==='edit')redo(async()=>{await H.rest('sensor_devices?id=eq.'+id,{method:'PATCH',body:{name:v.name,zone:v.zone,students_visible:'vis'in v}});
  const c={device_id:id,garden_id:g};for(const n of ['soil_dry','soil_wet','water_empty','water_full','rain_threshold'])c[n]=v[n]===''?null:+v[n];
  await H.rest('sensor_calibrations?on_conflict=device_id',{method:'POST',body:c,prefer:'resolution=merge-duplicates'})})});
// automatic update while the page is open and nobody is typing
setInterval(()=>{if(tab==='garden'&&H.cur()&&H.sub()==='sensors'&&!document.hidden&&!/INPUT|SELECT|TEXTAREA/.test(document.activeElement?.tagName)&&!document.querySelector('#m details[open]'))redo()},30000);
render();
})();
