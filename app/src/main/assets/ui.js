// HAYAT visual layer: pictures, home, plant encyclopedia and menus. Plant data itself is not changed here.
(()=>{
// ---- pictures: article images from Wikipedia, cached and credited ----
const imgs=load('aimg',{});let asking=false,timer;
const put=e=>{const i=imgs[e.dataset.wiki];if(i&&!e.querySelector('img'))e.insertAdjacentHTML('beforeend',`<img src="${esc(i.u)}" alt="" loading="lazy">`)};
function paint(){document.querySelectorAll('[data-wiki]').forEach(put);
 document.querySelectorAll('[data-credit]').forEach(e=>{const i=imgs[e.dataset.credit];if(i&&!e.firstChild)e.innerHTML=`<a href="${esc(i.p)}">📷 ${t('مصدر الصورة: ويكيميديا','Image: Wikimedia')}</a>`})}
async function fetchPics(){paint();if(asking||window.claude)return;
 const need=[...new Set([...document.querySelectorAll('[data-wiki],[data-credit]')].map(e=>e.dataset.wiki||e.dataset.credit).filter(x=>x&&!(x in imgs)))].slice(0,40);if(!need.length)return;
 asking=true;let ok=false;
 try{const Q=(await (await fetch('https://en.wikipedia.org/w/api.php?action=query&format=json&origin=*&redirects=1&prop=pageimages|info&inprop=url&piprop=thumbnail|name&pithumbsize=640&pilimit=50&titles='+encodeURIComponent(need.join('|')))).json()).query;
  const step=(list,x)=>list?.find(m=>m.from===x)?.to||x,pages=Object.values(Q.pages);
  for(const k of need){const title=step(Q.redirects,step(Q.normalized,k)),p=pages.find(p=>p.title===title);
   imgs[k]=p?.thumbnail?{u:p.thumbnail.source,p:p.pageimage?'https://commons.wikimedia.org/wiki/File:'+encodeURIComponent(p.pageimage):p.fullurl}:null}
  save('aimg',imgs);ok=true}catch{}
 asking=false;if(ok)fetchPics()}
new MutationObserver(()=>{paint();clearTimeout(timer);timer=setTimeout(fetchPics,120)}).observe(document.body,{childList:true,subtree:true});
document.addEventListener('error',e=>{if(e.target.tagName==='IMG'&&e.target.closest('.ph,.apic'))e.target.remove()},true);
const ph=(sci,ico,cls='')=>`<div class="ph ${cls}" data-wiki="${esc(sci)}"><span>${ico}</span></div>`;

// ---- home ----
const SLIDES=['Phoenix dactylifera','Punica granatum','Rosa × damascena','Olea europaea','Tulipa gesneriana'];
const feat=(go,sci,ico,title,sub,cls='')=>`<div class="feat ${cls}" data-go="${go}" role="button">${ph(sci,ico)}<div><b>${title}</b><small>${sub}</small></div></div>`;
const animals=()=>window.ANIMALS?.sp.length||0;
V.home=()=>{const n=mine.filter(p=>due(p)<=0),m=new Date().getMonth(),c=CAL[m>>1],day=Math.floor(Date.now()/864e5)%24,p=P[day],off=Math.floor(Date.now()/1000)%30;
return `<div class="hero2">${SLIDES.map((s,i)=>`<div class="slide" data-wiki="${s}" style="animation-delay:${i*6-off}s"></div>`).join('')}<svg class="vine" viewBox="0 0 120 200" aria-hidden="true"><path d="M110 200C60 160 100 110 60 70S50 20 20 6"/><g><ellipse cx="78" cy="150" rx="16" ry="7"/><ellipse cx="70" cy="96" rx="14" ry="6"/><ellipse cx="56" cy="44" rx="13" ry="6"/><ellipse cx="96" cy="120" rx="12" ry="5"/></g></svg><div class="htext"><small>${t('منصة النبات والحيوان','Plants and animals platform')}</small><h2>${t('الحياة تبدأ من ورقة','Life begins with a leaf')}</h2></div></div>
<button class="searchbar" data-go="ency">🔎 ${t('ابحث عن نبتة…','Search for a plant…')}</button>
${n.length?`<div class="g alert" data-go="mine" role="button">💧 ${t('تحتاج ري اليوم: ','Water today: ')}${n.map(x=>esc(x.name)).join('، ')}</div>`:''}
<div class="rail">${Object.entries(CATS).map(([k,v])=>{const s=P.find(x=>x.c===k);return `<button data-xcat="${k}">${ph(s.sci,v[2],'round')}<small>${t(v[0],v[1])}</small></button>`}).join('')}</div>
<div class="feats">${feat('ency','Helianthus annuus','🌻',t('موسوعة النباتات','Plant encyclopedia'),P.length+' '+t('نبات','plants'),'big')}
${feat('animals','Oryx leucoryx','🦌',t('موسوعة الحيوانات','Animals'),animals()+' '+t('نوع','species'))}
${feat('sensors','Triticum aestivum','📡',t('الحساسات','Sensors'),t('قراءات مزرعتك','Your farm readings'))}
${feat('ai','Matricaria chamomilla','🤖',t('المساعد الذكي','Assistant'),t('اسأل أو أرسل صورة','Ask or send a photo'),'big')}
${feat('mine','Ocimum basilicum','🪴',t('نباتاتي','My plants'),mine.length+' '+t('نبتة','plants'))}
${feat('garden','Lactuca sativa','🏫',t('حديقة المدرسة','School garden'),t('للمدرّس والطلاب','Teachers and students'))}</div>
${sec(t('نبتة اليوم','Plant of the day'))}<div class="potd" data-p="${day}" data-go="ency">${ph(p.sci,p.i)}<div><b>${t(p.ar,p.en)}</b><small>🌍 ${esc(ORIGIN(p))}</small><small>${t(p.na,p.ne)}</small></div></div>
${sec(t('هذا الموسم','This season'))}<div class="g season" data-go="cal"><b>${t(c[0],c[1])}</b><br><small>${t(c[2],c[3])}</small></div>`};
V.more=()=>`<div class="g account" data-go="account" role="button">👤 <b>${t('حسابي','My account')}</b><br><small>${window.HG?.auth.session()?esc(HG.auth.session().user.email):t('دخول أو حساب جديد','Sign in or register')}</small></div>${sec(t('كل الأقسام','All sections'))}<div class="feats">${feat('animals','Felis catus','🐈',t('الحيوانات','Animals'),t('الموسوعة وحيواناتي','Encyclopedia and mine'))}${feat('mine','Ocimum basilicum','🪴',t('نباتاتي','My plants'),t('الري والملاحظات','Watering and notes'))}${feat('garden','Lactuca sativa','🏫',t('حديقة المدرسة','School garden'),t('للمدارس','For schools'))}${feat('soil','Vicia faba','🟤',t('مختبر التربة','Soil lab'),'pH')}${feat('cal','Hordeum vulgare','📅',t('الموسم الزراعي','Season calendar'),t('العراق','Iraq'),'big')}</div>`;

// ---- plant encyclopedia with pictures ----
let pq=q;
const pcard=i=>{const p=P[i];return `<div class="pc" data-p="${i}" role="button">${ph(p.sci,p.i)}<div><b>${t(p.ar,p.en)}</b><small dir="ltr">${p.sci}</small><em>🌍 ${esc(ORIGIN(p))||t('غير متوفر','n/a')}</em></div></div>`};
const gcard=g=>`<div class="pc" data-g="${G.indexOf(g)}" role="button">${ph(P[g.ids[0]].sci,CATS[g.c][2])}<div><b>${t(g.ar,g.en)}</b><small>${g.ids.length} ${t('نوع','species')}</small></div></div>`;
function plist(){const k=norm(pq.trim());let n,html;
 if(k){const h=P.map((p,i)=>i).filter(i=>{const p=P[i];return(!cat||p.c===cat)&&norm([p.ar,p.en,p.sci,p.fam,p.group.ar,p.group.en,ORIGIN(p)].join(' ')).includes(k)});n=h.length;html=h.slice(0,lim).map(pcard).join('')}
 else{const h=G.filter(g=>!cat||g.c===cat);n=h.length;html=h.slice(0,lim).map(gcard).join('')}
 return n?`<div class="pgrid">${html}</div>${n>lim?`<button data-more class="wide-btn">${t('عرض المزيد','Show more')} (${n-lim})</button>`:''}`:`<div class="g">${t('ماكو نتيجة','No match')}</div>`}
const info=(ic,h,v)=>`<div class="fact"><span>${ic}</span><small>${h}</small><b>${v}</b></div>`;
V.ency=()=>{
 if(open!==null){const p=P[open],o=ORIGIN(p);return `<button data-back>${t('رجوع','Back')}</button><div class="cover">${ph(p.sci,p.i)}<div><h2>${t(p.ar,p.en)}</h2><i dir="ltr">${p.sci}</i></div></div><small data-credit="${esc(p.sci)}"></small>
 <div class="g origin"><span class="globe">🌍</span><div><small>${t('المكان الذي نشأ فيه','Where it comes from')}</small><b>${esc(o)||t('غير متوفر','Not available')}</b>${p.org==='—'&&o?`<small>${t('تقريبي على مستوى المنطقة','Approximate, region level')}</small>`:''}</div></div>
 <div class="facts">${info('🌿',t('العائلة','Family'),p.fam)}${info('☀️',t('الإضاءة','Light'),light(p.light))}${info('💧',t('الري','Water'),t('كل ','every ')+p.w+t(' يوم تقريباً',' days'))}${info('🌡️',t('الحرارة','Temp'),p.temp+' °C')}${info('🟤',t('التربة','Soil'),p.soil)}${info('🌱',t('التكاثر','Propagation'),p.prop)}</div>
 <div class="g">${t(p.na,p.ne)}</div><button data-add="${open}" class="wide-btn primary">➕ ${t('أضف إلى نباتاتي','Add to my plants')}</button>`}
 if(grp!==null){const g=G[grp];return `<button data-gback>${t('رجوع للموسوعة','Back')}</button>${sec(CATS[g.c][2]+' '+t(g.ar,g.en)+' ('+g.ids.length+')')}<div class="pgrid">${g.ids.map(pcard).join('')}</div>`}
 return `${sec(t('موسوعة النباتات','Plant encyclopedia'))}<input id="pq" type="search" value="${esc(pq)}" placeholder="${t('اسم النبتة أو مكان المنشأ…','Plant name or origin…')}">${chips()}<div id="plist">${plist()}</div>`};
document.addEventListener('input',e=>{if(e.target.id==='pq'){pq=e.target.value;lim=60;$('#plist').innerHTML=plist()}});
document.addEventListener('click',e=>{const x=e.target.closest('[data-xcat]');if(!x)return;cat=x.dataset.xcat;pq='';lim=60;grp=open=null;tab='ency';render()});
// website extras: offline support and how to install on iPhone
if(location.protocol==='https:'&&!window.claude){
 navigator.serviceWorker?.register('sw.js').catch(()=>{});
 const ios=/iPad|iPhone|iPod/.test(navigator.userAgent)||(/Macintosh/.test(navigator.userAgent)&&navigator.maxTouchPoints>1);
 if(ios&&!navigator.standalone){const home2=V.home;V.home=()=>`<div class="g alert">📲 ${t('حتى تثبّت حياة على الآيفون: من Safari اضغط زر المشاركة ثم «إضافة إلى الشاشة الرئيسية».','To install: in Safari tap Share, then “Add to Home Screen”.')}</div>`+home2()}}
render();
})();
