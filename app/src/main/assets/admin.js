// HAYAT admin panel. Every action is checked again by the database (RLS and admin-only functions).
(()=>{
const A=window.HG?.auth; if(!A||window.claude)return;
const uid=()=>A.session()?.user.id, rest=(p,o)=>A.api('/rest/v1/'+p,o);
let who='', admin=false, sec_='stats', d={}, note='', busy=false, news=load('news',[]), urls={};
const when=s=>s?esc(String(s).slice(0,10)):'—';
const fresh=()=>{if(tab==='admin'&&!/INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName))render()};

async function role(){const u=uid()||'';if(u===who)return;who=u;admin=false;d={};if(!u)return render();
 try{const r=await rest('rpc/is_moderator',{method:'POST',body:{}});if(who===u){admin=r===true;if(admin)render()}}catch{who=''}}
async function loadNews(){try{news=await rest('announcements?select=*&order=created_at.desc&limit=20');save('news',news);if(tab==='home')render()}catch{}}

const LOAD={
 stats:async()=>{d.stats=await rest('rpc/admin_stats',{method:'POST',body:{}})},
 review:async()=>{const [p,c]=await Promise.all([rest('community_posts?select=*&approved=is.false&order=created_at'),rest('community_comments?select=*&approved=is.false&order=created_at')]);d.review={p,c};
  for(const x of p)if(x.photo_path&&!urls[x.photo_path])try{urls[x.photo_path]=URL.createObjectURL(await A.api('/storage/v1/object/authenticated/community-photos/'+x.photo_path,{raw:true}))}catch{}},
 reports:async()=>{const r=await rest('community_reports?select=post_id');const n={};for(const x of r)n[x.post_id]=(n[x.post_id]||0)+1;const ids=Object.keys(n);
  d.reports=ids.length?(await rest(`community_posts?select=*&id=in.(${ids.join(',')})`)).map(p=>({...p,n:n[p.id]})).sort((a,b)=>b.n-a.n):[]},
 news:loadNews,
 users:async()=>{d.users=await rest('rpc/admin_users',{method:'POST',body:{}})}};
async function open_(s){sec_=s;note='';render();try{await LOAD[s]()}catch(e){note=t('ما نجح التحميل: ','Loading failed: ')+e.message}fresh()}
async function act(fn){if(busy)return;busy=true;note='';try{await fn();await LOAD[sec_]()}catch(e){note=t('ما نجحت العملية: ','Failed: ')+e.message}busy=false;render()}

const wait=()=>`<div class="g">${t('لحظة…','Loading…')}</div>`;
const none=s=>`<div class="g">${s}</div>`;
const btn=(a,id,label,extra='')=>`<button data-ad="${a}" data-id="${esc(id)}" ${extra}>${label}</button>`;
const post=(x,buttons)=>`<div class="g"><b>👤 ${esc(x.author)}</b> <small dir="ltr">${when(x.created_at)}</small>${x.n?` <small class="warn">🚩 ${x.n}</small>`:''}<p class="msg">${esc(x.body)}</p>${urls[x.photo_path]?`<div class="apic big"><img src="${urls[x.photo_path]}" alt=""></div>`:''}<div class="row">${buttons}</div></div>`;
const BODY={
 stats:()=>!d.stats?wait():`<div class="agrid">${[['👥',t('المستخدمين','Users'),'users'],['✅',t('حسابات مفعّلة','Confirmed'),'confirmed'],['🔥',t('دخلوا هذا الأسبوع','Signed in this week'),'active7'],['📝',t('المنشورات','Posts'),'posts'],['⏳',t('بانتظار الموافقة','Waiting'),'pending'],['🚩',t('منشورات مبلّغ عنها','Reported'),'reports'],['🐄',t('الحيوانات المسجلة','Animals'),'animals'],['📸',t('صور النمو','Growth photos'),'photos'],['🏫',t('الحدائق','Gardens'),'gardens'],['🤖',t('فحوصات الصور اليوم','Photo checks today'),'ai_today']].map(([i,n,k])=>`<div class="g stat"><span>${i}</span><b>${+d.stats[k]||0}</b><small>${n}</small></div>`).join('')}</div>`,
 review:()=>!d.review?wait():[...d.review.p.map(x=>post(x,btn('okp',x.id,'✅ '+t('موافقة','Approve'))+btn('delp',x.id,t('حذف','Delete')))),...d.review.c.map(x=>post(x,btn('okc',x.id,'✅ '+t('موافقة','Approve'))+btn('delc',x.id,t('حذف','Delete'))))].join('')||none(t('ماكو شي ينتظر المراجعة.','Nothing waiting for review.')),
 reports:()=>!d.reports?wait():d.reports.map(x=>post(x,btn('delp',x.id,t('احذف المنشور','Delete post'))+btn('keep',x.id,t('سليم، تجاهل البلاغ','Keep, dismiss report')))).join('')||none(t('ماكو بلاغات.','No reports.')),
 news:()=>`<form class="g" data-af="news"><b>📢 ${t('إعلان لكل المستخدمين','Announcement to everyone')}</b><input name="title" maxlength="80" required placeholder="${t('العنوان','Title')}"><textarea name="body" rows="3" maxlength="500" required placeholder="${t('النص','Text')}"></textarea><button>${t('نشر الإعلان','Publish')}</button><small>${t('يظهر بالصفحة الرئيسية لكل من يفتح حياة، بدون إشعار على الموبايل.','Shown on everyone’s home page; no phone notification.')}</small></form>`+news.map(x=>`<div class="g"><b>${esc(x.title)}</b> <small dir="ltr">${when(x.created_at)}</small><p class="msg">${esc(x.body)}</p>${btn('deln',x.id,t('حذف','Delete'))}</div>`).join(''),
 users:()=>!d.users?wait():d.users.map(u=>`<div class="g"><b>${u.admin?'🛡️':u.banned?'⛔':'👤'} ${esc(u.name||t('بدون اسم','No name'))}</b><br><small dir="ltr">${esc(u.email)}</small><br><small>${t('سجّل','Joined')} <span dir="ltr">${when(u.created_at)}</span> · ${t('آخر دخول','Last sign-in')} <span dir="ltr">${when(u.last_sign_in_at)}</span>${u.confirmed?'':' · '+t('غير مفعّل','unconfirmed')}</small>${u.admin?'':`<br>${u.banned?btn('unban',u.id,t('فك الحظر','Unban')):btn('ban',u.id,t('حظر من المجتمع','Ban from community'))}`}</div>`).join('')};
const TABS=[['stats','📊','الإحصائيات','Stats'],['review','✅','المراجعة','Review'],['reports','🚩','البلاغات','Reports'],['news','📢','الإعلانات','News'],['users','👥','المستخدمين','Users']];
V.admin=()=>!admin||who!==uid()?none(t('هذا القسم للمشرف فقط.','Admins only.')):
 `<div class="cover small"><div class="ph" data-wiki="Phoenix dactylifera"><span>🛡️</span></div><div><h2>🛡️ ${t('لوحة المشرف','Admin panel')}</h2></div></div><div class="hrow five">${TABS.map(([k,i,ar,en])=>`<button data-ad="tab" data-id="${k}" class="${k===sec_?'on':''}"><span>${i}</span><small>${t(ar,en)}</small></button>`).join('')}</div>${note?none('ℹ️ '+esc(note)):''}${BODY[sec_]()}`;

const entry=()=>admin&&who===uid()?`<div class="g adm" data-ad="go" role="button">🛡️ <b>${t('لوحة المشرف','Admin panel')}</b></div>`:'';
const more=V.more;V.more=()=>entry()+more();
const home=V.home;V.home=()=>entry()+news.slice(0,3).map(x=>`<div class="g alert"><b>📢 ${esc(x.title)}</b><p class="msg">${esc(x.body)}</p></div>`).join('')+home();

document.addEventListener('click',e=>{const b=e.target.closest('[data-ad]');if(!b)return;const {ad,id}=b.dataset;
 if(ad==='go'){tab='admin';scrollTo(0,0);render();return open_(sec_)}
 if(!admin)return;if(ad==='tab')return open_(id);
 if(['delp','delc','deln','ban'].includes(ad)&&!b.dataset.sure){b.dataset.sure=1;b.textContent=t('اضغط للتأكيد','Tap to confirm');return}
 const q={okp:['community_posts?id=eq.'+id,{method:'PATCH',body:{approved:true}}],okc:['community_comments?id=eq.'+id,{method:'PATCH',body:{approved:true}}],
  delp:['community_posts?id=eq.'+id,{method:'DELETE'}],delc:['community_comments?id=eq.'+id,{method:'DELETE'}],deln:['announcements?id=eq.'+id,{method:'DELETE'}],
  keep:['community_reports?post_id=eq.'+id,{method:'DELETE'}],ban:['community_bans',{method:'POST',body:{user_id:id}}],unban:['community_bans?user_id=eq.'+id,{method:'DELETE'}]}[ad];
 if(q)act(()=>rest(q[0],{...q[1],prefer:'return=minimal'}))});
document.addEventListener('submit',e=>{if(e.target.dataset.af!=='news')return;e.preventDefault();const v=Object.fromEntries(new FormData(e.target));
 act(()=>rest('announcements',{method:'POST',body:{title:v.title.trim(),body:v.body.trim()},prefer:'return=minimal'}))});

setInterval(role,2000);setTimeout(loadNews,2500);document.addEventListener('visibilitychange',()=>{if(!document.hidden)loadNews()});
})();
