// HAYAT DAILY WISDOM. Religious texts are never typed here (except the short offline set copied from the
// same sources): the app downloads them by reference, once, and keeps them on the device.
// Quran: Tanzil "simple" text + Pickthall's 1930 translation (api.alquran.cloud). Hadith: Sahih al-Bukhari.
(()=>{
const AYAT=['55:6','55:10','80:24','50:9','30:50','56:63','51:22','55:60','99:7','94:5','53:39','16:11'];
// [number in Sahih al-Bukhari, first words, last words (no vowel marks), English meaning — ours, not a published translation]
const HADITH=[[2320,'ما من مسلم يغرس غرسا','صدقة','No Muslim plants a tree or sows a crop from which a bird, a person or an animal eats, but it counts as charity for him.'],
 [2363,'في كل كبد رطبة','اجر','There is a reward for kindness to every living creature.'],
 [3318,'دخلت امراة النار في هرة','خشاش الارض','A woman entered the Fire over a cat she tied up: she neither fed it nor let it find its own food.'],
 [6013,'من لا يرحم','لا يرحم','Whoever shows no mercy will be shown no mercy.'],
 [6021,'كل معروف صدقة','صدقة','Every good deed is charity.'],
 [2072,'ما اكل احد طعاما قط خيرا','من عمل يده','No one has ever eaten better food than what he earned with his own hands.']];
const MOTIVE=[['ازرع الأمل، فكل بداية صغيرة تصنع مستقبلاً عظيماً','Plant hope: every small beginning can build a great future.'],
 ['كن سبباً في جعل الأرض أكثر خضرة','Be a reason the earth grows greener.'],
 ['كما تسقي النبات بالماء، اسقِ أحلامك بالعمل','As you water a plant, water your dreams with work.'],
 ['العطاء للطبيعة عطاء للحياة','Giving to nature is giving to life.'],
 ['شتلة اليوم ظلّ الغد','Today’s seedling is tomorrow’s shade.'],
 ['اصبر على ما تزرع، فالثمر لا يستعجل','Be patient with what you plant; fruit cannot be rushed.'],
 ['رفقك بالحيوان من جمال إنسانيتك','Kindness to animals shows the best of you.'],
 ['قطرة ماء توفّرها اليوم حياة لغدك','A drop saved today is life for tomorrow.']];
const hq=(n,ar,en)=>({k:'h',id:'h'+n,ar,en,ra:`صحيح البخاري (${n}) · صحيح`,re:`Sahih al-Bukhari ${n} · Sahih · meaning`});
const OFFLINE=[{k:'q',id:'q55:6',ar:'وَالنَّجْمُ وَالشَّجَرُ يَسْجُدَانِ',en:'The stars and the trees prostrate.',ra:'سورة الرَّحْمَٰن: 6',re:"Qur'an Ar-Rahmaan 55:6 · Pickthall"},
 hq(6021,'كُلُّ مَعْرُوفٍ صَدَقَةٌ','Every good deed is charity.'),hq(6013,'مَنْ لاَ يَرْحَمُ لاَ يُرْحَمُ','Whoever shows no mercy will be shown no mercy.'),hq(2363,'فِي كُلِّ كَبِدٍ رَطْبَةٍ أَجْرٌ','There is a reward for kindness to every living creature.')];
const saved=load('wis1',{}); for(const x of OFFLINE)saved[x.id]??=x;

// compare without vowel marks and punctuation, but cut the saying out of the untouched source text
function plain(s){let out='';const at=[];for(let i=0;i<s.length;i++){let c=s[i];if(/[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED\u0640]/.test(c))continue;
 if(/[أإآٱ]/.test(c))c='ا';if(!/[\u0621-\u064A]/.test(c))c=' ';if(c===' '&&(out===''||out.endsWith(' ')))continue;out+=c;at.push(i)}return{out,at}}
function cut(text,a,b){const t=plain(text),A=plain(a).out.trim(),B=plain(b).out.trim(),i=t.out.indexOf(A);if(i<0)return null;
 const j=t.out.indexOf(B,A===B?i:i+A.length);if(j<0||j-i>220)return null;let end=t.at[j+B.length-1]+1;while(end<text.length&&/[\u064B-\u065F\u0670]/.test(text[end]))end++;
 return text.slice(t.at[i],end).replace(/["“”«»]/g,'').replace(/\s+/g,' ').trim()}

async function download(){if(window.claude)return;const get=async u=>{const r=await fetch(u);if(!r.ok)throw 0;return r.json()};
 try{for(const ref of AYAT){if(saved['q'+ref])continue;const d=(await get(`https://api.alquran.cloud/v1/ayah/${ref}/editions/quran-simple,en.pickthall`)).data,n=ref.split(':')[1];
   saved['q'+ref]={k:'q',id:'q'+ref,ar:d[0].text.trim(),en:d[1].text.trim(),ra:`سورة ${d[0].surah.name.replace(/^\S+\s+/,'')}: ${n}`,re:`Qur'an ${d[1].surah.englishName} ${ref} · Pickthall`};save('wis1',saved)}
  for(const [n,a,b,en] of HADITH){if(saved['h'+n]?.full)continue;const h=(await get(`https://cdn.jsdelivr.net/gh/fawazahmed0/hadith-api@1/editions/ara-bukhari/${n}.json`)).hadiths?.[0],ar=h&&cut(h.text,a,b);
   if(ar){saved['h'+n]={...hq(n,ar,en),full:true};save('wis1',saved)}}
 }catch{}}

// one verse, one hadith, one phrase, and so on
let i=0,timer,shown='';
function list(){const q=Object.values(saved).filter(x=>x.k==='q'),h=Object.values(saved).filter(x=>x.k==='h'),m=MOTIVE.map(([ar,en])=>({k:'m',ar,en}));
 return Array.from({length:Math.max(q.length,h.length,m.length)*3},(_,n)=>{const a=[q,h,m][n%3];return a[Math.floor(n/3)%a.length]})}
const KIND={q:['📖 قرآن كريم',"📖 Qur'an"],h:['🕌 حديث شريف','🕌 Hadith'],m:['🌱 تحفيز','🌱 Inspiration']};
const bar=document.createElement('button');bar.id='wis';bar.type='button';
const header=document.querySelector('header');header.insertBefore(bar,document.querySelector('#lang'));
function draw(){const l=list(),x=l[i%l.length];shown=L;bar.className=x.k;bar.dir=L==='ar'?'rtl':'ltr';
 bar.innerHTML=`<small>${t(...KIND[x.k])}</small><b>${esc(x.k==='q'?(L==='ar'?'﴿'+x.ar+'﴾':x.en):x.k==='h'?(L==='ar'?'«'+x.ar+'»':x.en):t(x.ar,x.en))}</b>${x.ra?`<em>${esc(t(x.ra,x.re))}</em>`:''}`;
 bar.style.fontSize='';for(let s=12;bar.scrollHeight>76&&s>=10;s--)bar.style.fontSize=s+'px'}
function next(){bar.classList.add('out');setTimeout(()=>{i++;draw()},500)}
const start=()=>{clearInterval(timer);timer=setInterval(()=>{if(!document.hidden&&!bar.hidden)next()},10000)};
bar.onclick=()=>{next();start()};
const sync=()=>{bar.hidden=tab!=='home';if(!bar.hidden&&shown!==L)draw()};
new MutationObserver(sync).observe(document.querySelector('#m'),{childList:true});
sync();start();setTimeout(download,1500);
})();
