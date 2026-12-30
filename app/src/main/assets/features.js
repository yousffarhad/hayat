// HAYAT features: notifications, plant check, smart watering, growth journal, animal reminders,
// community, badges and calculators.
(()=>{
const A=window.HG?.auth, uid=()=>A?.session()?.user.id, today_=()=>today();
let fv='hub', note='', busy=false;
const pic=(sci,ico,cls='')=>`<div class="ph ${cls}" data-wiki="${sci}"><span>${ico}</span></div>`;
const H8=[['notify','🔔','الإشعارات','Notifications','Coriandrum sativum'],['doctor','📷','فحص النبتة','Plant check','Solanum lycopersicum'],['smart','💧','السقي الذكي','Smart watering','Cucumis sativus'],['growth','📸','سجل النمو','Growth journal','Helianthus annuus'],
 ['reminders','🐄','تذكيرات الحيوانات','Animal reminders','Ovis aries'],['community','👥','مجتمع المزارعين','Farmers community','Olea europaea'],['badges','🏅','التحديات والأوسمة','Challenges and badges','Punica granatum'],['calc','🧮','حاسبة الماء والسماد','Water and fertilizer','Triticum aestivum']];
const go=v=>{fv=v;note='';tab='hub';scrollTo(0,0);render()};
const paint=v=>{if(tab==='hub'&&fv===v&&!/INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName))render()};
const err=e=>/fetch|network/i.test(e.message)?t('ماكو اتصال بالإنترنت.','No internet connection.'):e.message==='session'?t('انتهت الجلسة، سجّل دخول من جديد.','Session expired, sign in again.'):/daily_limit/.test(e.message)?t('وصلت الحد اليومي.','Daily limit reached.'):t('ما نجحت العملية: ','Failed: ')+e.message;
const gate=()=>window.claude?`<div class="g">${t('تشتغل هاي الميزة بالموقع وتطبيق الأندرويد.','This works on the website and the Android app.')}</div>`:!uid()?`<div class="g">${t('سجّل دخول حتى تنحفظ بياناتك بحسابك.','Sign in to use this.')}<br><button data-go="account">${t('تسجيل الدخول','Sign in')}</button></div>`:'';
const list=(v,d=[])=>load(v,d);
const shrink=async file=>{const im=new Image(),u=URL.createObjectURL(file);await new Promise((ok,no)=>{im.onload=ok;im.onerror=no;im.src=u});const k=Math.min(1,1024/Math.max(im.width,im.height)),c=document.createElement('canvas');c.width=Math.round(im.width*k);c.height=Math.round(im.height*k);c.getContext('2d').drawImage(im,0,0,c.width,c.height);URL.revokeObjectURL(u);return new Promise(ok=>c.toBlob(ok,'image/jpeg',.82))};
const upload=async(bucket,blob)=>{const path=uid()+'/'+crypto.randomUUID()+'.jpg';await A.api(`/storage/v1/object/${bucket}/${path}`,{method:'POST',body:blob,type:'image/jpeg'});return path};
const drop=(bucket,path)=>path&&A.api(`/storage/v1/object/${bucket}/${path}`,{method:'DELETE'}).catch(()=>{});
const urls={};
async function photos(bucket,paths,v){let got=false;for(const p of paths)if(p&&!urls[p])try{urls[p]=URL.createObjectURL(await A.api(`/storage/v1/object/authenticated/${bucket}/${p}`,{raw:true}));got=true}catch{}if(got)paint(v)}
async function act(fn){if(busy)return;busy=true;note='';render();try{await fn()}catch(e){note=err(e)}busy=false;render()}

// ---- plants and smart watering ----
const ids=()=>{let ch=false;for(const p of mine)if(!p.id){p.id=crypto.randomUUID();ch=true}if(ch)save('mine',mine);return mine};
const wx=()=>window.HW?.list()||[];
const wet=x=>x.pr>=50||x.mm>=1;
function smart(p){const base=due(p),days=wx();if(p.out===false||!days.length)return{in:base,why:''};
 if(base<=1){const r=days.slice(0,2).findIndex(wet);if(r>=0)return{in:Math.max(base,r+1),why:t('مؤجل لأن متوقع مطر','postponed: rain expected')}}
 if(days.slice(0,3).some(x=>x.hi>=40)){const last=new Date(p.last).getTime(),n=Math.ceil((last+Math.max(1,Math.round(p.every*.7))*864e5-new Date(today_()).getTime())/864e5);if(n<base)return{in:n,why:t('مقدّم بسبب الحر','earlier: hot days')}}
 return{in:base,why:''}}
const when=n=>n<0?t(`متأخر ${-n} يوم`,`${-n} days late`):n===0?t('اليوم','today'):n===1?t('باجر','tomorrow'):n===2?t('بعد يومين','in 2 days'):t(`بعد ${n} أيام`,`in ${n} days`);

// ---- notifications ----
const at=(day,time)=>new Date(day+'T'+(time||'08:00')+':00').getTime();
const iso=ms=>{const d=new Date(ms);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
const opts=()=>({water:true,weather:true,animals:true,...load('nopt',{})});
function occurrences(r,n){const out=[];let ms=at(r.due,String(r.at).slice(0,5));const step=r.repeat_days*864e5;if(step&&ms<Date.now())ms+=Math.ceil((Date.now()-ms)/step)*step;for(let i=0;i<n&&ms>Date.now();i++){out.push(ms);if(!step)break;ms+=step}return out}
function upcoming(){const o=opts(),out=[],now=Date.now();
 if(o.water)for(const p of mine){let ms=at(iso(now+Math.max(0,smart(p).in)*864e5));if(ms<=now)ms+=864e5;out.push({at:ms,title:t('وقت السقي 💧','Time to water 💧'),body:p.name})}
 if(o.weather)for(const x of wx()){const bad=[];if(wet(x))bad.push(t(`مطر ${x.pr}%`,`rain ${x.pr}%`));if(x.hi>=45)bad.push(t(`حر ${Math.round(x.hi)}°`,`heat ${Math.round(x.hi)}°`));if(x.lo<=2)bad.push(t(`صقيع ${Math.round(x.lo)}°`,`frost ${Math.round(x.lo)}°`));
  const ms=at(x.s,'19:00')-864e5;if(bad.length&&ms>now)out.push({at:ms,title:t('تنبيه الطقس لباجر','Weather warning for tomorrow'),body:bad.join('، ')})}
 if(o.animals&&uid())for(const r of list('rem'))for(const ms of occurrences(r,4))out.push({at:ms,title:t('تذكير حيواناتي 🐾','Animal reminder 🐾'),body:r.title});
 return out.sort((a,b)=>a.at-b.at).slice(0,60)}
let sent='',timers=[];
function plan(){const u=upcoming(),s=JSON.stringify(u);if(s===sent)return;sent=s;
 if(window.HayatNative)return HayatNative.schedule(s);
 timers.forEach(clearTimeout);timers=[];if(window.Notification?.permission==='granted')for(const x of u)if(x.at-Date.now()<864e5)timers.push(setTimeout(()=>{try{new Notification(x.title,{body:x.body})}catch{}},x.at-Date.now()))}
const allowed=()=>window.HayatNative?HayatNative.allowed():window.Notification?.permission==='granted';
function notifyView(){const o=opts(),u=upcoming();
 return `<div class="g">${allowed()?`<b>✅ ${t('الإشعارات مفعّلة','Notifications are on')}</b>`:`<button class="wide-btn primary" data-x="allow">🔔 ${t('فعّل الإشعارات','Turn on notifications')}</button>`}
 ${[['water',t('تذكير السقي','Watering')],['weather',t('تنبيهات الطقس','Weather warnings')],['animals',t('تذكيرات الحيوانات','Animal reminders')]].map(([k,n])=>`<label class="arow"><span>${n}</span><input type="checkbox" data-opt="${k}" ${o[k]?'checked':''}></label>`).join('')}
 <small>${window.HayatNative?t('توصلك حتى والتطبيق مسدود، وقد تتأخر دقائق. تنبيهات الطقس حسب آخر مرة فتحت التطبيق.','They arrive even when the app is closed, sometimes a few minutes late. Weather warnings use the last forecast the app loaded.'):t('بالموقع توصل فقط والصفحة مفتوحة. للإشعارات الكاملة استعمل تطبيق الأندرويد.','On the website they only arrive while the page is open. Use the Android app for full notifications.')}</small></div>
 ${sec(t('القادم','Coming up'))}${u.slice(0,8).map(x=>`<div class="g"><b>${esc(x.title)}</b><br>${esc(x.body)}<br><small>${new Date(x.at).toLocaleString(L==='ar'?'ar-IQ':'en',{weekday:'long',hour:'numeric',minute:'2-digit'})}</small></div>`).join('')||`<div class="g">${t('ماكو تذكيرات. ضيف نبتة أو تذكير.','Nothing scheduled. Add a plant or a reminder.')}</div>`}`}

function smartView(){ids();const days=wx();
 return `<div class="g">${days.length?t('المواعيد محسوبة من توقعات الطقس لمدينتك.','Dates use the forecast for your city.'):t('افتح قسم الطقس مرة حتى تنحسب المواعيد من المطر والحر.','Open the weather page once so rain and heat can be used.')} <button data-go="weather">🌦️</button></div>`+
 (mine.length?mine.map((p,i)=>{const s=smart(p);return `<div class="g"><b>🪴 ${esc(p.name)}</b><br><span class="${s.in<=0?'warn':''}">${when(s.in)}</span>${s.why?` <small>(${s.why})</small>`:''}<label class="arow"><span>${t('خارج البيت (يتأثر بالطقس)','Outdoors (follows weather)')}</span><input type="checkbox" data-out="${i}" ${p.out===false?'':'checked'}></label><button data-x="watered" data-i="${i}">💧 ${t('سقيتها','Watered')}</button></div>`}).join(''):`<div class="g">${t('ضيف نباتاتك من موسوعة النباتات.','Add plants from the plant encyclopedia.')}<br><button data-go="ency">📖</button></div>`)}

// ---- one-tap plant check ----
let check={url:'',blob:null,text:''};
function doctorView(){const g=gate();if(g)return g;const ok=load('adult',false);
 return `<div class="g"><label class="arow"><span>${t('عمري 18 سنة أو أكثر','I am 18 or older')}</span><input type="checkbox" data-adult ${ok?'checked':''}></label>
 ${ok?`<label class="wide-btn primary shoot">📷 ${t('صوّر النبتة','Take a photo')}<input type="file" accept="image/*" capture="environment" data-shot hidden></label><label class="wide-btn shoot">🖼️ ${t('اختر من الصور','Pick from gallery')}<input type="file" accept="image/*" data-shot hidden></label>`:`<small>${t('فحص الصور بالذكاء الاصطناعي للبالغين فقط. الطلاب يطلبون من المدرّس.','AI photo checks are for adults only; students ask their teacher.')}</small>`}
 ${check.url?`<div class="apic big"><img src="${check.url}" alt=""></div>`:''}${busy?`<p class="msg">⏳ ${t('أفحص الصورة…','Checking…')}</p>`:''}${check.text?`<p class="msg">${esc(check.text)}</p>`:''}
 <small>${t('الصورة تنرسل إلى Google Gemini للفحص. النتيجة احتمالات وليست تشخيصاً مؤكداً.','The photo is sent to Google Gemini. Results are possibilities, not a diagnosis.')}</small></div>`}
async function diagnose(){check.text='';await act(async()=>{await A.api('/auth/v1/user');const b64=await new Promise(ok=>{const r=new FileReader();r.onload=()=>ok(r.result.split(',')[1]);r.readAsDataURL(check.blob)});
 const r=await fetch(A.url+'/functions/v1/plant-doctor',{method:'POST',headers:{apikey:A.key,Authorization:'Bearer '+A.session().access_token,'Content-Type':'application/json'},body:JSON.stringify({image:b64,lang:L})}),j=await r.json().catch(()=>({}));
 check.text=r.ok?j.text:j.error==='no_key'?t('فحص الصور بعد ما مفعّل على الخادم.','Photo check is not set up on the server yet.'):j.error==='limit'?t('وصلت حد اليوم، جرّب باجر.','Daily limit reached.'):t('ما كدرت أفحص الصورة، جرّب مرة ثانية.','Could not check the photo, try again.')})}

// ---- growth journal ----
let gkey='', grows=null, gfor='';
async function loadGrowth(){const k=uid()+gkey;if(!uid()||!gkey||gfor===k)return;gfor=k;grows=null;
 try{const r=await A.api(`/rest/v1/growth_photos?select=*&plant_key=eq.${gkey}&order=taken_on.desc,created_at.desc`);if(gfor!==k)return;grows=r;paint('growth');photos('growth-photos',r.map(x=>x.photo_path),'growth')}catch(e){note=err(e);grows=[];gfor='';paint('growth')}}
function growthView(){const g=gate();if(g)return g;ids();
 if(!mine.length)return `<div class="g">${t('ضيف نبتة أولاً.','Add a plant first.')}<br><button data-go="ency">📖</button></div>`;
 if(!mine.some(p=>p.id===gkey))gkey=mine[0].id;setTimeout(loadGrowth);
 return `<select data-gk>${mine.map(p=>`<option value="${esc(p.id)}" ${p.id===gkey?'selected':''}>${esc(p.name)}</option>`).join('')}</select>
 <form class="g" data-ff="growth"><b>${t('صورة هذا الأسبوع','This week’s photo')}</b><input name="photo" type="file" accept="image/*" required><input name="note" maxlength="300" placeholder="${t('ملاحظة (الطول، ورقة جديدة…)','Note')}"><button>${busy?t('لحظة…','Saving…'):t('حفظ','Save')}</button></form>
 <div class="tl">${grows===null?`<div class="g">${t('لحظة…','Loading…')}</div>`:grows.map(x=>`<div class="g"><b dir="ltr">${esc(x.taken_on)}</b><div class="apic big">${urls[x.photo_path]?`<img src="${urls[x.photo_path]}" alt="">`:'<span>🌿</span>'}</div>${x.note?`<p>${esc(x.note)}</p>`:''}<button data-x="gdel" data-id="${x.id}">${t('حذف','Delete')}</button></div>`).join('')||`<div class="g">${t('بعد ما أضفت صور.','No photos yet.')}</div>`}</div>`}

// ---- animal reminders ----
const KINDS={vaccine:['💉','لقاح','Vaccine'],feed:['🥣','أكل','Feeding'],birth:['🍼','ولادة','Birth'],care:['🧽','عناية','Care']};
const GEST={cow:[283,'البقر','Cattle'],buffalo:[310,'الجاموس','Buffalo'],sheep:[150,'الغنم','Sheep'],goat:[150,'الماعز','Goat'],horse:[340,'الفرس','Mare'],donkey:[365,'الحمار','Donkey'],dromedary:[390,'الناقة','Camel'],rabbit:[31,'الأرنب','Rabbit'],cat:[65,'القطة','Cat'],dog:[63,'الكلبة','Dog']};
let pets=[], rfor='';
async function loadRem(){const u=uid();if(!u||rfor===u)return;rfor=u;
 try{const [r,a]=await Promise.all([A.api('/rest/v1/animal_reminders?select=*&order=due'),A.api('/rest/v1/user_animals?select=id,species_id,nickname&archived=is.false')]);if(uid()!==u)return;save('rem',r);pets=a;paint('reminders');plan()}catch{rfor=''}}
const petName=a=>a.nickname||(window.ANIMALS?.sp.find(s=>s.id===a.species_id)?.[L==='ar'?'ar':'en'])||a.species_id;
function remView(){const g=gate();if(g)return g;setTimeout(loadRem);
 return `<form class="g" data-ff="rem"><b>${t('تذكير جديد','New reminder')}</b><select name="kind">${Object.entries(KINDS).map(([k,v])=>`<option value="${k}">${v[0]} ${t(v[1],v[2])}</option>`).join('')}</select>
 <select name="animal"><option value="">${t('بدون حيوان محدد','No specific animal')}</option>${pets.map(a=>`<option value="${a.id}">${esc(petName(a))}</option>`).join('')}</select>
 <input name="title" required maxlength="120" placeholder="${t('مثال: لقاح الغنم','e.g. sheep vaccine')}"><input name="due" type="date" value="${today_()}" required><input name="at" type="time" value="08:00" required>
 <select name="repeat"><option value="0">${t('مرة وحدة','Once')}</option><option value="1">${t('كل يوم','Daily')}</option><option value="7">${t('كل أسبوع','Weekly')}</option><option value="30">${t('كل شهر','Monthly')}</option><option value="365">${t('كل سنة','Yearly')}</option></select><button>${t('حفظ','Save')}</button></form>
 <form class="g" data-ff="birth"><b>🍼 ${t('حاسبة موعد الولادة','Due date calculator')}</b><select name="sp">${Object.entries(GEST).map(([k,v])=>`<option value="${k}">${t(v[1],v[2])} (~${v[0]} ${t('يوم','days')})</option>`).join('')}</select><small>${t('تاريخ التلقيح','Mating date')}</small><input name="d" type="date" value="${today_()}" required><button>${t('احسب واحفظ تذكير','Calculate and remind me')}</button><small>${t('مدة تقريبية؛ البيطري يحدد الموعد الأدق.','Approximate; a vet can be more exact.')}</small></form>
 ${list('rem').map(r=>`<div class="g"><b>${KINDS[r.kind]?.[0]||''} ${esc(r.title)}</b><br><small><span dir="ltr">${esc(r.due)} ${esc(String(r.at).slice(0,5))}</span>${r.repeat_days?' · '+t(`كل ${r.repeat_days} يوم`,`every ${r.repeat_days} d`):''}</small><br><button data-x="rdel" data-id="${r.id}">${t('حذف','Delete')}</button></div>`).join('')}`}
const addRem=async body=>{await A.api('/rest/v1/animal_reminders',{method:'POST',body,prefer:'return=minimal'});rfor='';await loadRem()};

// ---- community (posts appear after a moderator approves them) ----
let posts=null, comments=[], mod=false, cfor='', openPost='';
async function loadCom(force){const u=uid();if(!u||(!force&&cfor===u))return;cfor=u;
 try{const [m,p,c]=await Promise.all([A.api('/rest/v1/rpc/is_moderator',{method:'POST',body:{}}),A.api('/rest/v1/community_posts?select=*&order=created_at.desc&limit=50'),A.api('/rest/v1/community_comments?select=*&order=created_at&limit=500')]);mod=m===true;posts=p;comments=c;paint('community');photos('community-photos',p.map(x=>x.photo_path),'community')}catch(e){note=err(e);posts=posts||[];cfor='';paint('community')}}
const pend=x=>x.approved?'':`<small class="warn">${t('بانتظار موافقة المشرف','Waiting for a moderator')}</small>`;
const manage=(x,tbl)=>`${mod&&!x.approved?`<button data-x="ok" data-t="${tbl}" data-id="${x.id}">✅ ${t('موافقة','Approve')}</button>`:''}${mod||x.user_id===uid()?`<button data-x="cdel" data-t="${tbl}" data-id="${x.id}">${t('حذف','Delete')}</button>`:''}`;
function comView(){const g=gate();if(g)return g;setTimeout(loadCom);const name=esc(load('uname','')||'');
 return `<form class="g" data-ff="post"><b>${t('اسأل أو شارك','Ask or share')}</b><input name="author" maxlength="40" required value="${name}" placeholder="${t('اسمك الظاهر','Display name')}"><textarea name="body" rows="3" maxlength="1500" minlength="3" required></textarea><input name="photo" type="file" accept="image/*"><button>${busy?t('لحظة…','Sending…'):t('نشر','Post')}</button><small>${t('يظهر للآخرين بعد موافقة المشرف. لا تنشر صور أشخاص أو معلومات خاصة.','Visible after approval. Do not post photos of people or private details.')}</small></form>
 <button data-x="creload">🔄 ${t('تحديث','Refresh')}</button>${posts===null?`<div class="g">${t('لحظة…','Loading…')}</div>`:posts.map(p=>{const cs=comments.filter(c=>c.post_id===p.id);return `<div class="g"><b>👤 ${esc(p.author)}</b> <small dir="ltr">${esc(p.created_at.slice(0,10))}</small><p class="msg">${esc(p.body)}</p>${p.photo_path&&urls[p.photo_path]?`<div class="apic big"><img src="${urls[p.photo_path]}" alt=""></div>`:''}${pend(p)}<div class="row">${p.approved?`<button data-x="open" data-id="${p.id}">💬 ${cs.length}</button>`:''}${p.user_id!==uid()?`<button data-x="report" data-id="${p.id}">🚩 ${t('إبلاغ','Report')}</button>`:''}${manage(p,'community_posts')}</div>
 ${openPost===p.id?cs.map(c=>`<div class="arow"><span><b>${esc(c.author)}:</b> ${esc(c.body)} ${pend(c)}</span><span>${manage(c,'community_comments')}</span></div>`).join('')+`<form data-ff="comment" data-id="${p.id}"><input name="author" maxlength="40" required value="${name}" placeholder="${t('اسمك','Name')}"><input name="body" maxlength="600" required placeholder="${t('جوابك','Your answer')}"><button>${t('إرسال','Send')}</button></form>`:''}</div>`}).join('')||`<div class="g">${t('بعد ماكو منشورات.','No posts yet.')}</div>`}`}

// ---- badges ----
let board=null, growCount=0, bfor='';
async function loadBoard(){const u=uid();if(!u||bfor===u)return;bfor=u;
 try{const [a,m,g]=await Promise.all([A.api('/rest/v1/garden_activities?select=user_id&limit=2000'),A.api('/rest/v1/garden_members?select=user_id,display_name'),A.api('/rest/v1/growth_photos?select=id')]);const n={};for(const x of a)n[x.user_id]=(n[x.user_id]||0)+1;growCount=g.length;
  board=Object.entries(n).map(([id,c])=>({n:m.find(x=>x.user_id===id)?.display_name,c,me:id===u})).filter(x=>x.n||x.me).sort((x,y)=>y.c-x.c).slice(0,10);paint('badges')}catch{bfor=''}}
function badgeView(){if(uid())setTimeout(loadBoard);
 const waters=mine.reduce((n,p)=>n+(p.log||[]).filter(l=>/^(ري|Watered)$/.test(l.x)).length,0);
 const B=[['🌱','البذرة الأولى','First seed',mine.length,1],['🪴','بستان صغير','Small orchard',mine.length,5],['💧','أول سقية','First watering',waters,1],['🌊','صديق الماء','Water friend',waters,25],['📸','المصوّر','Photographer',growCount,4],['🐾','رفيق الحيوان','Animal friend',list('rem').length,3]];
 const points=mine.length*10+waters*5+growCount*15+list('rem').length*5;
 return `<div class="wnow"><span class="wico">🏆</span><b>${points}</b><small>${t('نقطة','points')}</small></div><div class="agrid">${B.map(([i,ar,en,v,n])=>`<div class="g badge ${v>=n?'got':''}"><span>${i}</span><b>${t(ar,en)}</b><small>${Math.min(v,n)} / ${n}</small><progress max="${n}" value="${Math.min(v,n)}"></progress></div>`).join('')}</div>
 ${board?.length?sec(t('تحدي حديقة المدرسة','School garden challenge'))+`<div class="g">${board.map((x,i)=>`<div class="arow"><span>${['🥇','🥈','🥉'][i]||i+1} ${esc(x.n||t('أنا','Me'))}${x.me?' ⭐':''}</span><b>${x.c}</b></div>`).join('')}<small>${t('عدد نشاطات كل عضو. المدرّس يشوف الكل.','Activities per member; teachers see everyone.')}</small></div>`:''}`}

// ---- calculators ----
const CROPS=[['طماطة','Tomato',1.15],['خيار','Cucumber',1],['بطاطا','Potato',1.15],['بصل','Onion',1.05],['حنطة','Wheat',1.15],['ذرة','Maize',1.2],['جت','Alfalfa',.95],['نخيل','Date palm',.95],['حمضيات','Citrus',.65],['زيتون','Olive',.7]];
function calcView(){const d=wx()[0];
 return `<form class="g" data-calc="water"><b>💧 ${t('كم ماء تحتاج اليوم؟','Water needed per day')}</b><select name="kc">${CROPS.map(c=>`<option value="${c[2]}">${t(c[0],c[1])}</option>`).join('')}</select><small>${t('المساحة بالمتر المربع (الدونم 2500)','Area in m² (1 dunam = 2500)')}</small><input name="area" type="number" min="0" inputmode="decimal" value="100"><small>${t('التبخر-نتح المرجعي ET₀ (ملم/يوم)','Reference ET₀ (mm/day)')}${d?.et?' · '+t('من طقس اليوم','from today’s forecast'):''}</small><input name="et" type="number" min="0" step="0.1" value="${d?.et?.toFixed(1)||6}"><select name="eff"><option value="0.9">${t('تنقيط','Drip')}</option><option value="0.75">${t('رش','Sprinkler')}</option><option value="0.6">${t('ري سطحي','Surface')}</option></select><p class="out"></p><small>${t('طريقة FAO-56 بقيم منتصف الموسم؛ أقل ببداية النمو. افحص رطوبة التربة.','FAO-56 method with mid-season values; young plants need less. Check the soil.')}</small></form>
 <form class="g" data-calc="fert"><b>🧪 ${t('كم سماد أشتري؟','How much fertilizer?')}</b><small>${t('المساحة بالدونم','Area in dunam')}</small><input name="du" type="number" min="0" step="0.1" value="1"><small>${t('الكمية الموصى بها من العنصر (كغم/دونم) حسب فحص التربة أو المرشد','Recommended nutrient (kg per dunam) from a soil test or adviser')}</small><input name="rate" type="number" min="0" step="0.1" placeholder="0"><select name="pc"><option value="46">${t('يوريا (نتروجين 46%)','Urea (46% N)')}</option><option value="46">${t('داب (فسفور P₂O₅ 46%)','DAP (46% P₂O₅)')}</option><option value="50">${t('سلفات البوتاسيوم (K₂O 50%)','Potassium sulfate (50% K₂O)')}</option><option value="20">NPK 20-20-20</option></select><p class="out"></p></form>`}
function compute(){document.querySelectorAll('[data-calc]').forEach(f=>{const v=n=>Math.max(0,parseFloat(f.elements[n].value)||0),o=f.querySelector('.out');
 if(f.dataset.calc==='water'){const l=v('et')*v('kc')*v('area')/(v('eff')||1);o.innerHTML=`<b>${Math.round(l).toLocaleString('en')} ${t('لتر باليوم','litres a day')}</b>`}
 else{const kg=v('rate')*v('du')/(v('pc')/100);o.innerHTML=`<b>${kg.toFixed(1)} ${t('كغم سماد','kg of product')}</b>`}})}

// ---- pages ----
const VIEW={notify:notifyView,doctor:doctorView,smart:smartView,growth:growthView,reminders:remView,community:comView,badges:badgeView,calc:calcView};
const card=([k,i,ar,en,sci],big)=>`<div class="feat ${big?'big':''}" data-fv="${k}" role="button">${pic(sci,i)}<div><b>${i} ${t(ar,en)}</b></div></div>`;
V.hub=()=>{if(fv==='hub')return sec(t('مميزات حياة','HAYAT features'))+`<div class="feats">${H8.map(x=>card(x)).join('')}</div>`;
 const h=H8.find(x=>x[0]===fv);setTimeout(compute);
 return `<button data-fv="hub">${t('رجوع','Back')}</button><div class="cover small">${pic(h[4],h[1])}<div><h2>${h[1]} ${t(h[2],h[3])}</h2></div></div>${note?`<div class="g">ℹ️ ${esc(note)}</div>`:''}${VIEW[fv]()}`};
const home=V.home;V.home=()=>home().replace('<div class="rail">',`<div class="hrow">${H8.map(([k,i,ar,en])=>`<button data-fv="${k}"><span>${i}</span><small>${t(ar,en)}</small></button>`).join('')}</div><div class="rail">`);
const more=V.more;V.more=()=>more()+`<div class="g" data-fv="hub" role="button">✨ <b>${t('المميزات الجديدة','New features')}</b></div>`;
const back=goBack;goBack=function(){if(tab==='hub'&&fv!=='hub'){go('hub');return true}return back()};

document.addEventListener('click',e=>{const n=e.target.closest('[data-fv]');if(n)return go(n.dataset.fv);
 const b=e.target.closest('[data-x]');if(!b||tab!=='hub')return;const {x,id,i,t:tbl}=b.dataset;
 if(x==='allow'){if(window.HayatNative)HayatNative.ask();else window.Notification?.requestPermission().then(()=>{sent='';plan();render()});setTimeout(()=>{sent='';plan();render()},4000);return}
 if(x==='watered'){const p=mine[i];p.last=today_();p.log=[{d:today_(),x:t('ري','Watered')},...p.log||[]];save('mine',mine);plan();return render()}
 if(x==='gdel'){const r=grows.find(q=>q.id===id);return act(async()=>{await A.api('/rest/v1/growth_photos?id=eq.'+id,{method:'DELETE'});await drop('growth-photos',r?.photo_path);gfor='';await loadGrowth()})}
 if(x==='rdel')return act(async()=>{await A.api('/rest/v1/animal_reminders?id=eq.'+id,{method:'DELETE'});rfor='';await loadRem()});
 if(x==='open'){openPost=openPost===id?'':id;return render()}
 if(x==='creload'){cfor='';return loadCom(true)}
 if(x==='ok')return act(async()=>{await A.api(`/rest/v1/${tbl}?id=eq.${id}`,{method:'PATCH',body:{approved:true},prefer:'return=minimal'});await loadCom(true)});
 if(x==='report')return act(async()=>{try{await A.api('/rest/v1/community_reports',{method:'POST',body:{post_id:id},prefer:'return=minimal'})}catch(er){if(!/duplicate/.test(er.message))throw er}note=t('وصل البلاغ للمشرف.','Report sent.')});
 if(x==='cdel'){if(!b.dataset.sure){b.dataset.sure=1;b.textContent=t('اضغط للتأكيد','Tap to confirm');return}return act(async()=>{const p=posts.find(q=>q.id===id);await A.api(`/rest/v1/${tbl}?id=eq.${id}`,{method:'DELETE'});if(p)await drop('community-photos',p.photo_path);await loadCom(true)})}});
document.addEventListener('change',async e=>{const d=e.target.dataset;
 if(d.opt){save('nopt',{...opts(),[d.opt]:e.target.checked});plan();return render()}
 if(d.out!==undefined){mine[d.out].out=e.target.checked;save('mine',mine);plan();return render()}
 if(d.adult!==undefined){save('adult',e.target.checked);return render()}
 if(d.gk!==undefined){gkey=e.target.value;return render()}
 if(d.shot!==undefined&&e.target.files[0]){try{check.blob=await shrink(e.target.files[0]);check.url=URL.createObjectURL(check.blob);diagnose()}catch{note=t('تعذر فتح الصورة.','Could not open the image.');render()}}
 if(e.target.closest('[data-calc]'))compute()});
document.addEventListener('input',e=>{if(e.target.closest('[data-calc]'))compute()});
document.addEventListener('submit',e=>{const f=e.target,k=f.dataset.ff||(f.dataset.calc&&'calc');if(!k)return;e.preventDefault();if(k==='calc')return;
 const v=Object.fromEntries(new FormData(f));
 if(k==='growth')return act(async()=>{const path=await upload('growth-photos',await shrink(v.photo));try{await A.api('/rest/v1/growth_photos',{method:'POST',body:{plant_key:gkey,photo_path:path,note:v.note.trim()||null,taken_on:today_()},prefer:'return=minimal'})}catch(er){drop('growth-photos',path);throw er}gfor='';bfor='';await loadGrowth()});
 if(k==='rem')return act(()=>addRem({kind:v.kind,animal_id:v.animal||null,title:v.title.trim(),due:v.due,at:v.at,repeat_days:+v.repeat}));
 if(k==='birth'){const g=GEST[v.sp],due_=iso(at(v.d,'12:00')+g[0]*864e5);return act(async()=>{await addRem({kind:'birth',title:t('موعد ولادة متوقع: ','Expected birth: ')+t(g[1],g[2]),due:due_,at:'08:00'});note=t('الموعد المتوقع: ','Expected date: ')+due_})}
 if(k==='post')return act(async()=>{const path=v.photo?.size?await upload('community-photos',await shrink(v.photo)):null;save('uname',v.author.trim());try{await A.api('/rest/v1/community_posts',{method:'POST',body:{author:v.author.trim(),body:v.body.trim(),photo_path:path},prefer:'return=minimal'})}catch(er){drop('community-photos',path);throw er}await loadCom(true)});
 if(k==='comment')return act(async()=>{save('uname',v.author.trim());await A.api('/rest/v1/community_comments',{method:'POST',body:{post_id:f.dataset.id,author:v.author.trim(),body:v.body.trim()},prefer:'return=minimal'});await loadCom(true)})});

const later=()=>{if(uid())loadRem();plan()};
setTimeout(later,4000);document.addEventListener('visibilitychange',()=>{if(document.hidden)plan();else later()});
render();
})();
