// HAYAT ANIMAL ENCYCLOPEDIA: encyclopedia, "my animals" (Supabase, per account) and assistant context.
(()=>{
const A=window.HG?.auth; let D=window.ANIMALS; if(!D)return;
const uid=()=>A?.session()?.user.id;
const tx=(ar,en)=>esc(t(ar,en)||''), both=v=>tx(v?.[0],v?.[1]);
let view='list', cur=null, from='list', q='', cf='', ef='', draft=null, note='', busy=false, rows=null, rowsUid=null, rowsErr='', showArch=false, sure=null, lim=40;
const imgs=load('aimg',{}), pics={};
const by=id=>D.sp.find(s=>s.id===id);
const nm=s=>s?t(s.ar,s.en):t('نوع غير معروف','Unknown');
const sorted=a=>[...a].sort((x,y)=>nm(x).localeCompare(nm(y),L));
const top=()=>scrollTo(0,0);

// ---- newer encyclopedia entries added by an admin in Supabase ----
function merge(db){if(!db?.sp?.length)return;const sp=new Map(D.sp.map(s=>[s.id,s])),br={},img={};
 for(const b of db.br)(br[b.species_id]??=[]).push([b.name_ar,b.name_en]);
 for(const i of db.img)if(i.url&&i.url.startsWith('https://'))img[i.species_id]={u:i.url,p:i.page_url,s:i.source};
 for(const r of db.sp)sp.set(r.id,{id:r.id,i:r.emoji||'🐾',ar:r.name_ar,en:r.name_en,sci:r.sci_name,g:r.care_group,c:r.category_id,envs:r.envs||[],tags:r.tags||[],oa:r.origin_ar,oe:r.origin_en,diet:r.diet_ar?[r.diet_ar,r.diet_en]:null,life:r.lifespan,da:r.desc_ar,de:r.desc_en,breeds:br[r.id]||[],img:img[r.id]});
 const guides={...D.guides};for(const g of db.g)guides[g.id]={c:g.category_id,env:[g.env_ar,g.env_en],care:[g.care_ar,g.care_en],health:[g.health_ar,g.health_en],repro:[g.repro_ar,g.repro_en]};
 D={...D,sp:[...sp.values()],guides}}
let fetched=false;
async function remote(){if(fetched||window.claude||!A)return;fetched=true;
 try{const [sp,br,g,img]=await Promise.all(['animal_species','animal_breeds','animal_care_guides','animal_images'].map(x=>A.api('/rest/v1/'+x+'?select=*')));const db={sp,br,g,img};save('adb',db);merge(db);if(tab==='animals'&&view==='list')list$()}catch{fetched=false}}
merge(load('adb',null));

// ---- pictures: the article image on Wikipedia, loaded when shown and credited ----
const pic=s=>s.img||imgs[s.sci];
let asking=false;
async function pictures(){if(asking||window.claude)return;
 const need=[...new Set([...document.querySelectorAll('[data-pic]')].map(e=>by(e.dataset.pic)?.sci).filter(x=>x&&!(x in imgs)))].slice(0,40);if(!need.length)return;
 asking=true;let ok=false;
 try{const r=await (await fetch('https://en.wikipedia.org/w/api.php?action=query&format=json&origin=*&redirects=1&prop=pageimages|info&inprop=url&piprop=thumbnail|name&pithumbsize=500&pilimit=50&titles='+encodeURIComponent(need.join('|')))).json();
  const Q=r.query,step=(list,x)=>list?.find(m=>m.from===x)?.to||x,pages=Object.values(Q.pages);
  for(const sci of need){const title=step(Q.redirects,step(Q.normalized,sci)),p=pages.find(p=>p.title===title);
   imgs[sci]=p?.thumbnail?{u:p.thumbnail.source,p:p.pageimage?'https://commons.wikimedia.org/wiki/File:'+encodeURIComponent(p.pageimage):p.fullurl,s:'Wikimedia'}:null}
  save('aimg',imgs);ok=true}catch{}
 asking=false;
 if(ok){document.querySelectorAll('[data-pic]').forEach(e=>{const s=by(e.dataset.pic),i=s&&pic(s);if(i&&!e.querySelector('img'))e.insertAdjacentHTML('beforeend',`<img src="${esc(i.u)}" alt="" loading="lazy">`)});pictures()}}
document.addEventListener('error',e=>{if(e.target.tagName==='IMG'&&e.target.closest('.apic'))e.target.remove()},true);
const art=(s,cls='')=>{const i=s&&pic(s);return `<div class="apic ${cls}" data-pic="${s?.id||''}"><span>${s?.i||'🐾'}</span>${i?`<img src="${esc(i.u)}" alt="${esc(nm(s))}" loading="lazy">`:''}</div>`};

// ---- search and filters ----
const hay=s=>norm([s.ar,s.en,s.sci,...s.breeds.flat()].join(' '));
const found=()=>sorted(D.sp.filter(s=>(!cf||s.c===cf||s.tags.includes(cf))&&(!ef||s.envs.includes(ef))&&(!q.trim()||hay(s).includes(norm(q.trim())))));
const cardA=s=>`<div class="g acard" role="button" data-an="show" data-id="${esc(s.id)}">${art(s)}<b>${esc(nm(s))}</b><small dir="ltr">${esc(s.sci)}</small></div>`;
const results=()=>{const r=found();return `<small>${r.length} ${t('نوع','species')}</small>`+(r.length?`<div class="agrid">${r.slice(0,lim).map(cardA).join('')}</div>${r.length>lim?`<button data-an="more">${t('عرض المزيد','Show more')}</button>`:''}`:`<div class="g">${t('ماكو نتيجة.','No results.')}</div>`)};
const suggest=()=>{const k=norm(q.trim());if(k.length<2)return'';const h=sorted(D.sp.filter(s=>norm(s.ar).replace(/^ال/,'').startsWith(k.replace(/^ال/,''))||norm(s.en).startsWith(k)||norm(s.sci).startsWith(k))).slice(0,5);
 return h.map(s=>`<button type="button" data-an="show" data-id="${esc(s.id)}">${s.i} ${esc(nm(s))}</button>`).join('')};
function list$(){const l=$('#alist');if(!l)return;l.innerHTML=results();$('#asug').innerHTML=suggest();pictures()}

const tabs=()=>`<div class="chips"><button data-an="tab" data-v="list" class="${view==='list'?'on':''}">📖 ${t('الموسوعة','Encyclopedia')}</button><button data-an="tab" data-v="mine" class="${view==='mine'?'on':''}">🐾 ${t('حيواناتي','My animals')}</button></div>`;
const chip=(k,v)=>`<button data-an="cf" data-v="${k}" class="${cf===k?'on':''}">${v[2]} ${t(v[0],v[1])}</button>`;
const listView=()=>sec(t('موسوعة الحيوانات','Animal encyclopedia'))+tabs()+
 `<input id="aq" type="search" value="${esc(q)}" placeholder="${t('ابحث بالعربي أو الإنكليزي أو الاسم العلمي','Search: Arabic, English or scientific name')}"><div class="chips" id="asug">${suggest()}</div>`+
 `<div class="chips">${chip('',['الكل','All','🐾'])}${Object.entries(D.cats).map(e=>chip(...e)).join('')}</div><div class="chips">${Object.entries(D.tags).map(e=>chip(...e)).join('')}</div>`+
 `<select id="aenv"><option value="">${t('كل البيئات','All environments')}</option>${Object.entries(D.envs).map(([k,v])=>`<option value="${k}" ${ef===k?'selected':''}>${t(v[0],v[1])}</option>`).join('')}</select><div id="alist">${results()}</div>`;

function detail(){const s=by(cur);if(!s){view='list';return listView()}const g=D.guides[s.g]||{},i=pic(s);
 const row=(h,v)=>`<div class="g"><b>${h}</b><br>${v||`<small>${t('غير متوفر','Not available')}</small>`}</div>`;
 return `<button data-an="back">${t('رجوع','Back')}</button><div class="g" style="margin-top:10px;text-align:center">${art(s,'big')}${i?`<small><a href="${esc(i.p||i.u)}">${t('مصدر الصورة: ','Image source: ')}${esc(i.s)}</a></small>`:''}<h2>${esc(s.ar)} · ${esc(s.en)}</h2><i dir="ltr">${esc(s.sci)}</i><p>${tx(s.da,s.de)}</p><button data-an="add" data-id="${esc(s.id)}">➕ ${t('إضافة إلى حيواناتي','Add to my animals')}</button> <button data-an="ask" data-id="${esc(s.id)}">🤖 ${t('اسأل المساعد','Ask the assistant')}</button></div>`+
 row(t('التصنيف','Classification'),[D.cats[s.c],...s.tags.map(x=>D.tags[x])].filter(Boolean).map(v=>esc(t(v[0],v[1]))).join(' · '))+
 row(t('السلالات','Breeds'),s.breeds.map(b=>tx(b[0],b[1])).join('، '))+
 row(t('الموطن الأصلي','Native range'),tx(s.oa,s.oe))+
 row(t('البيئة المناسبة','Suitable environment'),s.envs.map(e=>esc(t(...D.envs[e]||[e,e]))).join('، ')+(g.env?'<br>'+both(g.env):''))+
 row(t('الغذاء المناسب','Diet'),s.diet&&both(s.diet))+
 row(t('متوسط العمر التقريبي','Typical lifespan (approx.)'),s.life&&esc(s.life)+' '+t('سنة','years'))+
 row(t('التكاثر','Reproduction'),g.repro&&both(g.repro))+row(t('العناية الأساسية','Basic care'),g.care&&both(g.care))+row(t('الصحة والوقاية','Health and prevention'),g.health&&both(g.health))+
 `<small>${t('معلومات عامة تعليمية، وبعضها على مستوى المجموعة وليس النوع بالضبط. للمرض أو العلاج راجع طبيباً بيطرياً.','General educational information, partly for the whole group rather than the exact species. For illness or treatment see a vet.')}</small>`}

// ---- my animals (Supabase, one account each) ----
const err=e=>e.message==='session'?t('انتهت الجلسة، سجّل دخول من جديد.','Session expired, sign in again.'):/fetch|network/i.test(e.message)?t('ماكو اتصال بالإنترنت.','No internet connection.'):t('ما نجحت العملية: ','Failed: ')+e.message;
let loading=false;
async function refresh(){const id=uid();if(!id||loading)return;loading=true;
 try{const r=await A.api('/rest/v1/user_animals?select=*&order=created_at.desc');if(uid()===id){rows=r;rowsUid=id;rowsErr='';save('uacache',{uid:id,rows:r})}}catch(e){rowsErr=err(e);const c=load('uacache',null);if(c?.uid===id){rows=c.rows;rowsUid=id}else{rows=[];rowsUid=id}}
 loading=false;if(tab==='animals'&&view==='mine')render();photos()}
async function photos(){if(!uid())return;let got=false;
 for(const r of rows||[])if(r.photo_path&&!pics[r.photo_path])try{pics[r.photo_path]=URL.createObjectURL(await A.api('/storage/v1/object/authenticated/animal-photos/'+r.photo_path,{raw:true}));got=true}catch{}
 if(got&&tab==='animals'&&view==='mine')render()}
const sexes={unknown:['غير معروف','Unknown'],male:['ذكر','Male'],female:['أنثى','Female'],mixed:['مختلط','Mixed']};
const record=r=>{const s=by(r.species_id);return `<div class="g">${r.photo_path&&pics[r.photo_path]?`<div class="apic big"><img src="${pics[r.photo_path]}" alt=""></div>`:art(s,'big')}<b>${esc(r.nickname||nm(s))}</b> × ${+r.qty}<br><small>${esc(nm(s))}${r.breed?' · '+esc(r.breed):''}<br>${t('الجنس','Sex')}: ${t(...sexes[r.sex]||sexes.unknown)}${r.age?' · '+t('العمر','Age')+': '+esc(r.age):''}<br>${t('تاريخ الإضافة','Added')}: <span dir="ltr">${esc(r.added_on)}</span></small>${r.notes?`<p class="msg">${esc(r.notes)}</p>`:''}<div class="row"><button data-an="edit" data-id="${r.id}">${t('تعديل','Edit')}</button><button data-an="arch" data-id="${r.id}">${r.archived?t('استرجاع','Restore'):t('أرشفة','Archive')}</button><button data-an="del" data-id="${r.id}">${sure===r.id?t('متأكد؟ اضغط للحذف','Sure? Tap to delete'):t('حذف','Delete')}</button>${s?`<button data-an="show" data-id="${esc(s.id)}">${t('معلومات النوع','Species info')}</button>`:''}</div></div>`};
function mineView(){const head=sec(t('حيواناتي','My animals'))+tabs();
 if(window.claude)return head+`<div class="g">${t('حيواناتي تشتغل داخل تطبيق الأندرويد.','My animals works in the Android app.')}</div>`;
 if(!uid())return head+`<div class="g">${t('سجّل دخول حتى تنحفظ حيواناتك بحسابك.','Sign in to save your animals to your account.')}<br><button data-go="account">${t('تسجيل الدخول','Sign in')}</button></div>`;
 if(rowsUid!==uid()){rows=null;setTimeout(refresh);return head+`<div class="g">${t('لحظة…','Loading…')}</div>`}
 if(!rows)return head;
 const live=rows.filter(r=>!r.archived),arch=rows.filter(r=>r.archived),total=live.reduce((n,r)=>n+r.qty,0);
 const count=key=>Object.entries(live.reduce((o,r)=>{const k=key(r);o[k]=(o[k]||0)+r.qty;return o},{})).sort((a,b)=>b[1]-a[1]).map(([k,n])=>`<div class="arow"><span>${esc(k)}</span><b>${n}</b></div>`).join('');
 return head+(rowsErr?`<div class="g">ℹ️ ${esc(rowsErr)} <button data-an="reload">${t('تحديث','Refresh')}</button></div>`:'')+(note?`<div class="g">ℹ️ ${esc(note)}</div>`:'')+
 `<div class="stats"><div class="g"><b>${total}</b><small>${t('إجمالي الحيوانات','animals')}</small></div><div class="g"><b>${new Set(live.map(r=>r.species_id)).size}</b><small>${t('أنواع','species')}</small></div></div>`+
 (live.length?`<div class="g"><b>${t('حسب النوع','By species')}</b>${count(r=>nm(by(r.species_id)))}</div><div class="g"><b>${t('حسب التصنيف','By category')}</b>${count(r=>{const c=D.cats[by(r.species_id)?.c];return c?t(c[0],c[1]):'?'})}</div>`:`<div class="g">${t('بعد ما ضايف حيوان.','No animals yet.')}</div>`)+
 `<button data-an="add">➕ ${t('إضافة حيوان','Add an animal')}</button>`+live.map(record).join('')+
 (arch.length?`<button data-an="showarch">${t('الأرشيف','Archive')} (${arch.length})</button>`+(showArch?arch.map(record).join(''):''):'')}

const blank=id=>({id:null,species_id:id||'',breed:'',other:'',nickname:'',qty:1,age:'',sex:'unknown',added_on:today(),notes:'',photo_path:null,blob:null,preview:''});
function breedOptions(){const s=by(draft.species_id),list=(s?.breeds||[]).map(b=>t(b[0],b[1]));
 return `<option value="">${t('بدون / غير معروف','None / unknown')}</option>`+list.map(b=>`<option ${draft.breed===b?'selected':''}>${esc(b)}</option>`).join('')+`<option value="*" ${draft.breed==='*'?'selected':''}>${t('أخرى (اكتبها)','Other (type it)')}</option>`}
function formView(){const d=draft,v=k=>esc(d[k]??'');
 const opts=Object.entries(D.cats).map(([k,c])=>`<optgroup label="${t(c[0],c[1])}">${sorted(D.sp.filter(s=>s.c===k)).map(s=>`<option value="${esc(s.id)}" ${d.species_id===s.id?'selected':''}>${esc(nm(s))}</option>`).join('')}</optgroup>`).join('');
 return `<button data-an="back">${t('رجوع','Back')}</button>${note?`<div class="g">ℹ️ ${esc(note)}</div>`:''}<form class="g" id="aform" style="margin-top:10px"><b>${d.id?t('تعديل السجل','Edit record'):t('إضافة إلى حيواناتي','Add to my animals')}</b>
 <small>${t('النوع','Species')}</small><select name="species_id" required><option value="">${t('اختر من الموسوعة','Choose')}</option>${opts}</select>
 <small>${t('السلالة','Breed')}</small><select name="breed">${breedOptions()}</select><input name="other" value="${v('other')}" maxlength="80" placeholder="${t('اسم السلالة','Breed name')}" ${d.breed==='*'?'':'hidden'}>
 <small>${t('الاسم أو اللقب','Name')}</small><input name="nickname" value="${v('nickname')}" maxlength="60">
 <small>${t('العدد','Count')}</small><input name="qty" type="number" inputmode="numeric" min="1" max="100000" value="${v('qty')}" required>
 <small>${t('العمر التقريبي','Approximate age')}</small><input name="age" value="${v('age')}" maxlength="40" placeholder="${t('مثال: سنتين','e.g. 2 years')}">
 <small>${t('الجنس','Sex')}</small><select name="sex">${Object.entries(sexes).map(([k,x])=>`<option value="${k}" ${d.sex===k?'selected':''}>${t(x[0],x[1])}</option>`).join('')}</select>
 <small>${t('صورة حيوانك','Photo')}</small>${d.preview||pics[d.photo_path]?`<div class="apic big"><img src="${d.preview||pics[d.photo_path]}" alt=""></div>`:''}<input name="photo" type="file" accept="image/*">
 <small>${t('تاريخ الإضافة','Date added')}</small><input name="added_on" type="date" value="${v('added_on')}" required>
 <small>${t('ملاحظات','Notes')}</small><textarea name="notes" maxlength="2000" rows="3">${v('notes')}</textarea>
 <button ${busy?'disabled':''}>${busy?t('لحظة…','Saving…'):t('حفظ','Save')}</button></form>`}

async function shrink(file){const im=new Image(),u=URL.createObjectURL(file);await new Promise((ok,no)=>{im.onload=ok;im.onerror=no;im.src=u});const k=Math.min(1,1024/Math.max(im.width,im.height)),c=document.createElement('canvas');c.width=Math.round(im.width*k);c.height=Math.round(im.height*k);c.getContext('2d').drawImage(im,0,0,c.width,c.height);URL.revokeObjectURL(u);return new Promise(ok=>c.toBlob(ok,'image/jpeg',.82))}
const drop=path=>A.api('/storage/v1/object/animal-photos/'+path,{method:'DELETE'}).catch(()=>{});
async function saveForm(){if(busy)return;const d=draft;if(!by(d.species_id))return;busy=true;note='';render();
 let path=d.photo_path,fresh=null;
 try{if(d.blob){fresh=uid()+'/'+crypto.randomUUID()+'.jpg';await A.api('/storage/v1/object/animal-photos/'+fresh,{method:'POST',body:d.blob,type:'image/jpeg'});path=fresh}
  const body={species_id:d.species_id,breed:(d.breed==='*'?d.other.trim():d.breed)||null,nickname:d.nickname.trim()||null,qty:Math.min(100000,Math.max(1,parseInt(d.qty,10)||1)),age:d.age.trim()||null,sex:d.sex,added_on:d.added_on||today(),notes:d.notes.trim()||null,photo_path:path,updated_at:new Date().toISOString()};
  await A.api('/rest/v1/user_animals'+(d.id?'?id=eq.'+d.id:''),{method:d.id?'PATCH':'POST',body,prefer:'return=minimal'});
  if(fresh&&d.photo_path)drop(d.photo_path);
  draft=null;view='mine';rowsUid=null;top()}catch(e){note=err(e);if(fresh)drop(fresh)}
 busy=false;render()}
async function change(fn){if(busy)return;busy=true;note='';try{await fn();await refresh()}catch(e){note=err(e)}busy=false;render()}

const open_=v=>{view=v;note='';sure=null;top();render()};
document.addEventListener('click',e=>{const b=e.target.closest('[data-an]');if(!b||tab!=='animals')return;const {an,id,v}=b.dataset,r=rows?.find(x=>x.id===id);
 if(an==='tab')return open_(v);
 if(an==='cf'){cf=cf===v?'':v;lim=40;return render()}
 if(an==='more'){lim+=40;return list$()}
 if(an==='show'){if(view!=='detail')from=view==='form'?'list':view;cur=id;return open_('detail')}
 if(an==='back')return goBack();
 if(an==='add'){if(!uid())return open_('mine');draft=blank(id);return open_('form')}
 if(an==='ask'){const s=by(id);tab='ai';render();const i=$('#ask');if(i)i.value=t('شلون أعتني بـ ','How do I care for a ')+nm(s)+t('؟','?');return}
 if(an==='reload'){rowsUid=null;return render()}
 if(an==='showarch'){showArch=!showArch;return render()}
 if(!r)return;
 if(an==='edit'){const s=by(r.species_id),known=(s?.breeds||[]).some(x=>x.includes(r.breed)),b2=(s?.breeds||[]).find(x=>x.includes(r.breed));
  draft={...blank(),...r,breed:!r.breed?'':known?t(b2[0],b2[1]):'*',other:known?'':r.breed||'',nickname:r.nickname||'',age:r.age||'',notes:r.notes||''};return open_('form')}
 if(an==='arch')return change(()=>A.api('/rest/v1/user_animals?id=eq.'+id,{method:'PATCH',body:{archived:!r.archived,updated_at:new Date().toISOString()},prefer:'return=minimal'}));
 if(an==='del'){if(sure!==id){sure=id;return render()}sure=null;return change(async()=>{await A.api('/rest/v1/user_animals?id=eq.'+id,{method:'DELETE'});if(r.photo_path)await drop(r.photo_path)})}});
const field=e=>{const f=e.target;if(f.id==='aq'){if(e.type!=='input')return;q=f.value;lim=40;return list$()}
 if(f.id==='aenv'){ef=f.value;lim=40;return list$()}
 if(!draft||!f.closest?.('#aform')||f.name==='photo')return;draft[f.name]=f.value;
 if(f.name==='species_id'){draft.breed='';draft.other='';$('#aform [name=breed]').innerHTML=breedOptions();$('#aform [name=other]').hidden=true}
 if(f.name==='breed')$('#aform [name=other]').hidden=f.value!=='*'};
document.addEventListener('input',field);
document.addEventListener('change',async e=>{if(e.target.name==='photo'&&e.target.closest('#aform')&&draft){const file=e.target.files[0];if(!file)return;try{draft.blob=await shrink(file);draft.preview=URL.createObjectURL(draft.blob)}catch{note=t('تعذر فتح الصورة.','Could not open the image.')}return render()}field(e)});
document.addEventListener('submit',e=>{if(e.target.id!=='aform')return;e.preventDefault();saveForm()});

// ---- app integration ----
V.animals=()=>{if(view==='mine'&&!uid())rows=null;const h=view==='detail'?detail():view==='form'&&draft?formView():view==='mine'?mineView():listView();setTimeout(pictures);remote();return h};
const back=goBack;goBack=function(){if(tab==='animals'&&(view==='detail'||view==='form')){view=view==='form'?'mine':from;note='';top();render();return true}return back()};
IC.paw='<circle cx="6" cy="11" r="2"/><circle cx="10" cy="6" r="2"/><circle cx="15" cy="6" r="2"/><circle cx="19" cy="11" r="2"/><path d="M8 18c0-3 2-5 4.500-5s4.500 2 4.500 5-3 2-4.500 2-4.500 1-4.500-2z"/>';
const tileA=()=>`<div class="tiles" style="margin-top:12px">${tile('animals','paw',t('موسوعة الحيوانات وحيواناتي','Animal encyclopedia & my animals'),D.sp.length+' '+t('نوع','species'),'wide')}</div>`;
const home=V.home;V.home=()=>home().replace(sec(t('هذا الموسم','This season')),tileA()+sec(t('هذا الموسم','This season')));
const more=V.more;V.more=()=>more()+tileA();

// context for the assistant: looks up the encyclopedia before answering
const alias={cat:'قط|بزون|هره|cat',dog:'كلب|كلاب|dog',chicken:'دجاج|ديك|فرخ|chicken|hen',cow:'بقر|عجل|cow|cattle',sheep:'غنم|خروف|نعج|sheep',goat:'ماعز|معز|صخل|عنز|goat',horse:'حصان|خيل|فرس |horse',rabbit:'ارنب|ارانب|rabbit',dromedary:'جمل|ابل|ناقه|camel',pigeon:'حمام |حمامه|طيور الحب|pigeon',duck:'بط |بطه|duck',greyparrot:'ببغاء|parrot',slider:'سلحف|turtle',goldfish:'سمك|سمچ|fish',honeybee:'نحل|bee',buffalo:'جاموس|buffalo'};
window.HA={context(text){const x=' '+norm(text)+' ';
 const hit=D.sp.filter(s=>{const ar=norm(s.ar).replace(/\s*\(.*\)/,'').replace(/^ال/,'');return x.includes(ar)||x.includes(norm(s.en))||x.includes(norm(s.sci))||(alias[s.id]&&new RegExp(norm(alias[s.id])).test(x))}).slice(0,4);
 const info=hit.map(s=>{const g=D.guides[s.g]||{};return `${s.ar} / ${s.en} (${s.sci}): ${s.da}. Diet: ${s.diet?.[1]||'n/a'}. Lifespan years: ${s.life||'n/a'}. Environment: ${g.env?.[1]}. Care: ${g.care?.[1]}. Health: ${g.health?.[1]}. Reproduction: ${g.repro?.[1]}`}).join('\n');
 return `\nYou also help with general animal care. Never diagnose an animal disease and never prescribe treatments, medicines or doses; send those to a veterinarian, urgently when it looks serious.`+(info?`\nHAYAT animal encyclopedia entries (prefer these; say when something is not in them):\n${info}`:'')}};
render();
})();
