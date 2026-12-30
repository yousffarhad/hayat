// HAYAT ANIMAL ENCYCLOPEDIA — stage 1 data. Also the source of the Supabase seed (tools/seed-animals.js).
(()=>{
const CATS={mammals:['الثدييات','Mammals','🐾'],birds:['الطيور','Birds','🐦'],fish:['الأسماك','Fish','🐟'],reptiles:['الزواحف','Reptiles','🦎'],amphibians:['البرمائيات','Amphibians','🐸'],insects:['الحشرات','Insects','🐝'],inverts:['لافقاريات أخرى','Other invertebrates','🦀']};
const TAGS={pet:['حيوانات منزلية','Pets','🏠'],farm:['حيوانات المزارع','Farm animals','🚜'],wild:['حيوانات برية','Wild animals','🦁'],aqua:['حيوانات مائية','Aquatic animals','🌊']};
const ENVS={home:['المنزل','Home'],farm:['المزرعة','Farm'],forest:['الغابات','Forests'],grass:['السهول والمراعي','Grasslands'],desert:['الصحراء','Desert'],mount:['الجبال','Mountains'],fresh:['المياه العذبة','Fresh water'],sea:['البحار','Sea'],polar:['المناطق القطبية','Polar']};
const DIET={carn:['لاحم: اللحوم والفرائس','Carnivore: meat and prey'],herb:['عاشب: النباتات والأعشاب والأوراق','Herbivore: grasses, leaves and plants'],omni:['متنوع التغذية: نباتات وأغذية حيوانية','Omnivore: plant and animal foods'],insect:['حشرات ولافقاريات صغيرة','Insects and small invertebrates'],fishd:['أسماك وكائنات مائية','Fish and aquatic animals'],seed:['حبوب وبذور مع خضار','Seeds and grains with greens'],fruit:['ثمار ورحيق وبراعم','Fruit, nectar and buds'],cat:['غذاء قطط متكامل؛ لا تكفيه وجبات البيت، وتجنب البصل والثوم والشوكولاتة','Complete cat food; avoid onion, garlic and chocolate'],dog:['غذاء كلاب متكامل؛ تجنب الشوكولاتة والعنب والبصل والعظام المطبوخة','Complete dog food; avoid chocolate, grapes, onion and cooked bones'],flake:['علف أسماك مناسب للنوع بكميات صغيرة','Species-appropriate fish food in small amounts'],nectar:['رحيق وحبوب لقاح','Nectar and pollen'],filter:['عوالق وكائنات دقيقة','Plankton and tiny organisms']};
// care guide per group: category | suitable setting | care | health & prevention | reproduction  (AR then EN)
const G={
cat:['mammals','بيت آمن مع مكان راحة وصندوق رمل وخدش','A safe home with a litter box, scratching post and resting spot','ماء نظيف دائماً، تنظيف صندوق الرمل يومياً، لعب وتمشيط الفرو','Fresh water, daily litter cleaning, play and brushing','لقاحات ومكافحة طفيليات حسب إرشاد البيطري، والتعقيم يُناقش معه','Vaccines and parasite control as a vet advises; discuss neutering','تلد صغاراً وترضعهم، والحمل نحو شهرين','Live birth and nursing; pregnancy is about two months'],
dog:['mammals','مساحة للحركة ومأوى يحمي من الحر والبرد','Room to move and shelter from heat and cold','ماء دائم، مشي يومي، تدريب بلطف، لا يُترك بسيارة مغلقة','Water, daily walks, gentle training, never leave in a closed car','لقاح داء الكلب وغيره ومكافحة الطفيليات مع البيطري','Rabies and other vaccines and parasite control with a vet','تلد صغاراً وترضعهم، والحمل نحو شهرين','Live birth and nursing; pregnancy is about two months'],
small:['mammals','قفص أو حظيرة واسعة، أرضية ناعمة، بعيداً عن الحر','A roomy enclosure with soft flooring, away from heat','ماء ونظافة يومية، أشياء للقضم، حمل بلطف','Daily water and cleaning, chew items, gentle handling','راقب الأسنان والشهية؛ توقف الأكل يستدعي البيطري سريعاً','Watch teeth and appetite; not eating needs a vet quickly','تتكاثر بسرعة؛ افصل الذكور عن الإناث إن لم ترغب بالتكاثر','Breed quickly; separate sexes unless breeding is wanted'],
cattle:['mammals','حظيرة جافة جيدة التهوية مع ظل ومرعى','A dry ventilated shed with shade and pasture','ماء وفير، علف متوازن، تنظيف الفرشة، فحص الحوافر','Plenty of water, balanced feed, clean bedding, hoof checks','برنامج لقاحات وطفيليات بيطري، وعزل الحيوان المريض','A veterinary vaccine and parasite plan; isolate sick animals','تلد عادةً عجلاً واحداً، والحمل نحو 9 إلى 11 شهراً','Usually one calf; pregnancy about 9 to 11 months'],
flock:['mammals','حظيرة جافة ومرعى مع ظل','A dry pen and grazing with shade','ماء، أملاح معدنية، قص الصوف أو الحوافر عند الحاجة','Water, mineral salts, shearing and hoof trimming when needed','لقاحات ومكافحة طفيليات مع البيطري','Vaccines and parasite control with a vet','الحمل نحو 5 أشهر، والمولود واحد أو أكثر','Pregnancy about 5 months; one or more young'],
equine:['mammals','إسطبل نظيف ومساحة للحركة','A clean stable and room to exercise','ماء، علف على وجبات، تنظيف الحوافر يومياً','Water, several feeds a day, daily hoof cleaning','العناية بالأسنان والحوافر ولقاحات بيطرية؛ المغص حالة طارئة','Teeth, hoof and vaccine care; colic is an emergency','مولود واحد غالباً، والحمل نحو 11 إلى 13 شهراً','Usually one foal; pregnancy about 11 to 13 months'],
camel:['mammals','أرض جافة واسعة مع ظل','Wide dry ground with shade','ماء وأملاح ورعي متنوع','Water, salt and varied browsing','فحوص بيطرية دورية ومكافحة الطفيليات','Regular vet checks and parasite control','مولود واحد، والحمل نحو سنة أو أكثر قليلاً','One calf; pregnancy a little over a year'],
wildmam:['mammals','موطنها الطبيعي، وليست للتربية المنزلية','Its natural habitat; not a household pet','راقبها من بعيد ولا تطعمها أو تمسكها','Watch from a distance; do not feed or handle','أي عضة أو خدش من حيوان بري يستدعي الطبيب فوراً','Any wild bite or scratch needs a doctor at once','ثدييات تلد وترضع صغارها، ومدة الحمل تختلف حسب النوع','Live birth and nursing; pregnancy varies by species'],
marmam:['mammals','البحار والمحيطات','Seas and oceans','حماية الموطن وعدم الإزعاج','Protect habitat and do not disturb','أبلغ الجهات المختصة عن أي حيوان عالق','Report stranded animals to the authorities','تلد وترضع صغارها في الماء أو على الساحل','Live birth and nursing, in water or on shore'],
poultry:['birds','قن جاف مهوّى مع حماية من المفترسات','A dry ventilated coop safe from predators','ماء نظيف، علف مناسب للعمر، تنظيف القن','Clean water, age-appropriate feed, clean coop','لقاحات ونظافة، واغسل يديك بعد لمسها وأبلغ عن أي نفوق مفاجئ','Vaccines and hygiene; wash hands; report sudden deaths','تضع البيض وتحتضنه','Lays and incubates eggs'],
water:['birds','مأوى جاف مع ماء للسباحة','Dry shelter plus water for swimming','ماء شرب نظيف وتبديل ماء السباحة','Clean drinking water, refresh swimming water','نظافة الماء، ومراقبة الخمول وصعوبة المشي','Keep water clean; watch for lethargy or lameness','تضع البيض وتحتضنه','Lays and incubates eggs'],
pigeon:['birds','برج أو قفص جاف واسع','A roomy dry loft or cage','حبوب متنوعة وحصى دقيق وماء','Mixed grains, grit and water','نظافة البرج، ونظافة اليدين وتجنب غبار المخلفات','Keep the loft clean; avoid droppings dust','تضع غالباً بيضتين ويتناوب الأبوان','Usually two eggs, both parents incubate'],
parrot:['birds','قفص واسع ووقت خارج القفص بمكان آمن','A large cage and safe time outside it','تفاعل يومي وألعاب؛ تجنب الأفوكادو والشوكولاتة ودخان الطبخ','Daily company and toys; no avocado, chocolate or fumes','تغير الريش أو الصوت أو التنفس يستدعي بيطري طيور','Feather, voice or breathing changes need an avian vet','تضع البيض في أعشاش مجوفة','Lays eggs in cavities'],
song:['birds','قفص أفقي واسع بعيداً عن تيارات الهواء','A wide cage away from draughts','حبوب وخضار وماء يومياً وحوض استحمام','Seeds, greens, daily water and a bath','انتفاش مستمر أو قلة أكل تستدعي البيطري','Constant puffing up or low appetite needs a vet','تضع البيض في أعشاش','Lays eggs in nests'],
wildbird:['birds','موطنها الطبيعي','Its natural habitat','مشاهدة دون إزعاج الأعشاش','Observe without disturbing nests','لا تلمس الطيور المريضة أو النافقة','Do not touch sick or dead birds','تضع البيض، وعدده ومكان العش يختلفان','Lays eggs; clutch and nest vary'],
ffish:['fish','حوض بحجم مناسب مع فلتر وماء معالج من الكلور','A suitably sized tank with filter and dechlorinated water','تبديل جزئي للماء، لا تفرط بالإطعام، راقب الحرارة','Partial water changes, no overfeeding, steady temperature','اعزل الأسماك الجديدة؛ أغلب المشاكل من جودة الماء','Quarantine new fish; most problems come from water quality','أغلبها تضع البيض وبعضها يلد','Most lay eggs; some are livebearers'],
mfish:['fish','ماء مالح بملوحة وحرارة ثابتة أو البحر','Stable salt water or the sea','تتطلب خبرة وأجهزة قياس للملوحة','Needs experience and salinity monitoring','الحجر الصحي قبل الإضافة للحوض','Quarantine before adding to a tank','تختلف طرق التكاثر حسب النوع','Reproduction varies by species'],
turtle:['reptiles','مكان واسع مع تدفئة وإضاءة UVB وحسب النوع ماء أو يابسة','Space, heat and UVB light; water or land by species','نظافة، غذاء مناسب للنوع، لا تطلقها بالبرية','Keep clean, feed by species, never release','قد تحمل السالمونيلا؛ اغسل يديك وأبعدها عن الأطفال الصغار','Can carry Salmonella; wash hands, keep from young children','تدفن بيضها في التربة أو الرمل','Buries eggs in soil or sand'],
lizard:['reptiles','حوض بتدرج حراري وإضاءة مناسبة ومخابئ','An enclosure with a heat gradient, lighting and hides','راقب الحرارة والرطوبة حسب النوع','Manage temperature and humidity by species','اغسل يديك بعد لمسها؛ راجع بيطري زواحف','Wash hands after handling; use a reptile vet','أغلبها تضع البيض وبعضها يلد','Most lay eggs; some bear live young'],
snake:['reptiles','موطنها الطبيعي؛ لا تقترب من أي أفعى مجهولة','Natural habitat; never approach an unknown snake','لا تمسكها ولا تقتلها، واتصل بمختص','Do not handle or kill; call a specialist','لدغة الأفعى طارئة: اذهب للمستشفى فوراً، دون شق أو مص','Snakebite is an emergency: hospital now, no cutting or sucking','بعضها يبيض وبعضها يلد','Some lay eggs, some bear live young'],
croc:['reptiles','الأنهار والمستنقعات','Rivers and swamps','خطرة ولا تُربى منزلياً','Dangerous; not a pet','ابتعد عن ضفاف المياه في مناطقها','Keep away from water edges where they live','تضع البيض في أعشاش قرب الماء','Lays eggs in nests near water'],
amph:['amphibians','بيئة رطبة نظيفة بماء خالٍ من الكلور','A clean moist habitat with chlorine-free water','قلّل لمسها لأن جلدها حساس','Avoid handling; the skin is delicate','اغسل يديك قبل اللمس وبعده؛ بعض الأنواع سامة','Wash hands before and after; some are toxic','تضع البيض غالباً في الماء وتمر الصغار بتحول','Usually lays eggs in water; young metamorphose'],
bee:['insects','خلايا في مكان مشمس قرب الأزهار والماء','Hives in sun near flowers and water','تحتاج خبرة ولباس حماية','Needs training and protective gear','اللسع قد يسبب حساسية خطرة: اطلب الإسعاف عند ضيق التنفس','Stings can cause anaphylaxis: call emergency care','الملكة تضع البيض داخل الخلية','The queen lays eggs in the hive'],
insect:['insects','موطنها الطبيعي','Its natural habitat','حماية النحل والملقحات من المبيدات العشوائية','Spare pollinators from careless pesticide use','اتبع ملصق المبيد واستشر مختصاً زراعياً','Follow pesticide labels and ask a local agronomist','تضع البيض وتمر بتحول','Lays eggs and undergoes metamorphosis'],
invert:['inverts','البحر أو الماء العذب أو اليابسة حسب النوع','Sea, fresh water or land by species','حماية الموطن','Protect the habitat','بعضها يلسع أو يقرص؛ لا تلمس المجهول','Some sting or pinch; do not touch unknown ones','تختلف حسب النوع','Varies by species']};
// id|emoji|عربي|English|Scientific|group|envs|tags|المنشأ|Origin|diet|lifespan(years)|وصف|Description|breeds عربي=English;…
const RAW=`
cat|🐈|القط المنزلي|Domestic cat|Felis catus|cat|home|pet|الشرق الأدنى|Near East|cat|12-18|صياد صغير أليف يحب النظافة|A tidy, agile household hunter|فارسي (شيرازي)=Persian;سيامي=Siamese;مين كون=Maine Coon;بريطاني قصير الشعر=British Shorthair;أنغورا التركي=Turkish Angora;سكوتش فولد=Scottish Fold;راغدول=Ragdoll;بنغالي=Bengal;سفينكس=Sphynx;قط محلي=Local mixed
dog|🐕|الكلب|Dog|Canis familiaris|dog|home,farm|pet,farm|أوراسيا|Eurasia|dog|10-15|رفيق وحارس يعيش مع الإنسان منذ آلاف السنين|Companion and guard living with people for millennia|جيرمن شيبرد=German Shepherd;لابرادور=Labrador Retriever;غولدن ريتريفر=Golden Retriever;هاسكي=Siberian Husky;السلوقي=Saluki;دوبرمان=Doberman;روت وايلر=Rottweiler;بودل=Poodle;بيغل=Beagle;تشيواوا=Chihuahua;بوميرانيان=Pomeranian;كلب محلي=Local mixed
rabbit|🐇|الأرنب|Rabbit|Oryctolagus cuniculus|small|home,farm|pet,farm|جنوب غرب أوروبا|South-western Europe|herb|8-12|قارض المظهر من الأرنبيات يحتاج القش دائماً|A lagomorph that needs hay at all times|نيوزيلندي=New Zealand White;كاليفورني=Californian;ريكس=Rex;أنغورا=Angora;هولندي=Dutch;فليمش العملاق=Flemish Giant;هولاند لوب=Holland Lop
guineapig|🐹|خنزير غينيا|Guinea pig|Cavia porcellus|small|home|pet|جبال الأنديز|The Andes|herb|5-8|حيوان اجتماعي يحتاج فيتامين C بغذائه|A social animal that needs dietary vitamin C|أمريكي=American;حبشي=Abyssinian;بيروفي=Peruvian
hamster|🐹|الهامستر السوري|Syrian hamster|Mesocricetus auratus|small|home|pet|سوريا وجنوب تركيا|Syria and southern Turkey|omni|2-3|ليلي النشاط ويفضل العيش منفرداً|Nocturnal and prefers living alone|
gerbil|🐁|اليربوع المنغولي (الجربيل)|Mongolian gerbil|Meriones unguiculatus|small|home|pet|منغوليا|Mongolia|seed|3-4|قارض نشيط يحب الحفر|An active digging rodent|
cow|🐄|البقر|Cattle|Bos taurus|cattle|farm,grass|farm|أوراسيا|Eurasia|herb|15-20|يُربى للحليب واللحم|Kept for milk and meat|هولشتاين=Holstein Friesian;جيرسي=Jersey;سيمنتال=Simmental;براون سويس=Brown Swiss;أنغوس=Angus;هيرفورد=Hereford;شرابي (عراقي)=Sharabi;جنوبي (عراقي)=Iraqi Janubi
zebu|🐂|الزيبو|Zebu|Bos indicus|cattle|farm,grass|farm|جنوب آسيا|South Asia|herb|15-20|بقر ذو سنام يتحمل الحر|Humped cattle that tolerate heat|براهمان=Brahman;ساهيوال=Sahiwal
buffalo|🐃|الجاموس المائي|Water buffalo|Bubalus bubalis|cattle|farm,fresh|farm|جنوب آسيا|South Asia|herb|18-25|يحب التمرغ بالماء ويربى في أهوار العراق|Loves wallowing; raised in Iraq's marshes|عراقي=Iraqi;مورا=Murrah;نيلي رافي=Nili-Ravi
sheep|🐑|الغنم|Sheep|Ovis aries|flock|farm,grass|farm|الشرق الأوسط|Middle East|herb|10-12|يربى للحم والصوف والحليب|Kept for meat, wool and milk|العواسي=Awassi;الكرادي=Karadi;العرابي=Arabi;مرينو=Merino;سوفولك=Suffolk;نجدي=Najdi
goat|🐐|الماعز|Goat|Capra hircus|flock|farm,mount|farm|غرب آسيا|Western Asia|herb|12-18|متسلق ماهر وقليل المتطلبات|A hardy, skilled climber|الشامي (الدمشقي)=Damascus;المرعز=Angora (mohair);السانين=Saanen;البور=Boer;النوبي=Anglo-Nubian;الجبلي المحلي=Local mountain
horse|🐎|الحصان|Horse|Equus caballus|equine|farm,grass|farm|سهوب أوراسيا|Eurasian steppes|herb|25-30|سريع وذكي للركوب والعمل|Fast, intelligent riding and working animal|العربي=Arabian;الإنجليزي الأصيل=Thoroughbred;فريزيان=Friesian;أندلسي=Andalusian;كوارتر=Quarter Horse;شتلاند بوني=Shetland Pony
donkey|🫏|الحمار|Donkey|Equus asinus|equine|farm,desert|farm|شمال شرق أفريقيا|North-east Africa|herb|25-35|صبور وقوي التحمل|Patient and hardy|
dromedary|🐪|الجمل العربي (وحيد السنام)|Dromedary camel|Camelus dromedarius|camel|desert,farm|farm|الجزيرة العربية|Arabian Peninsula|herb|30-40|متكيف مع العطش والحر|Adapted to heat and thirst|المجاهيم=Majaheem;الوضح=Wadah;الشعل=Sho'l
bactrian|🐫|الجمل ذو السنامين|Bactrian camel|Camelus bactrianus|camel|desert,mount|farm|آسيا الوسطى|Central Asia|herb|30-40|يتحمل البرد الشديد|Withstands severe cold|
alpaca|🦙|الألبكة|Alpaca|Vicugna pacos|flock|farm,mount|farm|الأنديز|The Andes|herb|15-20|يربى لصوفه الناعم|Kept for its soft fleece|
llama|🦙|اللاما|Llama|Lama glama|camel|farm,mount|farm|الأنديز|The Andes|herb|15-25|حيوان حمل من الإبليات|A camelid pack animal|
lion|🦁|الأسد|Lion|Panthera leo|wildmam|grass|wild|أفريقيا وآسيا|Africa and Asia|carn|10-14|سنور كبير يعيش في جماعات|A big cat that lives in prides|
tiger|🐅|الببر|Tiger|Panthera tigris|wildmam|forest|wild|آسيا|Asia|carn|10-15|أكبر السنوريات|The largest cat|
leopard|🐆|النمر|Leopard|Panthera pardus|wildmam|forest,mount|wild|أفريقيا وآسيا|Africa and Asia|carn|12-17|متسلق منفرد|A solitary climber|
cheetah|🐆|الفهد الصياد|Cheetah|Acinonyx jubatus|wildmam|grass|wild|أفريقيا وإيران|Africa and Iran|carn|10-12|أسرع حيوان بري على اليابسة|The fastest land animal|
wolf|🐺|الذئب الرمادي|Grey wolf|Canis lupus|wildmam|forest,mount|wild|نصف الكرة الشمالي|Northern Hemisphere|carn|6-10|يعيش ويصيد ضمن قطيع|Lives and hunts in packs|
jackal|🐺|ابن آوى الذهبي|Golden jackal|Canis aureus|wildmam|grass,desert|wild|أوراسيا|Eurasia|omni|8-10|كانس وصياد متكيف|An adaptable scavenger and hunter|
fox|🦊|الثعلب الأحمر|Red fox|Vulpes vulpes|wildmam|forest,desert|wild|نصف الكرة الشمالي|Northern Hemisphere|omni|3-6|أوسع الثعالب انتشاراً|The most widespread fox|
fennec|🦊|الفنك|Fennec fox|Vulpes zerda|wildmam|desert|wild|شمال أفريقيا|North Africa|omni||أصغر الثعالب وذو أذنين كبيرتين|Tiny desert fox with huge ears|
hyena|🐕|الضبع المخطط|Striped hyena|Hyaena hyaena|wildmam|desert,grass|wild|أفريقيا وغرب آسيا|Africa and western Asia|omni|10-12|كانس ليلي مهم للبيئة|A useful nocturnal scavenger|
bear|🐻|الدب البني|Brown bear|Ursus arctos|wildmam|forest,mount|wild|أوراسيا وأمريكا الشمالية|Eurasia and North America|omni|20-30|دب كبير يتغذى على ما يتوفر|A large opportunistic bear|
polarbear|🐻‍❄️|الدب القطبي|Polar bear|Ursus maritimus|wildmam|polar|wild,aqua|القطب الشمالي|The Arctic|carn|20-25|يصيد الفقمات على الجليد|Hunts seals on sea ice|
panda|🐼|الباندا العملاقة|Giant panda|Ailuropoda melanoleuca|wildmam|forest,mount|wild|الصين|China|herb|15-20|تأكل الخيزران أساساً|Eats mostly bamboo|
elephant|🐘|الفيل الأفريقي|African bush elephant|Loxodonta africana|wildmam|grass|wild|أفريقيا|Africa|herb|60-70|أضخم حيوان بري|The largest land animal|
asianelephant|🐘|الفيل الآسيوي|Asian elephant|Elephas maximus|wildmam|forest|wild|آسيا|Asia|herb|55-70|أصغر أذناً من الأفريقي|Smaller ears than the African species|
giraffe|🦒|الزرافة|Giraffe|Giraffa camelopardalis|wildmam|grass|wild|أفريقيا|Africa|herb|20-25|أطول الحيوانات|The tallest animal|
zebra|🦓|حمار الزرد|Plains zebra|Equus quagga|wildmam|grass|wild|أفريقيا|Africa|herb|20-25|خطوطه مميزة لكل فرد|Each has a unique stripe pattern|
rhino|🦏|وحيد القرن الأبيض|White rhinoceros|Ceratotherium simum|wildmam|grass|wild|أفريقيا|Africa|herb|40-50|مهدد بالصيد الجائر|Threatened by poaching|
hippo|🦛|فرس النهر|Hippopotamus|Hippopotamus amphibius|wildmam|fresh,grass|wild,aqua|أفريقيا|Africa|herb|35-45|يقضي نهاره في الماء وهو خطر|Spends the day in water; dangerous|
gazelle|🦌|غزال الريم|Sand gazelle|Gazella marica|wildmam|desert|wild|الجزيرة العربية|Arabia|herb||غزال صحراوي مهدد|A threatened desert gazelle|
oryx|🦌|المها العربي|Arabian oryx|Oryx leucoryx|wildmam|desert|wild|الجزيرة العربية|Arabia|herb|15-20|أعيد توطينه بعد انقراضه في البرية|Reintroduced after extinction in the wild|
deer|🦌|الأيل الأحمر|Red deer|Cervus elaphus|wildmam|forest|wild|أوروبا وغرب آسيا|Europe and western Asia|herb|10-18|ذكوره تحمل قروناً متفرعة|Males grow branched antlers|
boar|🐗|الخنزير البري|Wild boar|Sus scrofa|wildmam|forest,fresh|wild|أوراسيا|Eurasia|omni|10-14|قوي وقد يضر المزارع|Strong; can damage farms|
monkey|🐒|المكاك الريسوسي|Rhesus macaque|Macaca mulatta|wildmam|forest|wild|آسيا|Asia|omni|25-30|قرد اجتماعي|A social monkey|
gorilla|🦍|الغوريلا الغربية|Western gorilla|Gorilla gorilla|wildmam|forest|wild|وسط أفريقيا|Central Africa|herb|35-40|من أقرب الأحياء إلى الإنسان|Among our closest relatives|
kangaroo|🦘|الكنغر الأحمر|Red kangaroo|Osphranter rufus|wildmam|grass,desert|wild|أستراليا|Australia|herb|12-20|جرابي يقفز لمسافات|A hopping marsupial|
koala|🐨|الكوالا|Koala|Phascolarctos cinereus|wildmam|forest|wild|أستراليا|Australia|herb|10-18|يأكل أوراق الأوكالبتوس|Feeds on eucalyptus leaves|
hedgehog|🦔|القنفذ طويل الأذن|Long-eared hedgehog|Hemiechinus auritus|wildmam|desert,grass|wild|غرب ووسط آسيا|Western and central Asia|insect|3-7|ليلي ويلتف على أشواكه|Nocturnal; curls into its spines|
porcupine|🦔|النيص الهندي|Indian crested porcupine|Hystrix indica|wildmam|mount,desert|wild|غرب وجنوب آسيا|Western and South Asia|herb||قارض كبير ذو أشواك طويلة|A large quilled rodent|
squirrel|🐿️|السنجاب الأحمر|Red squirrel|Sciurus vulgaris|wildmam|forest|wild|أوراسيا|Eurasia|seed|3-7|يخزن المكسرات|Caches nuts|
bat|🦇|خفاش الفاكهة المصري|Egyptian fruit bat|Rousettus aegyptiacus|wildmam|forest|wild|أفريقيا والشرق الأوسط|Africa and Middle East|fruit|8-20|ملقح وناشر بذور|A pollinator and seed spreader|
otter|🦦|ثعلب الماء الأملس|Smooth-coated otter|Lutrogale perspicillata|wildmam|fresh|wild,aqua|جنوب آسيا وأهوار العراق|South Asia and Iraqi marshes|fishd||سبّاح ماهر، ويوجد نُويع منه بأهوار العراق|A skilled swimmer with an Iraqi marsh subspecies|
dolphin|🐬|الدلفين قاروري الأنف|Bottlenose dolphin|Tursiops truncatus|marmam|sea|wild,aqua|محيطات العالم|World oceans|fishd|30-50|ذكي واجتماعي|Intelligent and social|
whale|🐋|الحوت الأزرق|Blue whale|Balaenoptera musculus|marmam|sea|wild,aqua|محيطات العالم|World oceans|filter|70-90|أضخم حيوان معروف|The largest known animal|
orca|🐳|الأوركا (الحوت القاتل)|Orca|Orcinus orca|marmam|sea,polar|wild,aqua|محيطات العالم|World oceans|carn|50-80|أكبر أنواع الدلافين|The largest dolphin|
seal|🦭|فقمة المرفأ|Harbour seal|Phoca vitulina|marmam|sea|wild,aqua|المحيط الشمالي|Northern oceans|fishd|25-30|ترتاح على السواحل|Rests on coasts|
dugong|🐋|الأطوم (بقرة البحر)|Dugong|Dugong dugon|marmam|sea|wild,aqua|المحيط الهندي والخليج|Indian Ocean and the Gulf|herb|50-70|يرعى الأعشاب البحرية|Grazes on seagrass|
chicken|🐔|الدجاج|Chicken|Gallus domesticus|poultry|farm,home|farm,pet|جنوب شرق آسيا|South-east Asia|omni|5-10|أكثر الطيور الداجنة انتشاراً|The most common poultry|لجهورن=Leghorn;رود آيلاند=Rhode Island Red;براهما=Brahma;سيلكي=Silkie;ساسكس=Sussex;أسترالورب=Australorp;دجاج عربي محلي=Local Arabian
turkey|🦃|الديك الرومي|Turkey|Meleagris gallopavo|poultry|farm|farm|أمريكا الشمالية|North America|omni|5-10|طير داجن كبير|A large poultry bird|برونزي=Bronze;أبيض عريض الصدر=Broad Breasted White
quail|🐦|السمان الياباني|Japanese quail|Coturnix japonica|poultry|farm|farm|شرق آسيا|East Asia|seed|2-4|صغير سريع النمو ووفير البيض|Small, fast-growing, good layer|
guineafowl|🐓|دجاج غينيا (الحبشي)|Helmeted guineafowl|Numida meleagris|poultry|farm,grass|farm|أفريقيا|Africa|omni|10-15|عالي الصوت ويأكل الحشرات|Noisy insect eater|
duck|🦆|البط الداجن|Domestic duck|Anas platyrhynchos domesticus|water|farm,fresh|farm,aqua|أوراسيا والصين|Eurasia and China|omni|8-12|يربى للحم والبيض|Kept for meat and eggs|بكيني=Pekin;كاكي كامبل=Khaki Campbell;الهندي العدّاء=Indian Runner
muscovy|🦆|البط المسكوفي|Muscovy duck|Cairina moschata|water|farm,fresh|farm,aqua|أمريكا اللاتينية|Latin America|omni|8-12|هادئ وقليل الصوت|A quiet duck|
goose|🪿|الإوز|Domestic goose|Anser anser domesticus|water|farm,fresh|farm,aqua|أوراسيا|Eurasia|herb|15-20|راعٍ وحارس عالي الصوت|A grazing, noisy guard|تولوز=Toulouse;إمدن=Embden;الصيني=Chinese
swan|🦢|البجع الأبكم (التم)|Mute swan|Cygnus olor|water|fresh|wild,aqua|أوراسيا|Eurasia|herb|15-20|طير مائي كبير أبيض|A large white waterbird|
ostrich|🐦|النعامة|Ostrich|Struthio camelus|poultry|farm,desert,grass|farm,wild|أفريقيا|Africa|omni|30-40|أكبر الطيور ولا يطير|The largest bird; flightless|
pigeon|🕊️|الحمام|Domestic pigeon|Columba livia domestica|pigeon|home,farm|pet,farm|أوراسيا وشمال أفريقيا|Eurasia and North Africa|seed|10-15|يتميز بحس العودة إلى موطنه|Known for its homing sense|الزاجل=Racing Homer;الهزاز=Fantail;القلاب=Roller;الملكي=King
dove|🕊️|الفاختة (القمري الضاحك)|Laughing dove|Spilopelia senegalensis|wildbird|home,desert|wild|أفريقيا وغرب آسيا|Africa and western Asia|seed||شائعة في المدن العراقية|Common in Iraqi towns|
budgie|🦜|طير الحب الأسترالي (البادجي)|Budgerigar|Melopsittacus undulatus|parrot|home|pet|أستراليا|Australia|seed|5-10|ببغاء صغير اجتماعي|A small sociable parrot|
lovebird|🦜|طيور الحب|Rosy-faced lovebird|Agapornis roseicollis|parrot|home|pet|جنوب غرب أفريقيا|South-western Africa|seed|10-15|ترتبط بشريكها بقوة|Forms strong pair bonds|
cockatiel|🦜|الكوكتيل|Cockatiel|Nymphicus hollandicus|parrot|home|pet|أستراليا|Australia|seed|15-20|ودود وذو تاج ريشي|Friendly with a crest|
greyparrot|🦜|الببغاء الأفريقي الرمادي|Grey parrot|Psittacus erithacus|parrot|home,forest|pet|وسط أفريقيا|Central Africa|fruit|40-60|ماهر بتقليد الكلام، ومهدد وتجارته مقيدة|A talented mimic; endangered, trade restricted|
macaw|🦜|المكاو الأزرق والأصفر|Blue-and-yellow macaw|Ara ararauna|parrot|home,forest|pet|أمريكا الجنوبية|South America|fruit|30-60|ببغاء كبير ملون|A large colourful parrot|
canary|🐤|الكناري|Domestic canary|Serinus canaria domestica|song|home|pet|جزر الكناري|Canary Islands|seed|8-12|طير مغرد|A songbird|المالينو=Waterslager;اليوركشاير=Yorkshire;الأحمر=Red factor
finch|🐦|الزيبرا (الفنش المخطط)|Zebra finch|Taeniopygia guttata|song|home|pet|أستراليا|Australia|seed|4-8|عصفور اجتماعي صغير|A small social finch|
goldfinch|🐦|الحسون|European goldfinch|Carduelis carduelis|song|forest,home|wild|أوروبا وغرب آسيا|Europe and western Asia|seed||مغرد ملون؛ يُفضل تركه في البرية|A colourful songbird best left wild|
bulbul|🐦|البلبل أبيض الخدين|White-eared bulbul|Pycnonotus leucotis|song|home,forest|wild|العراق وجنوب غرب آسيا|Iraq and south-western Asia|fruit||مغرد شائع في بساتين العراق|A common songbird of Iraqi orchards|
sparrow|🐦|العصفور الدوري|House sparrow|Passer domesticus|wildbird|home|wild|أوراسيا|Eurasia|seed|3-5|يعيش قرب الناس|Lives close to people|
falcon|🦅|الصقر الشاهين|Peregrine falcon|Falco peregrinus|wildbird|mount,desert|wild|معظم العالم|Most of the world|carn|12-15|أسرع الحيوانات في الانقضاض|Fastest animal in a dive|
saker|🦅|الصقر الحر|Saker falcon|Falco cherrug|wildbird|desert,grass|wild|أوراسيا|Eurasia|carn||مهدد بالانقراض|Endangered|
eagle|🦅|العقاب الذهبي|Golden eagle|Aquila chrysaetos|wildbird|mount|wild|نصف الكرة الشمالي|Northern Hemisphere|carn|20-30|جارح قوي|A powerful raptor|
owl|🦉|البومة (الهامة)|Barn owl|Tyto alba|wildbird|farm|wild|معظم العالم|Most of the world|carn|4-10|صياد ليلي مفيد ضد القوارض|A night hunter that controls rodents|
flamingo|🦩|الفلامنجو الكبير|Greater flamingo|Phoenicopterus roseus|wildbird|fresh,sea|wild,aqua|أفريقيا وآسيا وجنوب أوروبا|Africa, Asia, southern Europe|filter|30-40|لونه من غذائه|Its colour comes from food|
pelican|🐦|البجع الأبيض|Great white pelican|Pelecanus onocrotalus|wildbird|fresh|wild,aqua|أوراسيا وأفريقيا|Eurasia and Africa|fishd||ذو جراب لصيد السمك|Catches fish with a throat pouch|
peacock|🦚|الطاووس الهندي|Indian peafowl|Pavo cristatus|poultry|farm,forest|farm|جنوب آسيا|South Asia|omni|15-20|ذكوره ذات ذيل مزخرف|Males display ornate trains|
penguin|🐧|البطريق الإمبراطور|Emperor penguin|Aptenodytes forsteri|wildbird|polar,sea|wild,aqua|القارة القطبية الجنوبية|Antarctica|fishd|15-20|لا يطير ويسبح ببراعة|Flightless expert swimmer|
goldfish|🐠|السمكة الذهبية|Goldfish|Carassius auratus|ffish|home,fresh|pet,aqua|الصين|China|flake|10-15|سمكة زينة تحتاج حوضاً أكبر مما يُظن|Needs a bigger tank than people expect|كوميت=Comet;أوراندا=Oranda;ذو العيون الجاحظة=Telescope
koi|🐟|الكوي|Koi|Cyprinus rubrofuscus|ffish|fresh|pet,aqua|اليابان|Japan|omni|25-35|شبوط ملون للبرك|Ornamental pond carp|كوهاكو=Kohaku;شوا=Showa
betta|🐠|السمكة المقاتلة (بيتا)|Siamese fighting fish|Betta splendens|ffish|home,fresh|pet,aqua|تايلاند|Thailand|flake|2-4|الذكور لا تُجمع معاً|Never keep males together|هاف مون=Halfmoon;كراون تيل=Crowntail;بلاكات=Plakat
guppy|🐠|الجوبي|Guppy|Poecilia reticulata|ffish|home,fresh|pet,aqua|أمريكا الجنوبية والكاريبي|South America and Caribbean|flake|1-3|ولود وسهل التربية|An easy livebearer|
molly|🐠|المولي|Molly|Poecilia sphenops|ffish|home,fresh|pet,aqua|أمريكا الوسطى|Central America|flake|3-5|سمكة ولودة هادئة|A peaceful livebearer|
neon|🐠|النيون تترا|Neon tetra|Paracheirodon innesi|ffish|home,fresh|pet,aqua|حوض الأمازون|Amazon basin|flake|5-8|تعيش ضمن سرب|Keep in a shoal|
angelfish|🐠|الإنجل (الملائكة)|Freshwater angelfish|Pterophyllum scalare|ffish|home,fresh|pet,aqua|الأمازون|Amazon|flake|8-12|تحتاج حوضاً مرتفعاً|Needs a tall tank|
oscar|🐟|الأوسكار|Oscar|Astronotus ocellatus|ffish|home,fresh|pet,aqua|أمريكا الجنوبية|South America|carn|10-15|كبير ومفترس|Large and predatory|
discus|🐠|الديسكس|Discus|Symphysodon aequifasciatus|ffish|home,fresh|pet,aqua|الأمازون|Amazon|flake|10-15|حساس لجودة الماء|Sensitive to water quality|
carp|🐟|الكارب (الشبوط الشائع)|Common carp|Cyprinus carpio|ffish|fresh,farm|farm,aqua|أوراسيا|Eurasia|omni|20-30|شائع في المزارع السمكية|Common in fish farms|
bunni|🐟|البني|Bunni|Mesopotamichthys sharpeyi|ffish|fresh|wild,aqua|دجلة والفرات|Tigris and Euphrates|omni||سمك عراقي أصيل ومتراجع|A declining native Iraqi fish|
gattan|🐟|الگطان|Gattan|Luciobarbus xanthopterus|ffish|fresh|wild,aqua|دجلة والفرات|Tigris and Euphrates|omni||سمك نهري عراقي|An Iraqi river barbel|
tilapia|🐟|البلطي النيلي|Nile tilapia|Oreochromis niloticus|ffish|fresh,farm|farm,aqua|أفريقيا|Africa|omni|8-10|مهم في الاستزراع، وغازٍ إن أُطلق|Farmed widely; invasive if released|
trout|🐟|السلمون المرقط قوس قزح|Rainbow trout|Oncorhynchus mykiss|ffish|fresh,farm|farm,aqua|المحيط الهادئ الشمالي|North Pacific region|carn|4-6|يحتاج ماءً بارداً|Needs cold water|
salmon|🐟|السلمون الأطلسي|Atlantic salmon|Salmo salar|mfish|sea,fresh|farm,aqua|شمال الأطلسي|North Atlantic|carn|3-8|يهاجر إلى الأنهار للتكاثر|Returns to rivers to spawn|
hamour|🐟|الهامور|Orange-spotted grouper|Epinephelus coioides|mfish|sea|wild,aqua|المحيط الهندي والخليج|Indian Ocean and the Gulf|carn||سمك خليجي معروف|A well-known Gulf fish|
zubaidi|🐟|الزبيدي|Silver pomfret|Pampus argenteus|mfish|sea|wild,aqua|المحيط الهندي والخليج|Indian Ocean and the Gulf|filter||من أشهر أسماك الخليج العربي|A prized Gulf fish|
clownfish|🐠|سمكة المهرج|Ocellaris clownfish|Amphiprion ocellaris|mfish|sea,home|pet,aqua|المحيطان الهندي والهادئ|Indo-Pacific|omni|6-10|تعيش مع شقائق البحر|Lives with sea anemones|
bluetang|🐠|الجراح الأزرق|Blue tang|Paracanthurus hepatus|mfish|sea|aqua|المحيطان الهندي والهادئ|Indo-Pacific|omni|8-20|سمكة شعاب مرجانية|A coral reef fish|
seahorse|🐡|حصان البحر|Common seahorse|Hippocampus kuda|mfish|sea|wild,aqua|المحيطان الهندي والهادئ|Indo-Pacific|filter|1-5|الذكر يحمل الصغار|The male carries the young|
shark|🦈|القرش الأبيض الكبير|Great white shark|Carcharodon carcharias|mfish|sea|wild,aqua|محيطات العالم|World oceans|carn||مفترس بحري مهدد|A vulnerable ocean predator|
ray|🐟|شيطان البحر (مانتا)|Giant oceanic manta ray|Mobula birostris|mfish|sea|wild,aqua|البحار الدافئة|Warm oceans|filter||يتغذى بترشيح الماء|A filter feeder|
spurred|🐢|السلحفاة الإغريقية|Greek tortoise|Testudo graeca|turtle|home,mount,grass|pet,wild|حوض المتوسط وغرب آسيا|Mediterranean and western Asia|herb|50+|سلحفاة برية موجودة بالعراق|A land tortoise found in Iraq|
slider|🐢|السلحفاة حمراء الأذن|Red-eared slider|Trachemys scripta elegans|turtle|home,fresh|pet,aqua|أمريكا الشمالية|North America|omni|20-30|شائعة بالمحال، وغازية إن أُطلقت|Common pet; invasive if released|
euphrates|🐢|رفش الفرات|Euphrates softshell turtle|Rafetus euphraticus|turtle|fresh|wild,aqua|دجلة والفرات|Tigris and Euphrates|omni||سلحفاة نهرية مهددة|A threatened river turtle|
seaturtle|🐢|السلحفاة البحرية الخضراء|Green sea turtle|Chelonia mydas|turtle|sea|wild,aqua|البحار الدافئة|Warm seas|herb|60-70|محمية ومهددة|Protected and endangered|
gecko|🦎|الوزغ المرقط (الليوبارد)|Leopard gecko|Eublepharis macularius|lizard|home,desert|pet|جنوب ووسط آسيا|South and central Asia|insect|15-20|ليلي هادئ|A calm nocturnal gecko|
housegecko|🦎|أبو بريص|Mediterranean house gecko|Hemidactylus turcicus|lizard|home|wild|حوض المتوسط|Mediterranean|insect||يأكل الحشرات في البيوت|Eats household insects|
bearded|🦎|التنين الملتحي|Central bearded dragon|Pogona vitticeps|lizard|home,desert|pet|أستراليا|Australia|omni|8-12|سحلية أليفة هادئة|A docile pet lizard|
iguana|🦎|الإغوانا الخضراء|Green iguana|Iguana iguana|lizard|forest,home|pet|أمريكا اللاتينية|Latin America|herb|15-20|تكبر كثيراً|Grows very large|
dhab|🦎|الضب|Egyptian spiny-tailed lizard|Uromastyx aegyptia|lizard|desert|wild|الشرق الأوسط|Middle East|herb||عاشب صحراوي مهدد بالصيد|A desert herbivore threatened by hunting|
varan|🦎|الورل الصحراوي|Desert monitor|Varanus griseus|lizard|desert|wild|شمال أفريقيا وغرب آسيا|North Africa and western Asia|carn||مفيد ضد القوارض|Helps control rodents|
chameleon|🦎|الحرباء|Common chameleon|Chamaeleo chamaeleon|lizard|forest|wild|حوض المتوسط|Mediterranean|insect||تغير لونها حسب الحالة والحرارة|Changes colour with mood and heat|
horned|🐍|الأفعى المقرنة الفارسية|Persian horned viper|Pseudocerastes persicus|snake|desert,mount|wild|غرب آسيا|Western Asia|carn||سامة وخطرة|Venomous and dangerous|
blunt|🐍|الأفعى الأرقمية (اللفية)|Levant viper|Macrovipera lebetinus|snake|mount,grass|wild|غرب آسيا|Western Asia|carn||من أخطر أفاعي المنطقة|Among the region's most dangerous snakes|
cobra|🐍|الكوبرا المصرية|Egyptian cobra|Naja haje|snake|desert,grass|wild|أفريقيا|Africa|carn||شديدة السمية|Highly venomous|
python|🐍|الأصلة الملكية|Ball python|Python regius|snake|forest|wild|غرب أفريقيا|West Africa|carn|20-30|غير سامة وتلتف دفاعاً|Non-venomous; coils when scared|
croc|🐊|تمساح النيل|Nile crocodile|Crocodylus niloticus|croc|fresh|wild,aqua|أفريقيا|Africa|carn|50-70|زاحف مفترس ضخم|A huge predator|
frog|🐸|ضفدع المستنقعات|Marsh frog|Pelophylax ridibundus|amph|fresh|wild,aqua|أوروبا وغرب آسيا|Europe and western Asia|insect|5-10|شائع قرب المياه|Common near water|
toad|🐸|العلجوم الأخضر|European green toad|Bufotes viridis|amph|grass,fresh|wild|أوروبا وغرب آسيا|Europe and western Asia|insect||جلده يفرز مواد مهيجة|Skin secretions can irritate|
treefrog|🐸|ضفدع الشجر|European tree frog|Hyla arborea|amph|forest,fresh|wild|أوروبا|Europe|insect||صغير أخضر متسلق|A small green climber|
axolotl|🦎|الأكسولوتل|Axolotl|Ambystoma mexicanum|amph|home,fresh|pet,aqua|المكسيك|Mexico|carn|10-15|سمندل يجدد أطرافه ومهدد في البرية|Regrows limbs; endangered in the wild|
salamander|🦎|السمندل الناري|Fire salamander|Salamandra salamandra|amph|forest|wild|أوروبا|Europe|insect|10-20|ألوانه تحذر من سمه|Bright colours warn of toxins|
honeybee|🐝|نحل العسل|Western honey bee|Apis mellifera|bee|farm|farm|أوروبا وأفريقيا وغرب آسيا|Europe, Africa, western Asia|nectar||ملقح ومنتج للعسل|A pollinator and honey maker|الإيطالي=Italian;الكرنيولي=Carniolan;القوقازي=Caucasian
silkworm|🐛|دودة القز|Silkworm|Bombyx mori|insect|farm|farm|الصين|China|herb||تنتج الحرير وتأكل ورق التوت|Makes silk; eats mulberry leaves|
butterfly|🦋|الفراشة الملكية|Monarch butterfly|Danaus plexippus|insect|grass|wild|الأمريكتان|The Americas|nectar||مشهورة بهجرتها|Famous for migrating|
ladybird|🐞|الدعسوقة سباعية النقط|Seven-spot ladybird|Coccinella septempunctata|insect|farm,grass|wild|أوراسيا|Eurasia|insect||تأكل المنّ وتفيد المزارع|Eats aphids; a farmer's friend|
ant|🐜|النمل الأسود|Black garden ant|Lasius niger|insect|home,grass|wild|أوروبا وآسيا|Europe and Asia|omni||يعيش في مستعمرات|Lives in colonies|
locust|🦗|الجراد الصحراوي|Desert locust|Schistocerca gregaria|insect|desert|wild|أفريقيا وغرب آسيا|Africa and western Asia|herb||أسرابه آفة زراعية|Swarms are a crop pest|
cricket|🦗|صرصار الليل المنزلي|House cricket|Acheta domesticus|insect|home|wild|جنوب غرب آسيا|South-western Asia|omni||يصدر صوتاً بأجنحته|Chirps with its wings|
mantis|🦗|فرس النبي|European mantis|Mantis religiosa|insect|grass|wild|أوراسيا وأفريقيا|Eurasia and Africa|insect||صياد حشرات|An insect hunter|
dragonfly|🪰|اليعسوب الإمبراطور|Emperor dragonfly|Anax imperator|insect|fresh|wild|أوروبا وأفريقيا وغرب آسيا|Europe, Africa, western Asia|insect||طيار ماهر قرب الماء|A skilled flier near water|
crab|🦀|السلطعون الأزرق السابح|Blue swimming crab|Portunus pelagicus|invert|sea|wild,aqua|المحيطان الهندي والهادئ|Indo-Pacific|omni||قشري بحري|A marine crustacean|
shrimp|🦐|الروبيان الأبيض الهندي|Indian white shrimp|Penaeus indicus|invert|sea,farm|farm,aqua|المحيط الهندي|Indian Ocean|omni||قشري اقتصادي|A commercial crustacean|
octopus|🐙|الأخطبوط الشائع|Common octopus|Octopus vulgaris|invert|sea|wild,aqua|البحار الدافئة والمعتدلة|Warm and temperate seas|carn|1-2|ذكي ويغير لونه|Clever and colour-changing|
jelly|🪼|قنديل البحر القمري|Moon jellyfish|Aurelia aurita|invert|sea|wild,aqua|محيطات العالم|World oceans|filter||لسعته خفيفة غالباً|Usually a mild sting|
snail|🐌|حلزون الحدائق|Garden snail|Cornu aspersum|invert|farm,grass|wild|حوض المتوسط|Mediterranean|herb|2-5|قد يضر المزروعات|Can damage crops|
scorpion|🦂|العقرب أصفر الذيل السميك|Arabian fat-tailed scorpion|Androctonus crassicauda|invert|desert,home|wild|الشرق الأوسط|Middle East|insect||لسعته خطرة: اذهب للمستشفى فوراً|Dangerous sting: go to hospital at once|
`;
const sp=RAW.trim().split('\n').map(l=>{const f=l.split('|');return{id:f[0],i:f[1],ar:f[2],en:f[3],sci:f[4],g:f[5],c:G[f[5]][0],envs:f[6].split(','),tags:f[7].split(','),oa:f[8],oe:f[9],diet:DIET[f[10]],life:f[11],da:f[12],de:f[13],breeds:(f[14]||'').split(';').filter(Boolean).map(b=>b.split('='))}});
const guides=Object.fromEntries(Object.entries(G).map(([k,v])=>[k,{c:v[0],env:[v[1],v[2]],care:[v[3],v[4]],health:[v[5],v[6]],repro:[v[7],v[8]]}]));
const A={cats:CATS,tags:TAGS,envs:ENVS,guides,sp};
if(typeof module!=='undefined')module.exports=A;else window.ANIMALS=A;
})();
