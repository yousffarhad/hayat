// HAYAT WELCOME & TEAM. Team names are fixed text and do not depend on user data.
(()=>{
const leaf=(x,y,s,r)=>`<path transform="translate(${x} ${y}) rotate(${r}) scale(${s})" d="M0 0C-4-34 22-52 52-50 54-20 34 4 0 0z"/>`;
const art=`<svg class="wbg" viewBox="0 0 390 800" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><g fill="#3f9b62" opacity=".22">${[[-6,120,2.2,20],[330,70,1.8,-70],[350,330,1.4,-40],[-10,470,1.6,40],[310,720,2.4,-55],[20,790,2,5]].map(a=>leaf(...a)).join('')}</g></svg>`;
const team=[['المبرمج','Developer',[['يوسف فرهاد','Yousif Farhad']],'dev','💻'],['بإشراف الأستاذ','Supervised by',[['الأستاذ فراس','Mr. Firas']],'sup','🎓'],['بمساهمة الطلبة','With contributions from students',[['عبيدة علي','Obaida Ali'],['منتظر أمجد','Muntadher Amjad'],['عبدالله فتحي','Abdullah Fathi'],['مغيرة إبراهيم','Mughira Ibrahim'],['محمد علاء','Mohammed Alaa']],'stu','🌱']];
function draw(w){let d=0;const step=()=>`style="animation-delay:${(1.4+(d++)*.18).toFixed(2)}s"`;
 w.innerHTML=`${art}<div class="wbox"><button id="wlang">${t('English','عربي')}</button><div class="wlogo">${S(IC.leaf)}</div><div class="wname">${t('حياة','HAYAT')}</div>
 <h2>${t('«الحياة تبدأ ببذرة، والمستقبل نصنعه معاً.»','“Life begins with a seed, and we build the future together.”')}</h2>
 <p>${t('معاً نزرع المعرفة، وننشر الوعي، ونصنع مستقبلاً أكثر خضرة.','Together we grow knowledge, spread awareness and build a greener future.')}</p>
 <h3 ${step()}>${t('بكل فخر، وراء هذا المشروع فريق آمن بفكرته','Proudly, behind this project is a team that believed in it')}</h3>
 ${team.map(([ar,en,names,cls,ic])=>`<section class="g ${cls}" ${step()}><small>${ic} ${t(ar,en)}</small><div>${names.map(n=>`<span ${step()}>${t(...n)}</span>`).join('')}</div></section>`).join('')}
 </div><div class="wfoot"><button id="enter">${t('ابدأ رحلتك مع حياة','Start your journey with HAYAT')}</button></div>`;
 w.querySelector('#wlang').onclick=()=>{$('#lang').click();draw(w)};
 w.querySelector('#enter').onclick=()=>{save('welcomeSeen',true);tab='home';open=grp=null;render();w.classList.add('out');setTimeout(()=>w.remove(),500)}}
function show(){if($('#welcome'))return;const w=document.createElement('div');w.id='welcome';w.setAttribute('role','dialog');document.body.appendChild(w);draw(w)}
const back=goBack;goBack=()=>{const w=document.getElementById('welcome');if(w){w.querySelector('#enter').click();return true}return back()};
const more=V.more;V.more=()=>more()+sec(t('شاشة الترحيب','Welcome screen'))+`<div class="g"><label><input id="wevery" type="checkbox" style="width:auto" ${load('welcomeEvery',false)?'checked':''}> ${t('اعرضها عند كل تشغيل','Show on every launch')}</label><br><button id="wshow">${t('عرض الترحيب والفريق','Show welcome and team')}</button></div>`;
document.addEventListener('change',e=>{if(e.target.id==='wevery')save('welcomeEvery',e.target.checked)});
document.addEventListener('click',e=>{if(e.target.closest('#wshow'))show()});
let launched=false;try{launched=sessionStorage.getItem('in');sessionStorage.setItem('in','1')}catch{}
if(!load('welcomeSeen',false)||(load('welcomeEvery',false)&&!launched))show();
render();
})();
