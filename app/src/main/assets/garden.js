// Smart Teacher Garden. Uses Supabase Auth, REST, Storage and the garden-ai function.
// The publishable key is public by design: access is enforced by RLS in the database.
(()=>{
const URL_='https://yehamzdvpvlucblabcgz.supabase.co', KEY='sb_publishable_zGXYakTL8Tr3Pi2lcBqaAQ_9aT6OFrq';
let ses=load('gses',null), gardens=null, cur=null, D=null, sub='plants', msg='', wait=false, chatG=[], pics={};

let refreshing=null;
function refresh(){return refreshing||=doRefresh().finally(()=>{refreshing=null})}
async function doRefresh(){const r=await fetch(URL_+'/auth/v1/token?grant_type=refresh_token',{method:'POST',headers:{apikey:KEY,'Content-Type':'application/json'},body:JSON.stringify({refresh_token:ses.refresh_token})});
  if(!r.ok){if(r.status<500){setSes(null)}throw new Error('session')}setSes(await r.json())}
function setSes(s){ses=s&&{access_token:s.access_token,refresh_token:s.refresh_token,expires_at:s.expires_at||Math.floor(Date.now()/1000)+s.expires_in,user:{id:s.user.id,email:s.user.email}};save('gses',ses);if(!ses){gardens=cur=D=null;chatG=[];pics={}}}
async function api(path,{method='GET',body,raw,type,prefer}={}){
  if(ses&&ses.expires_at<Date.now()/1000+60)await refresh();
  const h={apikey:KEY};if(ses)h.Authorization='Bearer '+ses.access_token;
  if(body!==undefined)h['Content-Type']=type||'application/json';if(prefer)h.Prefer=prefer;
  const r=await fetch(URL_+path,{method,headers:h,body:body===undefined?undefined:type?body:JSON.stringify(body)});
  if(!r.ok){const b=await r.json().catch(()=>({})),e=new Error(b.msg||b.message||r.status);e.status=r.status;e.code=b.error_code;throw e}
  if(raw)return r.blob();const x=await r.text();return x?JSON.parse(x):null}
const rest=(p,o)=>api('/rest/v1/'+p,o);
const insert=(tb,row)=>rest(tb,{method:'POST',body:row,prefer:'return=minimal'});

const fail=e=>{const m=String(e.message);
  if(m==='session')return t('انتهت الجلسة، سجل دخول من جديد.','Session expired, sign in again.');
  if(/bad code/.test(m))return t('رمز الانضمام غير صحيح.','Wrong join code.');
  if(/fetch/i.test(m))return t('ماكو اتصال بالإنترنت.','No internet connection.');
  return t('ما نجحت العملية: ','Failed: ')+m};
async function run(fn){if(wait)return;wait=true;msg='';try{await fn()}catch(e){msg=fail(e)}wait=false;render()}

const PERSONAL='__sensors__';
async function loadGardens(){const [g,m]=await Promise.all([rest('school_gardens?select=*&order=created_at'),rest('garden_members?select=garden_id,role&user_id=eq.'+ses.user.id)]);
  gardens=g.map(x=>({...x,role:m.find(y=>y.garden_id===x.id)?.role||'student'}))}
async function loadGarden(){const q=`garden_id=eq.${cur.id}`,T=cur.role==='teacher';
  const [plants,tasks,acts,obs,members,code]=await Promise.all([rest(`garden_plants?${q}&order=planted_on`),rest(`garden_tasks?${q}&order=done,due.asc.nullslast`),rest(`garden_activities?${q}&order=created_at.desc&limit=500`),rest(`garden_observations?${q}&order=created_at.desc&limit=60`),rest(`garden_members?${q}&order=joined_at`),T?rest(`garden_codes?${q}`):[]]);
  D={plants,tasks,acts,obs,members,code:code[0]?.code};
  for(const f of window.HG.onLoad)await f();
  await Promise.all(obs.slice(0,20).filter(o=>o.photo_path&&!pics[o.photo_path]).map(async o=>{try{pics[o.photo_path]=URL.createObjectURL(await api('/storage/v1/object/authenticated/garden-photos/'+o.photo_path,{raw:true}))}catch{}}))}

const needs=p=>p.status!=='healthy'||!p.last_watered||(new Date(today())-new Date(p.last_watered))/864e5>=p.water_every;
const who=id=>esc(D.members.find(m=>m.user_id===id)?.display_name||(id===ses.user.id?t('أنا','Me'):t('عضو','Member')));
const pname=id=>esc(D.plants.find(p=>p.id===id)?.name||'');
const hay=p=>{const k=norm(p.species||p.name);return P.findIndex(x=>[x.ar,x.en,x.sci].some(n=>norm(n)===k))};
const day=s=>new Date(s).toLocaleDateString(t('ar-IQ','en-GB'));
const opts=()=>D.plants.map(p=>`<option value="${p.id}">${esc(p.name)}</option>`).join('');
const inp=(n,ph,extra='')=>`<input name="${n}" placeholder="${ph}" ${extra}>`;
const ST=()=>({healthy:t('سليمة','Healthy'),watch:t('تحتاج متابعة','Watch'),sick:t('مريضة','Sick')});
const KIND=()=>({watering:t('ري','Watering'),planting:t('زراعة','Planting'),care:t('عناية','Care'),task:t('مهمة','Task')});

const views={
plants(T){return (T?`<form class="g" data-f="plant">${inp('name',t('اسم النبتة','Plant name'),'required maxlength="80"')}${inp('species',t('النوع من قاعدة حياة (اختياري)','Species from HAYAT (optional)'),'list="spl" maxlength="100"')}<datalist id="spl">${P.map(p=>`<option value="${esc(t(p.ar,p.en))}">`).join('')}</datalist><small>${t('تاريخ الزراعة','Planted on')}</small>${inp('planted','', `type="date" value="${today()}" required`)}${inp('every',t('الري كل كم يوم','Water every N days'),'type="number" min="1" max="90" value="3" required')}<button>${t('إضافة نبتة','Add plant')}</button></form>`:'')+
 (D.plants.map(p=>{const i=hay(p);return `<div class="g"><b>${esc(p.name)}</b> <small>${esc(p.species)}</small><br><small>${t('انزرعت','Planted')} ${day(p.planted_on)} · ${t('آخر ري','Watered')} ${p.last_watered?day(p.last_watered):'—'}</small><br>${needs(p)?'⚠️':'✅'} ${ST()[p.status]}${T?`<select data-status="${p.id}">${Object.entries(ST()).map(([k,v])=>`<option value="${k}" ${k===p.status?'selected':''}>${v}</option>`).join('')}</select>`:''}<div class="row"><button data-a="water" data-id="${p.id}">💧 ${t('سقيتها','Watered')}</button><button data-a="care" data-id="${p.id}">🌿 ${t('اعتنيت بها','Cared')}</button>${i>=0?`<button data-go="ency" data-p="${i}">📖 ${t('معلوماتها','Info')}</button>`:''}${T?`<button data-a="delplant" data-id="${p.id}">${t('حذف','Delete')}</button>`:''}</div></div>`}).join('')||`<div class="g">${t('ماكو نباتات بعد.','No plants yet.')}</div>`)},
tasks(T){return (T?`<form class="g" data-f="task">${inp('title',t('عنوان المهمة','Task title'),'required maxlength="120"')}${inp('details',t('التفاصيل','Details'),'maxlength="1000"')}<select name="plant"><option value="">${t('بدون نبتة محددة','No specific plant')}</option>${opts()}</select>${inp('due','','type="date"')}<button>${t('إنشاء مهمة','Create task')}</button></form>`:'')+
 (D.tasks.map(k=>{const by=D.acts.filter(a=>a.task_id===k.id),mine=by.some(a=>a.user_id===ses.user.id);return `<div class="g"><b>${k.done?'✅ ':''}${esc(k.title)}</b><br><small>${esc(k.details)} ${pname(k.plant_id)} ${k.due?'· '+day(k.due):''}</small>${by.length?`<br><small>${t('أنجزها: ','Done by: ')}${[...new Set(by.map(a=>who(a.user_id)))].join('، ')}</small>`:''}<div class="row">${!k.done&&!mine?`<button data-a="did" data-id="${k.id}">${t('أنجزتها','I did it')}</button>`:''}${T?`<button data-a="close" data-id="${k.id}">${k.done?t('إعادة فتح','Reopen'):t('إغلاق المهمة','Close task')}</button><button data-a="deltask" data-id="${k.id}">${t('حذف','Delete')}</button>`:''}</div></div>`}).join('')||`<div class="g">${t('ماكو مهام.','No tasks.')}</div>`)},
growth(){return (D.plants.length?`<form class="g" data-f="obs"><select name="plant" required>${opts()}</select>${inp('note',t('ملاحظتك','Your note'),'maxlength="1000"')}${inp('height',t('الطول بالسنتمتر (اختياري)','Height in cm (optional)'),'type="number" min="0" max="5000" step="0.1"')}<input name="photo" type="file" accept="image/*"><button>${t('تسجيل الملاحظة','Save observation')}</button></form>`:`<div class="g">${t('تضاف الملاحظات بعد إضافة نبتة.','Add a plant first.')}</div>`)+
 D.obs.map(o=>`<div class="g">${pics[o.photo_path]?`<img src="${pics[o.photo_path]}" alt="" style="width:100%;border-radius:14px">`:''}<b>${pname(o.plant_id)}</b> ${o.height_cm!=null?`· ${o.height_cm} cm`:''}<br>${esc(o.note)}<br><small>${who(o.user_id)} · ${day(o.created_at)}</small></div>`).join('')},
stats(){const n=D.plants.length,open=D.tasks.filter(k=>!k.done).length,wk=Array(8).fill(0);D.acts.forEach(a=>{const w=Math.floor((Date.now()-new Date(a.created_at))/6048e5);if(w<8)wk[7-w]++});const mx=Math.max(1,...wk);
 const growth=D.plants.map(p=>{const h=D.obs.filter(o=>o.plant_id===p.id&&o.height_cm!=null).reverse();return h.length?`<div class="g">${esc(p.name)}: ${h.map(o=>o.height_cm).slice(-6).join(' ← ')} cm</div>`:''}).join('');
 return `<div class="stats"><div class="g"><b>${n}</b><small>${t('نباتات','Plants')}</small></div><div class="g"><b>${D.plants.filter(needs).length}</b><small>${t('تحتاج متابعة','Need care')}</small></div></div><div class="stats"><div class="g"><b>${D.acts.length}</b><small>${t('أنشطة منجزة','Activities')}</small></div><div class="g"><b>${open}</b><small>${t('مهام متبقية','Open tasks')}</small></div></div>
 <div class="g"><b>${t('النشاط آخر 8 أسابيع','Activity, last 8 weeks')}</b><div style="display:flex;align-items:flex-end;gap:6px;height:110px;direction:ltr">${wk.map(v=>`<div style="flex:1;text-align:center"><small>${v}</small><div style="height:${v/mx*70+3}px;background:linear-gradient(#e7c873,#3f8f5a);border-radius:6px"></div></div>`).join('')}</div></div>${growth}
 <div class="g"><b>${t('سجل الري والعناية','Care log')}</b><br>${D.acts.slice(0,30).map(a=>`<small>${day(a.created_at)} · ${who(a.user_id)} · ${KIND()[a.kind]} ${pname(a.plant_id)}</small>`).join('<br>')}</div>`},
learn(){return [['💧','الري','Watering','افحص التربة بإصبعك قبل الري. اسقِ صباحاً أو مساءً، ولا تترك الماء راكداً.','Feel the soil first. Water early or late and avoid standing water.'],['☀️','الضوء','Light','أغلب الخضروات تحتاج حوالي 6 ساعات شمس.','Most vegetables need about 6 hours of sun.'],['🌱','الزراعة','Sowing','ازرع البذرة بعمق يقارب ضعف أو ثلاثة أضعاف حجمها.','Sow a seed about two to three times as deep as its size.'],['🧤','السلامة','Safety','البس قفازات، واغسل يديك، ولا تتذوق أي نبتة بدون إذن المدرّس.','Wear gloves, wash hands, and never taste a plant without your teacher.'],['🐛','المراقبة','Observing','افحص أسفل الأوراق، وسجّل أي تغيير بالصور.','Check under leaves and photograph any change.']].map(x=>`<div class="g">${x[0]} <b>${t(x[1],x[2])}</b><br>${t(x[3],x[4])}</div>`).join('')},
ai(){return `<div class="g"><small>${t('للمدرّس فقط. إرشادات وليست تشخيصاً مؤكداً. الأسئلة والصور تنرسل إلى Google، فلا ترسل صور الطلاب.','Teacher only. Guidance, not a confirmed diagnosis. Questions and photos go to Google, so do not send pictures of students.')}</small><div class="row">${[['اقترح نباتات مناسبة لحديقة مدرسة بالعراق بهذا الموسم','Suggest plants for an Iraqi school garden this season'],['شنو إرشادات الري والعناية لنباتات حديقتي؟','Watering and care advice for my plants'],['اقترح نشاط زراعي تعليمي للطلاب','Suggest a gardening lesson for students'],['أعطني ملخص اليوم لحالة الحديقة من الحساسات','Give me today\'s garden summary from the sensors'],['اشرح التنبيهات الحالية وشنو أسوي','Explain the open alerts and what to do']].map(x=>`<button data-a="preset" data-q="${t(x[0],x[1])}">${t(x[0],x[1])}</button>`).join('')}</div></div>${chatG.map(c=>`<div class="g msg ${c.me?'me':''}">${esc(c.text)}</div>`).join('')}<form class="g" data-f="ai"><textarea name="q" rows="3" maxlength="2000" required placeholder="${t('اسأل عن حديقتك','Ask about your garden')}"></textarea><input name="photo" type="file" accept="image/*"><button ${wait?'disabled':''}>${wait?t('يحلل…','Thinking…'):t('إرسال','Send')}</button></form>`},
members(){return `<div class="g">${t('رمز انضمام الطلاب','Student join code')}<h2 dir="ltr" style="user-select:all">${D.code||''}</h2><small>${t('أعطه لطلابك فقط.','Share it with your students only.')}</small></div>`+D.members.map(m=>`<div class="g">${m.role==='teacher'?'🧑‍🏫':'🧑‍🎓'} ${esc(m.display_name)}${m.role==='student'?` <button data-a="kick" data-id="${m.user_id}">${t('إزالة','Remove')}</button>`:''}</div>`).join('')}
};

V.garden=()=>{const title=sec(t('حديقة المدرّس الذكية','Smart Teacher Garden')),note=msg?`<div class="g">⚠️ ${esc(msg)}</div>`:'',busyNote=wait?`<div class="g"><small>${t('لحظة…','Loading…')}</small></div>`:'';
 if(window.claude)return title+`<div class="g">${t('هذه الميزة تشتغل داخل تطبيق الأندرويد، لأن صفحة المعاينة هنا ما تسمح بالاتصال بالسيرفر.','This feature works in the Android app. This preview page cannot reach the server.')}</div>`;
 if(!ses)return title+note+(window.HG.signIn?.()||'');
 if(!gardens){if(!wait&&!msg)setTimeout(()=>run(loadGardens));return title+note+busyNote+`<button data-a="reload">${t('تحديث','Refresh')}</button> <button data-a="out">${t('خروج','Sign out')}</button>`}
 if(!cur||cur.school===PERSONAL)return title+note+gardens.filter(g=>g.school!==PERSONAL).map(g=>`<div class="g" data-a="open" data-id="${g.id}" role="button"><b>🏫 ${esc(g.name)}</b><br><small>${esc(g.school)} · ${g.role==='teacher'?t('مدرّس','Teacher'):t('طالب','Student')}</small></div>`).join('')+
  `<form class="g" data-f="join"><b>${t('انضم كطالب','Join as a student')}</b>${inp('code',t('رمز الانضمام','Join code'),'required dir="ltr"')}${inp('me',t('اسمك الأول','Your first name'),'required maxlength="60"')}<button>${t('انضمام','Join')}</button></form><form class="g" data-f="new"><b>${t('مدرّس؟ أنشئ حديقة','Teacher? Create a garden')}</b>${inp('name',t('اسم الحديقة','Garden name'),'required maxlength="80"')}${inp('school',t('اسم المدرسة','School'),'maxlength="120"')}${inp('me',t('اسمك','Your name'),'required maxlength="60"')}<button>${t('إنشاء','Create')}</button></form><small>${esc(ses.user.email)}</small> <button data-a="out">${t('خروج','Sign out')}</button>`;
 const T=cur.role==='teacher';
 const tabs=[['plants','النباتات','Plants'],['tasks','المهام','Tasks'],['growth','النمو والصور','Growth'],['stats','الإحصائيات','Stats'],['learn','التعلم','Learn'],...(T?[['ai','المساعد','Assistant'],['members','الأعضاء','Members']]:[])];
 return `<div class="row"><button data-a="back">${t('حدائقي','My gardens')}</button><button data-a="reload">${t('تحديث','Refresh')}</button></div><h2>🏫 ${esc(cur.name)}</h2><div class="chips">${tabs.map(x=>`<button data-a="sub" data-id="${x[0]}" class="${sub===x[0]?'on':''}">${t(x[1],x[2])}</button>`).join('')}</div>${note}${busyNote}${D?views[sub](T):''}`};

// ---- standalone sensors section ----
// Devices belong to a "space": a private one made for the user, or a school garden they are a member of.
let spaceId=null;
async function openSpace(id){cur=gardens.find(g=>g.id===id);D=null;spaceId=id;sub='plants';await loadGarden()}
async function startSensors(){await loadGardens();let g=gardens.find(x=>x.id===spaceId);
  if(!g){const used=(await rest('sensor_devices?select=garden_id')).map(x=>x.garden_id);g=gardens.find(x=>used.includes(x.id))||gardens.find(x=>x.school===PERSONAL)}
  if(g)await openSpace(g.id)}
let started=null;
V.sensors=()=>{const hero=`<div class="shero"><i></i><i></i><i></i><span>📡</span><div><h2>HAYAT REAL SENSORS</h2><small>${t('قراءات حقيقية من أجهزة ESP32 فقط','Real readings from ESP32 devices only')}</small></div></div>`,
  note=msg?`<div class="g">⚠️ ${esc(msg)} <button data-sx="retry">${t('إعادة','Retry')}</button></div>`:'',loadingBox=`<div class="g"><small>${t('لحظة…','Loading…')}</small></div>`;
 if(window.claude)return hero+`<div class="g">${t('الحساسات تشتغل داخل تطبيق الأندرويد.','Sensors work in the Android app.')}</div>`;
 if(!ses){started=null;return hero+`<div class="g">${t('سجّل دخول حتى تربط أجهزتك.','Sign in to connect your devices.')}</div>`+(window.HG.signIn?.()||'')}
 if(started!==ses.user.id){if(!wait){started=ses.user.id;setTimeout(()=>run(startSensors))}return hero+loadingBox}
 if(wait&&(!cur||!D))return hero+loadingBox;
 if(!cur||!D)return hero+note+(msg?'':`<div class="g"><b>${t('ابدأ مساحة حساساتك','Start your sensor space')}</b><br><small>${t('مساحة خاصة بيك، ما تحتاج مدرسة ولا حديقة.','A private space, no school garden needed.')}</small></div><button class="wide-btn primary" data-sx="create">➕ ${t('ابدأ','Start')}</button>`);
 spaceId=cur.id;const T=cur.role==='teacher',mineSpace=cur.school===PERSONAL,others=gardens.filter(g=>g.school!==PERSONAL),own=gardens.find(g=>g.school===PERSONAL);
 const picker=others.length?`<div class="chips">${own?`<button data-sx="space" data-id="${own.id}" class="${mineSpace?'on':''}">🏡 ${t('حساساتي','Mine')}</button>`:`<button data-sx="create">🏡 ${t('مساحة خاصة','Private space')}</button>`}${others.map(g=>`<button data-sx="space" data-id="${g.id}" class="${cur.id===g.id?'on':''}">🏫 ${esc(g.name)}</button>`).join('')}</div>`:'';
 const plants=mineSpace?`<details class="g"><summary>🌱 ${t('نباتاتي المربوطة بالحساسات','Plants watched by sensors')} (${D.plants.length})</summary>${D.plants.map(p=>`<div class="arow"><span>${esc(p.name)}</span><button data-sx="delplant" data-id="${p.id}">${t('حذف','Delete')}</button></div>`).join('')}<form data-f="plant">${inp('name',t('اسم النبتة','Plant name'),'required maxlength="60"')}${inp('species',t('نوعها (اختياري)','Species (optional)'),'maxlength="80"')}<input name="planted" type="date" value="${today()}" required><input name="every" type="number" min="1" max="60" value="3" required><button>${t('إضافة نبتة','Add plant')}</button></form></details>`:'';
 return hero+note+picker+`<div data-space="${mineSpace?'own':'school'}">${views.sensors?views.sensors(T):''}${plants}</div>`};
document.addEventListener('click',e=>{const b=e.target.closest('[data-sx]');if(!b)return;const {sx,id}=b.dataset;
 if(sx==='retry'){started=null;msg='';return render()}
 if(sx==='space')return run(()=>openSpace(id));
 if(sx==='create')return run(async()=>{await loadGardens();let g=gardens.find(x=>x.school===PERSONAL);
   if(!g){const nid=await rest('rpc/create_garden',{method:'POST',body:{p_name:t('حساساتي','My sensors'),p_school:PERSONAL,p_display:(load('uname','')||t('أنا','Me')).slice(0,60)}});await loadGardens();g=gardens.find(x=>x.id===nid)}
   await openSpace(g.id)});
 if(sx==='delplant'){if(!b.dataset.sure){b.dataset.sure=1;b.textContent=t('اضغط للتأكيد','Tap to confirm');return}run(()=>after(rest('garden_plants?id=eq.'+id,{method:'DELETE'})))}});

window.HG={auth:{api,setSes,session:()=>ses,url:URL_,key:KEY},views,rest,run,onLoad:[],cur:()=>cur,data:()=>D,sub:()=>sub,want:s=>{sub=s},reload:loadGarden};
const after=async fn=>{await fn;await loadGarden()};
document.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(!b||tab!=='garden')return;const {a,id,q}=b.dataset;
 if(a==='sub'){sub=id;msg='';return render()}
 if(a==='back'){cur=D=null;msg='';chatG=[];return render()}
 if(a==='preset'){const f=document.querySelector('[data-f=ai] textarea');if(f)f.value=q;return}
 if(a==='out'){tab='account';return render()}
 if(a==='reload')return run(async()=>{await loadGardens();if(cur)await loadGarden()});
 if(a==='open')return run(async()=>{cur=gardens.find(g=>g.id===id);D=null;sub='plants';await loadGarden()});
 if(/^(del|kick)/.test(a)&&!b.dataset.sure){b.dataset.sure=1;b.textContent=t('اضغط للتأكيد','Tap to confirm');return}
 const g=cur.id,del=(tb,f)=>rest(`${tb}?${f}`,{method:'DELETE'}),patch=(tb,i,body)=>rest(`${tb}?id=eq.${i}`,{method:'PATCH',body});
 const act={water:()=>insert('garden_activities',{garden_id:g,plant_id:id,kind:'watering'}),
  care:()=>insert('garden_activities',{garden_id:g,plant_id:id,kind:'care'}),
  did:()=>insert('garden_activities',{garden_id:g,task_id:id,plant_id:D.tasks.find(k=>k.id===id).plant_id,kind:'task'}),
  close:()=>patch('garden_tasks',id,{done:!D.tasks.find(k=>k.id===id).done}),
  delplant:()=>del('garden_plants','id=eq.'+id),deltask:()=>del('garden_tasks','id=eq.'+id),
  kick:()=>del('garden_members',`garden_id=eq.${g}&user_id=eq.${id}`)}[a];
 if(act)run(()=>after(act()))});
document.addEventListener('change',e=>{const id=e.target.dataset?.status;if(id)run(()=>after(rest('garden_plants?id=eq.'+id,{method:'PATCH',body:{status:e.target.value}})))});
document.addEventListener('submit',e=>{e.preventDefault();const f=e.target,kind=f.dataset.f;if(!kind||wait)return;
 const v=Object.fromEntries(new FormData(f)),file=f.querySelector('input[type=file]')?.files[0],g=cur?.id;
 if(kind==='new'||kind==='join')return run(async()=>{const id=await rest('rpc/'+(kind==='new'?'create_garden':'join_garden'),{method:'POST',body:kind==='new'?{p_name:v.name,p_school:v.school,p_display:v.me}:{p_code:v.code,p_display:v.me}});await loadGardens();cur=gardens.find(x=>x.id===id);sub='plants';await loadGarden()});
 if(kind==='plant')return run(()=>after(insert('garden_plants',{garden_id:g,name:v.name,species:v.species,planted_on:v.planted,water_every:+v.every})));
 if(kind==='task')return run(()=>after(insert('garden_tasks',{garden_id:g,title:v.title,details:v.details,plant_id:v.plant||null,due:v.due||null})));
 if(kind==='obs')return run(async()=>{let photo_path=null;if(file){photo_path=`${g}/${ses.user.id}/${Date.now()}.jpg`;const bin=Uint8Array.from(atob(await b64(file)),c=>c.charCodeAt(0));await api('/storage/v1/object/garden-photos/'+photo_path,{method:'POST',body:bin,type:'image/jpeg'})}
   await after(insert('garden_observations',{garden_id:g,plant_id:v.plant,note:v.note,height_cm:v.height===''?null:+v.height,photo_path}))});
 if(kind==='ai'){const question=v.q.trim();if(!question)return;chatG.push({me:1,text:question+(file?' 📷':'')});const done=run(async()=>{
   const ids=new Set([...Array(24).keys(),...D.plants.map(hay).filter(i=>i>=0)]);
   const context=[...ids].map(i=>{const p=P[i];return `${p.en}: water ~${p.w}d, ${p.light}, ${p.temp}C. ${p.ne}`}).join('\n').slice(0,7900);
   try{const r=await api('/functions/v1/garden-ai',{method:'POST',body:{garden_id:g,question,context,image:file?await b64(file):undefined}});chatG.push({text:r.text})}
   catch(x){chatG.push({text:x.status===503?t('المساعد بعده ما مفعّل: لازم يضاف مفتاح Gemini بإعدادات Supabase.','Not switched on yet: the Gemini key must be added in Supabase.'):x.status===429?t('وصلت حد اليوم.','Daily limit reached.'):t('تعذر الحصول على جواب.','Could not get an answer.')})}});render();return done}
});

render();
})();
