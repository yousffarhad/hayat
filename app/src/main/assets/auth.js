// Accounts (Supabase Auth only) and per-account sync of personal data. Passwords are never stored on the phone.
(()=>{
const H=window.HG; if(!H||!H.auth)return;
const A=H.auth, WEB=location.protocol==='https:', REDIRECT=WEB?location.origin+location.pathname:'hayat://reset';
let mode='in', note='', busy=false, recovery=null, syncing=null, lastPush='', typed='';
const text=e=>{const c=e.code||'',m=String(e.message);
 if(m==='session')return t('انتهت صلاحية الجلسة، سجّل دخول من جديد.','Your session expired. Sign in again.');
 if(/failed to fetch|networkerror|load failed/i.test(m))return navigator.onLine===false?t('لا يوجد اتصال بالإنترنت.','No internet connection.'):t('تعذر الاتصال بخادم المصادقة.','Could not reach the sign-in server.');
 if(c==='invalid_credentials')return t('البريد غير مسجل أو كلمة المرور غير صحيحة. إذا نسيتها اضغط «نسيت كلمة المرور؟».','Unknown email or wrong password. Use “Forgot password?” if needed.');
 if(c==='email_not_confirmed')return t('البريد الإلكتروني غير مؤكد. افتح رسالة التأكيد ببريدك.','Email not confirmed. Open the confirmation email.');
 if(c==='user_already_exists'||/already registered/i.test(m))return t('هذا البريد عنده حساب. سجّل دخول.','This email already has an account. Sign in.');
 if(c==='weak_password')return t('كلمة المرور ضعيفة.','Password is too weak.');
 if(c==='same_password')return t('اختر كلمة مرور غير القديمة.','Choose a different password.');
 if(c==='email_address_not_authorized')return t('خدمة البريد بعدها ما مفعّلة لهذا العنوان.','Email sending is not set up for this address yet.');
 if(e.status===429)return t('محاولات كثيرة، انتظر شوية.','Too many attempts. Wait a little.');
 if(e.status>=500)return t('خادم المصادقة بيه مشكلة، حاول لاحقاً.','The sign-in server has a problem. Try later.');
 return t('ما نجحت العملية: ','Failed: ')+m};

// ---- sync ----
const local=()=>({plants:mine.map(({sure,...p})=>p),gone:load('gone',[]),lang:L,welcomeEvery:load('welcomeEvery',false),name:load('uname',''),avatar:load('avatar','')});
function merge(server){const gone=[...new Set([...(server.gone||[]),...load('gone',[])])],all=new Map();
 for(const p of [...(server.plants||[]),...mine]){const o=all.get(p.id);if(!o){all.set(p.id,{...p,log:[...(p.log||[])]});continue}
  o.last=o.last>p.last?o.last:p.last;const seen=new Set(o.log.map(x=>x.d+x.x));o.log.push(...(p.log||[]).filter(x=>!seen.has(x.d+x.x)));o.log.sort((a,b)=>b.d.localeCompare(a.d))}
 gone.forEach(i=>all.delete(i));return {plants:[...all.values()],gone:gone.slice(-500)}}
const stamp=()=>{for(const p of mine)p.id??=Date.now().toString(36)+Math.random().toString(36).slice(2,8)};
// plants removed on this phone since the last sync are remembered so other phones drop them too
function track(){stamp();const ids=new Set(mine.map(p=>p.id)),gone=load('gone',[]),miss=load('synced',[]).filter(i=>!ids.has(i)&&!gone.includes(i));if(miss.length)save('gone',[...gone,...miss])}
function forget(){mine=[];for(const k of ['mine','gone','synced','uname','avatar','owner','fresh','uacache','rem'])try{localStorage.removeItem(k)}catch{}lastPush=''}
async function sync(pull){if(syncing)return syncing;const s=A.session();if(!s)return;
 syncing=(async()=>{const uid=s.user.id;
  if(load('owner',null)&&load('owner',null)!==uid)forget();   // never mix two accounts
  const first=load('owner',null)!==uid;track();
  if(!pull&&!first&&JSON.stringify(local())===lastPush)return;
  const row=(await A.api('/rest/v1/user_data?select=data&user_id=eq.'+uid))[0]?.data||{};
  if(A.session()?.user.id!==uid)return;
  const m=merge(row);mine=m.plants;save('mine',mine);save('gone',m.gone);
  if(first||pull){if(row.lang){L=row.lang;save('lang',L)}if('welcomeEvery'in row)save('welcomeEvery',row.welcomeEvery);if(row.name)save('uname',row.name);if(row.avatar)save('avatar',row.avatar)}
  save('owner',uid);
  const data=local();
  if(JSON.stringify(data)!==JSON.stringify(row))await A.api('/rest/v1/user_data?on_conflict=user_id',{method:'POST',body:{user_id:uid,data,updated_at:new Date().toISOString()},prefer:'resolution=merge-duplicates,return=minimal'});
  save('synced',mine.map(p=>p.id));lastPush=JSON.stringify(local())})();
 try{await syncing}finally{syncing=null}}
const quiet=pull=>sync(pull).then(()=>{if(!/INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName))render()}).catch(e=>{if(e.message==='session'){note=text(e);render()}});
let timer;const later=()=>{if(!A.session())return;clearTimeout(timer);timer=setTimeout(()=>{track();if(JSON.stringify(local())!==lastPush)quiet(false)},1200)};
['click','change','keyup'].forEach(n=>document.addEventListener(n,later));
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&A.session())quiet(true)});
window.addEventListener('online',()=>A.session()&&quiet(true));

// ---- screens ----
const field=(n,ph,type,extra='')=>`<input name="${n}" type="${type}" placeholder="${ph}" required dir="ltr" ${extra}>`;
const msg=()=>note?`<div class="g">ℹ️ ${esc(note)}</div>`:'';
const pw=()=>t('كلمة المرور (8 أحرف على الأقل)','Password (8+ characters)');
function form(){
 if(recovery)return msg()+`<form class="g" data-u="newpass"><b>${t('كلمة مرور جديدة للحساب','New password for')}</b><br><small dir="ltr">${esc(recovery.user.email)}</small>${field('pass',pw(),'password','minlength="8" autocomplete="new-password"')}<button ${busy?'disabled':''}>${t('حفظ','Save')}</button> <button type="button" data-u-btn="cancel">${t('إلغاء','Cancel')}</button></form>`;
 const email=field('email',t('البريد الإلكتروني','Email'),'email',`autocomplete="email" value="${esc(typed)}"`);
 if(mode==='forgot')return msg()+`<form class="g" data-u="forgot"><b>${t('استعادة كلمة المرور','Reset password')}</b>${email}<button ${busy?'disabled':''}>${t('أرسل رابط الاستعادة','Send reset link')}</button> <button type="button" data-u-btn="in">${t('رجوع','Back')}</button></form>`;
 return msg()+`<form class="g" data-u="${mode}"><b>${mode==='up'?t('حساب جديد','Create account'):t('تسجيل الدخول','Sign in')}</b>${mode==='up'?`<input name="name" placeholder="${t('اسمك','Your name')}" required maxlength="60">`:''}${email}${field('pass',pw(),'password',`minlength="8" autocomplete="${mode==='up'?'new-password':'current-password'}"`)}<button ${busy?'disabled':''}>${busy?t('لحظة…','Please wait…'):mode==='up'?t('إنشاء الحساب','Create'):t('دخول','Sign in')}</button> <button type="button" data-u-btn="${mode==='up'?'in':'up'}">${mode==='up'?t('عندي حساب','I have an account'):t('حساب جديد','New account')}</button>${mode==='in'?`<br><button type="button" data-u-btn="forgot" style="border:0;background:none;text-decoration:underline">${t('نسيت كلمة المرور؟','Forgot password?')}</button>`:''}</form>`}
H.signIn=form;
V.account=()=>{const s=A.session(),title=sec(t('حسابي','My account'));
 if(window.claude)return title+`<div class="g">${t('الحسابات تشتغل داخل تطبيق الأندرويد.','Accounts work in the Android app.')}</div>`;
 if(!s||recovery)return title+form();
 const av=load('avatar','');
 return title+msg()+`<div class="g" style="text-align:center">${av.startsWith('data:image/jpeg;base64,')?`<img src="${esc(av)}" alt="" style="width:96px;height:96px;border-radius:50%;object-fit:cover">`:'<div style="font-size:3rem">👤</div>'}<br><b>${esc(load('uname',''))}</b><br><small dir="ltr">${esc(s.user.email)}</small></div><form class="g" data-u="profile"><input name="name" value="${esc(load('uname',''))}" placeholder="${t('اسمك','Your name')}" maxlength="60"><small>${t('الصورة الشخصية','Profile picture')}</small><input name="photo" type="file" accept="image/*"><button>${t('حفظ','Save')}</button></form><div class="g"><small>${t('نباتاتك وإعداداتك محفوظة بحسابك وتظهر على أي جهاز تدخل منه.','Your plants and settings are saved to your account.')}</small><div class="row"><button data-u-btn="sync">${t('مزامنة الآن','Sync now')}</button><button data-u-btn="out">${t('تسجيل الخروج','Sign out')}</button></div></div>`};
const more=V.more;V.more=()=>`<div class="g" data-go="account" role="button">👤 <b>${t('حسابي','My account')}</b><br><small>${A.session()?esc(A.session().user.email):t('دخول أو حساب جديد','Sign in or register')}</small></div>`+more();

async function run(fn){if(busy)return;busy=true;note='';render();try{await fn()}catch(e){note=text(e)}busy=false;render()}
async function enter(r){A.setSes(r);mode='in';try{await sync(true)}catch(e){note=text(e)}}
document.addEventListener('submit',e=>{const f=e.target,k=f.dataset.u;if(!k)return;e.preventDefault();const v=Object.fromEntries(new FormData(f)),email=(v.email||'').trim().toLowerCase();if(email)typed=email;
 if(k==='in')run(async()=>enter(await A.api('/auth/v1/token?grant_type=password',{method:'POST',body:{email,password:v.pass}})));
 if(k==='up')run(async()=>{const r=await A.api('/auth/v1/signup',{method:'POST',body:{email,password:v.pass,data:{name:v.name}}});save('uname',v.name);
   if(r.access_token)await enter(r);else{mode='in';note=t('أرسلنا رسالة تأكيد لبريدك. أكّدها ثم سجّل دخول. إذا عندك حساب سابق، استعمله أو استعد كلمة المرور.','Check your email to confirm, then sign in. If you already had an account, use it or reset the password.')}});
 if(k==='forgot')run(async()=>{await A.api('/auth/v1/recover?redirect_to='+encodeURIComponent(REDIRECT),{method:'POST',body:{email}});mode='in';note=t('إذا البريد مسجل، راح يوصلك رابط. افتحه من نفس الموبايل.','If the email is registered you will get a link. Open it on this phone.')});
 if(k==='newpass')run(async()=>{const r=recovery,res=await fetch(A.url+'/auth/v1/user',{method:'PUT',headers:{apikey:A.key,Authorization:'Bearer '+r.access_token,'Content-Type':'application/json'},body:JSON.stringify({password:v.pass})});
   if(!res.ok){const b=await res.json().catch(()=>({})),x=new Error(b.msg||res.status);x.code=b.error_code;x.status=res.status;throw x}
   recovery=null;await enter(r);note=t('تغيرت كلمة المرور.','Password changed.')});
 if(k==='profile')run(async()=>{save('uname',v.name.trim());const file=f.querySelector('input[type=file]').files[0];
   if(file){const im=new Image(),u=URL.createObjectURL(file);await new Promise((ok,no)=>{im.onload=ok;im.onerror=no;im.src=u});const c=document.createElement('canvas'),n=Math.min(im.width,im.height);c.width=c.height=256;c.getContext('2d').drawImage(im,(im.width-n)/2,(im.height-n)/2,n,n,0,0,256,256);URL.revokeObjectURL(u);save('avatar',c.toDataURL('image/jpeg',.82))}
   await sync(false);note=t('انحفظ.','Saved.')})});
document.addEventListener('click',e=>{const a=e.target.closest('[data-u-btn]')?.dataset.uBtn;if(!a)return;
 if(a==='in'||a==='up'||a==='forgot'){mode=a;note='';return render()}
 if(a==='cancel'){recovery=null;return render()}
 if(a==='sync')run(async()=>{await sync(true);note=t('تمت المزامنة.','Synced.')});
 if(a==='out')run(async()=>{await sync(false);   // fails offline, so unsynced data is not thrown away
   try{await A.api('/auth/v1/logout?scope=local',{method:'POST'})}catch{}forget();A.setSes(null)})});

// called by the Android app when the reset link opens it
window.hayatRecovery=async url=>{const p=new URLSearchParams(String(url).split('#')[1]||'');tab='account';
 if(p.get('type')!=='recovery'||!p.get('access_token')){note=t('رابط الاستعادة منتهي أو غير صحيح. اطلب رابط جديد.','The reset link expired or is invalid. Request a new one.');mode='forgot';return render()}
 try{const res=await fetch(A.url+'/auth/v1/user',{headers:{apikey:A.key,Authorization:'Bearer '+p.get('access_token')}});if(!res.ok)throw new Error('session');const user=await res.json();
  recovery={access_token:p.get('access_token'),refresh_token:p.get('refresh_token'),expires_in:+p.get('expires_in')||3600,user}}catch(e){note=text(e)}
 document.getElementById('welcome')?.remove();render()};

// check the saved session with the server when the app opens, then restore the account data
if(A.session())(async()=>{try{await A.api('/auth/v1/user');await sync(true)}catch(e){if(e.status===401||e.status===403||e.message==='session'){A.setSes(null);note=text(new Error('session'))}}render()})();
// website: the reset link comes back to this page
if(WEB&&/type=recovery|error_code=/.test(location.hash)){const u=location.href;history.replaceState(null,'',location.pathname);window.hayatRecovery(u)}
render();
})();
