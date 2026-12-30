// Native range of plants (approximate, at region level). Format: "Genus code species=code …" per entry.
(()=>{
const R={me:['غرب آسيا والشرق الأوسط','Western Asia and the Middle East'],med:['حوض البحر المتوسط','Mediterranean Basin'],ea:['شرق آسيا','East Asia'],cn:['الصين','China'],jp:['اليابان','Japan'],hm:['جبال الهيمالايا','Himalayas'],in:['جنوب آسيا','South Asia'],sea:['جنوب شرق آسيا','South-east Asia'],ca:['آسيا الوسطى','Central Asia'],eu:['أوروبا','Europe'],ew:['أوروبا وغرب آسيا','Europe and western Asia'],eur:['أوراسيا','Eurasia'],na:['أمريكا الشمالية','North America'],mx:['المكسيك','Mexico'],cam:['المكسيك وأمريكا الوسطى','Mexico and Central America'],sa:['أمريكا الجنوبية','South America'],and:['جبال الأنديز','The Andes'],br:['البرازيل','Brazil'],am:['أمريكا الاستوائية','Tropical Americas'],ams:['الأمريكتان','The Americas'],car:['جزر الكاريبي','Caribbean'],af:['أفريقيا','Africa'],taf:['أفريقيا الاستوائية','Tropical Africa'],saf:['جنوب أفريقيا','Southern Africa'],naf:['شمال أفريقيا','North Africa'],eaf:['شرق أفريقيا','East Africa'],waf:['غرب أفريقيا','West Africa'],mad:['مدغشقر','Madagascar'],cay:['جزر الكناري','Canary Islands'],ara:['الجزيرة العربية وشرق أفريقيا','Arabia and East Africa'],au:['أستراليا','Australia'],nz:['نيوزيلندا','New Zealand'],pac:['جزر المحيط الهادئ','Pacific islands'],afa:['أفريقيا وآسيا','Africa and Asia'],nh:['نصف الكرة الشمالي','Northern Hemisphere'],trop:['المناطق الاستوائية','Tropics'],world:['واسع الانتشار بالعالم','Widespread worldwide'],hyb:['هجين نشأ بالزراعة','Hybrid of garden or farm origin']};
const O=`Solanum and tuberosum=and aethiopicum=taf macrocarpon=af torvum=am nigrum=eur dulcamara=eur
Capsicum sa chinense=ams frutescens=ams pubescens=and
Physalis cam peruviana=and alkekengi=eur angulata=ams
Cucurbita cam maxima=sa ficifolia=cam
Cucumis af melo=afa anguria=af
Citrullus af colocynthis=me
Luffa afa acutangula=in
Momordica afa charantia=trop dioica=in balsamina=af cochinchinensis=sea
Brassica ew rapa=eur napus=hyb juncea=hyb nigra=med carinata=eaf
Raphanus ew sativus=hyb
Eruca med
Lepidium ew sativum=me meyenii=and
Daucus eur
Apium med
Pastinaca eur
Lactuca ew perennis=eu
Cichorium med intybus=ew
Cynara med
Helianthus na
Beta med
Spinacia me
Amaranthus ams tricolor=in blitum=med viridis=trop
Allium ca sativum=ca porrum=hyb ampeloprasum=me schoenoprasum=nh tuberosum=ea chinense=cn ursinum=eu fistulosum=cn ascalonicum=hyb
Abelmoschus sea esculentus=afa moschatus=in
Ipomoea am aquatica=sea alba=am
Asparagus saf officinalis=eur racemosus=in
Rumex eur patientia=ew vesicarius=afa scutatus=ew
Rheum ca rhabarbarum=cn palmatum=cn ribes=me officinale=cn
Phaseolus cam vulgaris=ams lunatus=ams
Vigna sea unguiculata=af radiata=in mungo=in angularis=ea subterranea=waf aconitifolia=in
Vicia med faba=me sativa=ew villosa=eur cracca=eur
Pisum me
Cicer me
Lens me
Lathyrus med latifolius=eu
Lupinus med mutabilis=and polyphyllus=na
Trifolium med repens=eur pratense=eur fragiferum=eur
Medicago med sativa=me lupulina=eur
Trigonella me caerulea=eu
Arachis sa
Glycine ea
Triticum me
Hordeum me murinum=ew
Avena me sativa=me
Zea mx
Sorghum af halepense=med
Oryza sea sativa=cn glaberrima=waf
Setaria eur italica=cn
Panicum cn virgatum=na
Secale me
Saccharum sea officinarum=pac
Cynodon af
Lolium ew
Festuca eur glauca=eu
Linum med usitatissimum=me grandiflorum=naf perenne=eu
Gossypium cam barbadense=sa arboreum=in herbaceum=af
Sesamum in
Carthamus me
Mentha ew arvensis=eur requienii=med suaveolens=med piperita=hyb spicata=ew
Salvia med splendens=br farinacea=na hispanica=cam microphylla=mx greggii=na leucantha=mx elegans=mx nemorosa=ew
Thymus med serpyllum=eu praecox=eu citriodorus=hyb
Origanum med vulgare=eur syriacum=me
Ocimum taf tenuiflorum=in gratissimum=af americanum=afa
Lavandula med dentata=med multifida=med
Melissa med
Satureja med
Coriandrum med
Petroselinum med
Anethum me
Foeniculum med
Cuminum me
Pimpinella me saxifraga=eu
Carum ew
Nigella med sativa=me
Artemisia eur annua=cn herba-alba=me abrotanum=eu arborescens=med
Matricaria eur discoidea=na
Achillea eur filipendulina=ca fragrantissima=me
Zingiber sea officinale=sea mioga=ea
Curcuma sea longa=in aromatica=in
Crocus med sativus=hyb tommasinianus=eu speciosus=me
Ruta med
Citrus sea reticulata=cn medica=hm paradisi=car aurantiifolia=sea japonica=cn latifolia=hyb limetta=hyb aurantium=hyb
Prunus ew persica=cn armeniaca=ca domestica=hyb dulcis=me salicina=cn cerasifera=me serrulata=ea mume=cn
Malus ea domestica=ca sieversii=ca sylvestris=eu floribunda=jp
Pyrus me communis=ew pyrifolia=ea calleryana=cn
Cydonia me
Eriobotrya cn
Fragaria eur virginiana=na chiloensis=ams ananassa=hyb moschata=eu
Rubus eur occidentalis=na sanctus=me phoenicolasius=ea
Morus cn nigra=me rubra=na
Ficus sea elastica=sea lyrata=waf religiosa=in benghalensis=in sycomorus=af pumila=ea
Pistacia me lentiscus=med terebinthus=med
Mangifera sea indica=in
Juglans na regia=ca ailantifolia=jp
Corylus ew americana=na
Diospyros ea virginiana=na lotus=me
Vitis na amurensis=ea
Ribes eur aureum=na sanguineum=na
Vaccinium na myrtillus=eur oxycoccos=nh vitis-idaea=nh
Musa sea basjoo=cn velutina=hm
Annona am
Psidium am cattleianum=br
Passiflora sa incarnata=na
Actinidia cn arguta=ea kolomikta=ea
Litchi cn
Carica cam
Persea cam
Ananas sa
Pinus med nigra=ew sylvestris=eur canariensis=cay wallichiana=hm roxburghii=hm strobus=na ponderosa=na mugo=eu radiata=na thunbergii=jp
Cedrus med libani=me atlantica=naf deodara=hm
Abies eu cilicica=me concolor=na nordmanniana=me
Cupressus med arizonica=na macrocarpa=na funebris=cn
Juniperus med communis=nh excelsa=me chinensis=ea horizontalis=na virginiana=na sabina=eur
Quercus me ilex=med robur=eu suber=med rubra=na petraea=eu coccifera=med
Populus ew euphratica=me deltoides=na
Salix eur babylonica=cn acmophylla=me
Eucalyptus au
Acacia au farnesiana=ams
Platanus me occidentalis=na
Fraxinus ew angustifolia=med ornus=med syriaca=me
Ulmus eur pumila=ea parvifolia=ea
Tamarix me gallica=med ramosissima=ca
Acer eu monspessulanum=med palmatum=jp negundo=na
Jacaranda sa
Casuarina au equisetifolia=sea
Melia in
Moringa afa oleifera=in peregrina=ara stenopetala=eaf
Rosa ew canina=ew centifolia=hyb chinensis=cn rugosa=ea foetida=me moschata=hm multiflora=ea banksiae=cn
Hibiscus afa rosa-sinensis=ea syriacus=cn sabdariffa=waf mutabilis=cn schizopetalus=eaf
Nerium med
Myrtus med
Lawsonia afa
Bougainvillea sa
Jasminum hm sambac=in polyanthum=cn nudiflorum=cn
Lantana am montevidensis=sa
Buxus ew microphylla=ea
Berberis ew thunbergii=jp darwinii=sa
Crataegus ew azarolus=me
Chrysanthemum ea morifolium=cn
Tagetes mx lucida=cam
Zinnia mx peruviana=ams
Dahlia cam
Dianthus eur caryophyllus=med chinensis=ea barbatus=eu plumarius=eu
Viola eur cornuta=eu wittrockiana=hyb
Primula eur obconica=cn malacoides=cn
Pelargonium saf
Petunia sa atkinsiana=hyb
Antirrhinum med
Anemone med nemorosa=eu hupehensis=cn blanda=me
Papaver ew nudicaule=nh orientale=me
Impatiens eaf balsamina=in hawkeri=pac
Hyacinthus me
Tulipa ca gesneriana=hyb sylvestris=eur
Lilium ea candidum=me martagon=eur regale=cn
Narcissus med pseudonarcissus=eu poeticus=eu
Iris ew germanica=hyb pseudacorus=ew sibirica=eur reticulata=me florentina=med
Gladiolus med murielae=eaf communis=med
Opuntia mx humifusa=na monacantha=sa
Mammillaria mx
Aloe saf
Crassula saf
Echeveria mx
Sedum mx acre=ew album=eur spurium=me
Kalanchoe mad blossfeldiana=mad
Agave mx
Euphorbia af milii=mad pulcherrima=cam lactea=in trigona=taf obesa=saf
Philodendron am
Monstera cam adansonii=am obliqua=am
Anthurium sa clarinervium=mx crystallinum=sa
Spathiphyllum am
Aglaonema sea
Dracaena taf marginata=mad reflexa=mad angolensis=af
Goeppertia am
Peperomia am
Begonia am rex=hm masoniana=cn
Chamaedorea cam
Schefflera ea actinophylla=au arboricola=ea
Nephrolepis trop
Adiantum world raddianum=sa
Phalaenopsis sea
Dendrobium sea nobile=hm kingianum=au
Nymphaea af alba=ew odorata=na
Typha world latifolia=nh angustifolia=nh
Gerbera saf
Cosmos mx
Aster eur tataricus=ea
Centaurea ew cyanus=eu montana=eu
Coreopsis na
Echinacea na
Ranunculus ew asiaticus=med repens=eur
Delphinium eur peregrinum=med
Aquilegia eu caerulea=na canadensis=na
Campanula eu rapunculus=ew
Digitalis eu
Veronica eur persica=me
Malva ew parviflora=med
Alcea me
Verbena sa officinalis=eu hastata=na
Celosia trop
Portulaca sa oleracea=world
Borago med
Myosotis eur
Matthiola med
Phlox na
Limonium med
Lagerstroemia in indica=cn speciosa=sea
Syringa eu persica=me
Ligustrum ea vulgare=eu
Senna am alexandrina=ara italica=afa surattensis=sea
Caesalpinia am gilliesii=sa
Plumeria cam obtusa=car
Tecoma am capensis=saf
Cotoneaster cn
Hydrangea ea arborescens=na quercifolia=na
Rhododendron ea ponticum=med ferrugineum=eu simsii=ea
Camellia ea sinensis=cn japonica=ea sasanqua=jp
Coffea taf arabica=eaf
Theobroma am
Cocos pac
Elaeagnus ea angustifolia=ca
Cornus ew alba=eur florida=na
Ziziphus me jujuba=cn mauritiana=in lotus=med
Manilkara cam
Averrhoa sea
Selenicereus cam megalanthus=sa
Washingtonia na
Phoenix cay roebelenii=sea sylvestris=in reclinata=af
Magnolia ea grandiflora=na champaca=sea
Tilia eu
Betula eur papyrifera=na
Castanea ew mollissima=cn
Maclura na
Celtis med occidentalis=na
Ailanthus cn
Delonix mad
Prosopis me juliflora=am cineraria=in
Albizia afa julibrissin=me
Ceratonia med
Cercis med canadensis=na
Robinia na
Laurus med
Cinnamomum sea verum=in cassia=cn camphora=ea
Elettaria in
Glycyrrhiza eur uralensis=ca
Hyssopus med
Nepeta eur racemosa=me
Marrubium eur
Aloysia sa
Cymbopogon in citratus=sea schoenanthus=afa
Silybum med
Calendula med
Valeriana eur
Hypericum ew calycinum=ew triquetrifolium=med
Plantago eur ovata=me psyllium=med
Urtica world pilulifera=med
Tribulus med
Calotropis afa gigantea=sea
Alhagi me
Peganum me
Capparis med decidua=ara
Atriplex med canescens=na nummularia=au leucoclada=me
Haloxylon me ammodendron=ca
Stipa med
Phragmites world
Cyperus af rotundus=afa esculentus=world alternifolius=mad
Chlorophytum saf
Yucca na elephantipes=cam gloriosa=na
Hoya sea carnosa=ea
Tradescantia am
Streptocarpus eaf rexii=saf
Pilea cn cadierei=sea microphylla=am
Hedera ew canariensis=cay hibernica=eu colchica=me
Dieffenbachia am
Alocasia sea
Zamioculcas eaf
Tillandsia cam cyanea=sa usneoides=ams
Echinocactus mx
Gymnocalycium sa
Schlumbergera br
Carpobrotus saf
Lithops saf
Haworthiopsis saf
Nelumbo afa lutea=na
Pontederia sa cordata=ams
Ceratophyllum world
Asplenium world nidus=trop scolopendrium=ew
Cymbidium ea
Paphiopedilum sea insigne=hm
Vanilla cam pompona=am
Colocasia sea
Dioscorea sea rotundata=waf bulbifera=afa
Manihot sa
Tragopogon med pratensis=ew
Sinapis med
Fagopyrum cn tataricum=ca
Chenopodium eur quinoa=and
Ricinus eaf
Gazania saf
Catharanthus mad
Cascabela cam`;
const M={};for(const line of O.split('\n')){const [g,def,...rest]=line.split(' ');M[g]={def,sp:Object.fromEntries(rest.map(x=>x.split('=')))}}
window.ORIGIN=p=>{if(p.org&&p.org!=='—')return p.org;const w=p.sci.split(' ').filter(x=>x!=='×'),g=M[w[0]],r=g&&R[g.sp[w[1]]||g.def];return r?t(r[0],r[1]):''};
})();
