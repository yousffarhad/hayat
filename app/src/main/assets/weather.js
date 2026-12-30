// HAYAT weather: 7-day forecast, rain and heat warnings, and a 12-month table. Data: Open-Meteo.com.
(()=>{
const CITY=[['بغداد','Baghdad',33.31,44.37],['البصرة','Basra',30.51,47.78],['نينوى (الموصل)','Mosul',36.34,43.13],['أربيل','Erbil',36.19,44.01],['السليمانية','Sulaymaniyah',35.56,45.43],['دهوك','Duhok',36.87,42.99],['كركوك','Kirkuk',35.47,44.39],['ديالى (بعقوبة)','Baqubah',33.75,44.64],['صلاح الدين (تكريت)','Tikrit',34.6,43.68],['الأنبار (الرمادي)','Ramadi',33.43,43.3],['بابل (الحلة)','Hillah',32.48,44.43],['كربلاء','Karbala',32.62,44.02],['النجف','Najaf',32.0,44.33],['القادسية (الديوانية)','Diwaniyah',31.99,44.93],['واسط (الكوت)','Kut',32.51,45.82],['ميسان (العمارة)','Amarah',31.84,47.15],['ذي قار (الناصرية)','Nasiriyah',31.05,46.26],['المثنى (السماوة)','Samawah',31.31,45.28],['حلبجة','Halabja',35.18,45.98]];
const MONTHS=[['كانون الثاني','January','غرس الأشجار المتساقطة وتقليمها','Plant and prune bare-root trees'],['شباط','February','تقليم العنب، وتجهيز شتلات الصيف تحت غطاء','Prune vines; start summer seedlings under cover'],['آذار','March','زراعة الطماطة والفلفل والباذنجان والخيار','Plant tomato, pepper, eggplant, cucumber'],['نيسان','April','زراعة البامية والرقي والبطيخ','Sow okra, watermelon and melon'],['أيار','May','حصاد الشعير والحنطة، وانتظام الري','Harvest barley and wheat; water regularly'],['حزيران','June','ري صباحي أو مسائي وتغطية التربة','Water early or late; mulch'],['تموز','July','حماية النباتات من الحر بالتظليل','Shade plants from extreme heat'],['آب','August','تجهيز عروة الخريف','Prepare the autumn crop'],['أيلول','September','زراعة الجزر والشوندر والسلق','Sow carrot, beet and chard'],['تشرين الأول','October','زراعة الخس والسبانغ والبصل والثوم','Plant lettuce, spinach, onion and garlic'],['تشرين الثاني','November','زراعة الحنطة والشعير والباقلاء','Sow wheat, barley and broad beans'],['كانون الأول','December','حماية النباتات الحساسة من الصقيع','Protect tender plants from frost']];
const ICON=c=>c===0?'☀️':c<=2?'🌤️':c===3?'☁️':c<=48?'🌫️':c<=67?'🌧️':c<=77?'🌨️':c<=82?'🌦️':c<=86?'🌨️':'⛈️';
let place=load('wplace',null)||{i:0}, busy=false, err='', sel=new Date().getMonth();
const at=()=>place.lat!=null?{n:t('موقعي','My location'),lat:place.lat,lon:place.lon}:{n:t(CITY[place.i][0],CITY[place.i][1]),lat:CITY[place.i][2],lon:CITY[place.i][3]};
const key=()=>at().lat.toFixed(2)+','+at().lon.toFixed(2);
const fc=()=>load('wfc',{})[key()], cl=()=>load('wcl',{})[key()];
const keep=(box,k,v)=>{const o=load(box,{});o[k]=v;save(box,o)};
const get=async u=>{const r=await fetch(u);if(!r.ok)throw new Error(r.status);return r.json()};
let tried='';
async function refresh(force){if(window.claude||busy)return;const k=key(),p=at(),f=fc();
 if(!force&&((f&&Date.now()-f.at<36e5&&(cl()||tab!=='weather'))||tried===k+tab))return;tried=k+tab;busy=true;err='';
 const q=`latitude=${p.lat}&longitude=${p.lon}&timezone=auto`;
 try{if(force||!f||Date.now()-f.at>=36e5){const d=await get(`https://api.open-meteo.com/v1/forecast?${q}&forecast_days=7&current=temperature_2m,relative_humidity_2m,precipitation,wind_speed_10m,weather_code&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_sum,precipitation_probability_max,wind_speed_10m_max,et0_fao_evapotranspiration`);keep('wfc',k,{at:Date.now(),c:d.current,d:d.daily})}
  if(tab==='weather'&&!cl()){const y=new Date().getFullYear(),d=(await get(`https://archive-api.open-meteo.com/v1/archive?${q}&start_date=${y-10}-01-01&end_date=${y-1}-12-31&daily=temperature_2m_max,temperature_2m_min,precipitation_sum`)).daily;
   const m=Array.from({length:12},()=>({hi:0,lo:0,n:0,mm:0,wet:0}));
   d.time.forEach((day,j)=>{const x=m[+day.slice(5,7)-1],hi=d.temperature_2m_max[j],lo=d.temperature_2m_min[j],r=d.precipitation_sum[j]||0;if(hi==null||lo==null)return;x.hi+=hi;x.lo+=lo;x.n++;x.mm+=r;if(r>=1)x.wet++});
   keep('wcl',k,{from:y-10,to:y-1,m:m.map(x=>({hi:Math.round(x.hi/x.n),lo:Math.round(x.lo/x.n),mm:Math.round(x.mm/10),wet:Math.round(x.wet/10)}))})}
 }catch{err=t('تعذر جلب الطقس، تأكد من الإنترنت.','Could not load the weather; check the internet.')}
 busy=false;if(tab==='home'||tab==='weather')render()}
const dayName=(s,j)=>j===0?t('اليوم','Today'):j===1?t('باجر','Tomorrow'):new Date(s+'T12:00').toLocaleDateString(L==='ar'?'ar-IQ':'en',{weekday:'long'});
// days of the forecast, skipping any that are already past in a saved copy
const days=f=>f.d.time.map((s,j)=>({s,code:f.d.weather_code[j],hi:f.d.temperature_2m_max[j],lo:f.d.temperature_2m_min[j],mm:f.d.precipitation_sum[j]||0,pr:f.d.precipitation_probability_max[j]??0,wind:f.d.wind_speed_10m_max[j],et:f.d.et0_fao_evapotranspiration?.[j]})).filter(x=>x.s>=today());
const rainy=x=>x.pr>=50||x.mm>=1;
function answer(list){const i=list.findIndex(rainy);
 if(i<0)return t('ما متوقع مطر خلال الأيام الجاية ☀️','No rain expected in the coming days ☀️');
 const x=list[i];return t(`متوقع مطر ${dayName(x.s,i)} 🌧️ (احتمال ${x.pr}%)`,`Rain expected ${dayName(x.s,i)} 🌧️ (${x.pr}% chance)`)}
function alerts(list){const out=[];list.slice(0,4).forEach((x,i)=>{const d=dayName(x.s,i);
 if(x.mm>=10)out.push(t(`⚠️ ${d}: أمطار غزيرة (${x.mm} ملم). تأكد من تصريف الماء.`,`⚠️ ${d}: heavy rain (${x.mm} mm). Check drainage.`));
 else if(rainy(x))out.push(t(`🌧️ ${d}: احتمال مطر ${x.pr}%. راجع التربة قبل السقي.`,`🌧️ ${d}: ${x.pr}% chance of rain. Check the soil before watering.`));
 if(x.hi>=45)out.push(t(`🔥 ${d}: حر شديد ${Math.round(x.hi)}°. ظلل واسقِ صباحاً أو مساءً.`,`🔥 ${d}: extreme heat ${Math.round(x.hi)}°. Shade and water early or late.`));
 if(x.lo<=2)out.push(t(`❄️ ${d}: خطر صقيع ${Math.round(x.lo)}°. غطِّ النباتات الحساسة.`,`❄️ ${d}: frost risk ${Math.round(x.lo)}°. Cover tender plants.`));
 if(x.wind>=40)out.push(t(`💨 ${d}: رياح قوية. ثبت الشتلات.`,`💨 ${d}: strong wind. Support seedlings.`))});
 return out}
const stamp=f=>`<small>${t('آخر تحديث: ','Updated: ')}${new Date(f.at).toLocaleString(L==='ar'?'ar-IQ':'en',{day:'numeric',month:'short',hour:'numeric',minute:'2-digit'})}</small>`;

function homeCard(){const f=fc(),list=f&&days(f);
 return `<div class="g wcard" data-go="weather" role="button">${list?.length?`<span class="wico">${ICON(f.c.weather_code)}</span><div><b>${esc(at().n)} · ${Math.round(f.c.temperature_2m)}°</b><br><small>${esc(answer(list))}</small>${alerts(list).slice(0,1).map(a=>`<br><small class="warn">${esc(a)}</small>`).join('')}</div>`:`<span class="wico">🌦️</span><div><b>${t('الطقس والأمطار','Weather and rain')}</b><br><small>${t('اضغط لمعرفة الحرارة والمطر','Tap for temperature and rain')}</small></div>`}</div>`}

function view(){const f=fc(),c=cl(),list=f?days(f):[],web=location.protocol==='https:'&&!window.claude&&navigator.geolocation;
 const head=sec(t('الطقس والأمطار','Weather and rain'))+`<select id="wcity">${place.lat!=null?`<option value="me" selected>${t('موقعي','My location')}</option>`:''}${CITY.map((x,i)=>`<option value="${i}" ${place.lat==null&&place.i===i?'selected':''}>${t(x[0],x[1])}</option>`).join('')}</select>${web?`<button data-w="me">📍 ${t('استخدم موقعي','Use my location')}</button>`:''}`;
 let now='';
 if(window.claude)now=`<div class="g">${t('الطقس يشتغل بالموقع وبتطبيق الأندرويد.','Weather works on the website and the Android app.')}</div>`;
 else if(!list.length)now=`<div class="g">${esc(err)||t('لحظة…','Loading…')}${err?` <button data-w="reload">${t('إعادة','Retry')}</button>`:''}</div>`;
 else{const a=alerts(list);now=(err?`<div class="g">${esc(err)}</div>`:'')+`<div class="wnow"><span class="wico">${ICON(f.c.weather_code)}</span><b>${Math.round(f.c.temperature_2m)}°</b><small>${t('الرطوبة','Humidity')} ${f.c.relative_humidity_2m}% · ${t('الرياح','Wind')} ${Math.round(f.c.wind_speed_10m)} ${t('كم/س','km/h')}</small></div>
 <div class="g wq"><small>${t('هل راح تمطر؟','Will it rain?')}</small><br><b>${esc(answer(list))}</b></div>${a.length?`<div class="g walert">${a.map(x=>`<p>${esc(x)}</p>`).join('')}</div>`:''}
 <div class="g">${list.map((x,i)=>`<div class="wday"><span>${dayName(x.s,i)}</span><span>${ICON(x.code)}</span><span>💧${x.pr}%</span><b dir="ltr">${Math.round(x.hi)}° / ${Math.round(x.lo)}°</b></div>`).join('')}</div>${stamp(f)} <button data-w="reload">${t('تحديث','Refresh')}</button>`}
 const m=MONTHS[sel],table=sec(t('جدول الأشهر','Month by month'))+`<div class="g wtable"><table><tr><th>${t('الشهر','Month')}</th><th>${t('العظمى','High')}</th><th>${t('الصغرى','Low')}</th><th>${t('مطر ملم','Rain mm')}</th><th>${t('أيام مطر','Wet days')}</th></tr>${MONTHS.map((x,i)=>{const d=c?.m[i];return `<tr data-m="${i}" class="${i===sel?'on':''}"><td>${t(x[0],x[1])}</td><td>${d?d.hi+'°':'–'}</td><td>${d?d.lo+'°':'–'}</td><td>${d?d.mm:'–'}</td><td>${d?d.wet:'–'}</td></tr>`}).join('')}</table><small>${c?t(`معدلات ${c.from}–${c.to} لمدينتك`,`Averages ${c.from}–${c.to} for your city`):t('المعدلات تنزل عند توفر الإنترنت','Averages load when online')}</small></div>
 <div class="g"><b>${t(m[0],m[1])}</b><br>🌱 ${t(m[2],m[3])}<br><small>${t('إرشاد عام لوسط العراق؛ يختلف حسب منطقتك. اضغط على أي شهر.','General guidance for central Iraq; varies by area. Tap any month.')}</small></div>`;
 return head+now+table+`<small>${t('بيانات الطقس: ','Weather data: ')}<a href="https://open-meteo.com/">Open-Meteo.com</a> · ${t('التوقعات ممكن تخطئ.','Forecasts can be wrong.')}</small>`}

window.HW={list:()=>{const f=fc();return f?days(f):[]}};
V.weather=()=>{setTimeout(refresh);return view()};
const home=V.home;V.home=()=>{setTimeout(refresh);return home().replace('<button class="searchbar"',homeCard()+'<button class="searchbar"')};
const more=V.more;V.more=()=>more()+`<div class="g" data-go="weather" role="button">🌦️ <b>${t('الطقس وجدول الأشهر','Weather and monthly table')}</b></div>`;
document.addEventListener('change',e=>{if(e.target.id!=='wcity'||e.target.value==='me')return;place={i:+e.target.value};save('wplace',place);tried='';err='';render()});
document.addEventListener('click',e=>{const m=e.target.closest('tr[data-m]');if(m){sel=+m.dataset.m;return render()}
 const b=e.target.closest('[data-w]');if(!b)return;
 if(b.dataset.w==='reload'){tried='';refresh(true);return}
 navigator.geolocation.getCurrentPosition(p=>{place={lat:+p.coords.latitude.toFixed(2),lon:+p.coords.longitude.toFixed(2)};save('wplace',place);tried='';render()},()=>{err=t('ما سمحت بالوصول للموقع، اختر المحافظة.','Location not allowed; pick a governorate.');render()})});
render();
})();
