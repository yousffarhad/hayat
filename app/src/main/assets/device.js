// Website only: ask which device the visitor uses; Android visitors also get the link to the full app.
(()=>{
if(location.protocol!=='https:'||window.claude||window.HayatNative)return;
const LIST=[['android','🤖','أندرويد','Android'],['ios','🍎','آيفون','iPhone'],['windows','🪟','ويندوز','Windows']];
let dev=load('device','');
function ask(){document.getElementById('devask')?.remove();
 document.body.insertAdjacentHTML('beforeend',`<div id="devask" role="dialog" aria-modal="true"><div class="g"><h2>${t('شنو نظام جهازك؟','What is your device?')}</h2>${LIST.map(([k,i,ar,en])=>`<button class="wide-btn" data-dev="${k}">${i} ${t(ar,en)}</button>`).join('')}</div></div>`)}
const app=()=>dev==='android'?`<div class="g apk"><b>📲 ${t('نزّل تطبيق حياة الكامل','Get the full HAYAT app')}</b><small>${t('فيه الإشعارات ويشتغل بدون إنترنت ويتحدث من تلقاء نفسه.','Notifications, works offline, updates itself.')}</small><a class="wide-btn" href="hayat.apk" download="HAYAT.apk">⬇️ ${t('تنزيل التطبيق','Download')}</a><small>${t('إذا طلب الموبايل، اسمح بالتثبيت من المتصفح.','If asked, allow installing from your browser.')}</small></div>`:'';
const change=()=>{const d=LIST.find(x=>x[0]===dev);return `<div class="g" data-dev="ask" role="button">⚙️ <b>${t('نظام جهازي','My device')}</b> <small>${d?d[1]+' '+t(d[2],d[3]):''}</small></div>`};
const home=V.home;V.home=()=>app()+home();
const more=V.more;V.more=()=>app()+more()+change();
document.addEventListener('click',e=>{const b=e.target.closest('[data-dev]');if(!b)return;
 if(b.dataset.dev==='ask')return ask();
 dev=b.dataset.dev;save('device',dev);document.getElementById('devask')?.remove();render()});
render();if(!dev)ask();
})();
