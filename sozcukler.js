/* sozcukler.js — Sözel oyunların sözcük verisi (Kelime Avı, Hangisi Farklı?, Anlam Eşi), iki dilde.
   Sözcükler oyun verisidir: katalogla tek tek çevrilmez, her dilin kendi takımı vardır. Kategori anahtarları
   (meyve, sebze…) iki dilde aynıdır; yakın gruplar (CLOSE_CATS) bu anahtarlarla kurulur.
   İngilizce takım: tek anlamlı, günlük sözcükler; iki kategoriye birden girebilecek sözcük konmaz (SQUASH, TOMATO).
   Kelime Avı için başka geçerli dizilişler ANAGRAM_ALT'ta. i18n.js'ten hemen sonra, öbür betiklerden önce yüklenir. */
const SOZCUKLER=(globalThis.DIL==='en')?{
WORD_CATS:{
meyve:{label:'Fruit',w:['APPLE','PEAR','CHERRY','STRAWBERRY','WATERMELON','MELON','GRAPE','ORANGE','TANGERINE','LEMON','PEACH','APRICOT','FIG','QUINCE','PLUM','BANANA']},
sebze:{label:'Vegetable',w:['CARROT','ONION','POTATO','SPINACH','CABBAGE','EGGPLANT','LEEK','BROCCOLI','LETTUCE','RADISH','CELERY','GARLIC','CUCUMBER','TURNIP']},
hayvan:{label:'Animal',w:['CAT','DOG','LION','TIGER','RABBIT','SQUIRREL','GIRAFFE','PENGUIN','DOLPHIN','FOX','MONKEY','CAMEL','COW','LAMB','TURTLE','KANGAROO']},
meslek:{label:'Job',w:['DOCTOR','TEACHER','NURSE','ENGINEER','BARBER','TAILOR','BAKER','PILOT','LAWYER','PHARMACIST','JOURNALIST','ARCHITECT','FARMER','PLUMBER','CARPENTER']},
tasit:{label:'Vehicle',w:['BUS','TRAIN','PLANE','SHIP','BICYCLE','TRAM','TRUCK','FERRY','TAXI','HELICOPTER','MOTORBIKE','SUBWAY','CANOE','MINIBUS']},
muzik:{label:'Musical instrument',w:['VIOLIN','GUITAR','DRUM','PIANO','TRUMPET','ACCORDION','HARP','FLUTE','CELLO','CLARINET','SAXOPHONE','BANJO']},
mutfak:{label:'Kitchen item',w:['SAUCEPAN','PAN','SPOON','FORK','KNIFE','PLATE','MUG','LADLE','GRATER','STRAINER','TEAPOT','KETTLE','WHISK']},
giysi:{label:'Clothing',w:['SHIRT','TROUSERS','JACKET','SKIRT','SWEATER','COAT','SCARF','GLOVE','SOCK','HAT','VEST','CARDIGAN','BLOUSE']},
spor:{label:'Sport',w:['FOOTBALL','BASKETBALL','VOLLEYBALL','TENNIS','SWIMMING','WRESTLING','ARCHERY','BOXING','HANDBALL','FENCING','JUDO','KARATE']},
okul:{label:'School supply',w:['PENCIL','ERASER','NOTEBOOK','RULER','CHALK','CRAYON','SHARPENER','BACKPACK','PROTRACTOR','MARKER']},
hava:{label:'Weather',w:['RAIN','WIND','STORM','CLOUD','LIGHTNING','RAINBOW','FROST','FOG','HURRICANE','BLIZZARD','DRIZZLE','HAIL','SNOW']}
},
CLOSE_CATS:[['meyve','sebze'],['muzik','spor'],['mutfak','okul'],['giysi','okul'],['tasit','meslek']],
ANAGRAM_ALT:{LEMON:['MELON'],MELON:['LEMON'],PEAR:['REAP','PARE'],PLATE:['PLEAT','PETAL','LEAPT'],SPOON:['SNOOP'],TEACHER:['CHEATER','HECTARE'],LEEK:['KEEL'],GRAPE:['PAGER'],TANGERINE:['ARGENTINE'],PEACH:['CHEAP'],FIG:['GIF'],PLUM:['LUMP'],CAT:['ACT'],DOG:['GOD'],LION:['LOIN'],LAMB:['BALM'],NURSE:['RUNES'],BAKER:['BRAKE','BREAK'],BUS:['SUB'],PLANE:['PANEL','PENAL'],SHIP:['HIPS'],TRAM:['MART'],FERRY:['FRYER'],CANOE:['OCEAN'],PAN:['NAP'],MUG:['GUM'],GRATER:['GARTER'],STRAINER:['TRAINERS','RESTRAIN'],COAT:['TACO'],VEST:['VETS'],MARKER:['REMARK'],CLOUD:['COULD'],FROST:['FORTS'],SNOW:['OWNS','SOWN']},
SYNONYMS:[['BIG','LARGE'],['ANSWER','REPLY'],['BEGIN','START'],['END','FINISH'],['QUICK','RAPID'],['HAPPY','GLAD'],['GIFT','PRESENT'],['GUEST','VISITOR'],['CHOOSE','SELECT'],['REASON','CAUSE'],['ROCK','STONE'],['JOB','WORK'],['TALK','SPEAK'],['CLEVER','SMART'],['RICH','WEALTHY'],['FUNNY','AMUSING'],['SCARED','AFRAID'],['HUGE','ENORMOUS'],['ALMOST','NEARLY'],['BUY','PURCHASE'],['HELP','ASSIST'],['LOUD','NOISY'],['SHOP','STORE'],['TRIP','JOURNEY'],['BRAVE','FEARLESS'],['DIRTY','FILTHY'],['SICK','ILL'],['FIX','REPAIR'],['SILENT','QUIET'],['ANGRY','CROSS'],['CHILD','KID'],['MISTAKE','ERROR']],
ANTONYMS:[['HOT','COLD'],['LONG','SHORT'],['BIG','SMALL'],['OPEN','CLOSED'],['WIDE','NARROW'],['FAST','SLOW'],['RICH','POOR'],['HEAVY','LIGHT'],['EASY','HARD'],['EARLY','LATE'],['UP','DOWN'],['DAY','NIGHT'],['TRUE','FALSE'],['CLEAN','DIRTY'],['NEW','OLD'],['YOUNG','OLD'],['THICK','THIN'],['SWEET','SOUR'],['JOY','SORROW'],['BRAVE','COWARDLY'],['FULL','EMPTY'],['NEAR','FAR'],['WET','DRY'],['ENTRY','EXIT'],['PEACE','WAR'],['FRIEND','ENEMY'],['BRIGHT','DARK'],['FRONT','BACK'],['HIGH','LOW'],['HARDWORKING','LAZY']],
// Anlamca yakın sözcük grupları: listede eş anlamlı çift olarak geçmese de birbirinin yerine doğru sayılır; Anlam Eşi'nde
// çeldirici olamaz (ön test 18 Aralık 2026: "SMALL'ın zıt anlamlısı" sorusunda LARGE yanlış sayılıyordu).
BENZER:[['FAST','QUICK','RAPID'],['BIG','LARGE','HUGE','ENORMOUS'],['COWARDLY','SCARED','AFRAID']]
}:{
WORD_CATS:{
meyve:{label:'Meyve',w:['ELMA','ARMUT','KİRAZ','ÇİLEK','KARPUZ','KAVUN','ÜZÜM','PORTAKAL','MANDALİNA','LİMON','ŞEFTALİ','KAYISI','İNCİR','AYVA','ERİK','MUZ']},
sebze:{label:'Sebze',w:['HAVUÇ','SOĞAN','PATATES','ISPANAK','LAHANA','PATLICAN','KABAK','PIRASA','BROKOLİ','MARUL','TURP','KEREVİZ','BAMYA','SARIMSAK']},
hayvan:{label:'Hayvan',w:['KEDİ','KÖPEK','ASLAN','KAPLAN','TAVŞAN','SİNCAP','ZÜRAFA','PENGUEN','YUNUS','TİLKİ','MAYMUN','DEVE','İNEK','KUZU','KAPLUMBAĞA','KANGURU']},
meslek:{label:'Meslek',w:['DOKTOR','ÖĞRETMEN','HEMŞİRE','MÜHENDİS','BERBER','TERZİ','FIRINCI','PİLOT','AVUKAT','ECZACI','GAZETECİ','MİMAR','ÇİFTÇİ','POSTACI','MARANGOZ']},
tasit:{label:'Taşıt',w:['OTOBÜS','TREN','UÇAK','GEMİ','BİSİKLET','TRAMVAY','KAMYON','VAPUR','TAKSİ','HELİKOPTER','MOTOSİKLET','METRO','KAYIK','MİNİBÜS']},
muzik:{label:'Müzik aleti',w:['KEMAN','GİTAR','DAVUL','PİYANO','TROMPET','AKORDEON','BAĞLAMA','FLÜT','ZURNA','KLARNET','SAKSOFON','DARBUKA']},
mutfak:{label:'Mutfak eşyası',w:['TENCERE','TAVA','KAŞIK','ÇATAL','BIÇAK','TABAK','BARDAK','KEPÇE','RENDE','SÜZGEÇ','DEMLİK','FİNCAN','OKLAVA']},
giysi:{label:'Giysi',w:['GÖMLEK','PANTOLON','CEKET','ETEK','KAZAK','PALTO','ATKI','ELDİVEN','ÇORAP','ŞAPKA','YELEK','MONT','HIRKA']},
spor:{label:'Spor dalı',w:['FUTBOL','BASKETBOL','VOLEYBOL','TENİS','YÜZME','GÜREŞ','OKÇULUK','BOKS','HENTBOL','ESKRİM','JUDO','KARATE']},
okul:{label:'Okul eşyası',w:['KALEM','SİLGİ','DEFTER','CETVEL','KİTAP','TEBEŞİR','PERGEL','ÖNLÜK','KALEMTIRAŞ','GÖNYE']},
hava:{label:'Hava olayı',w:['YAĞMUR','RÜZGAR','FIRTINA','BULUT','ŞİMŞEK','GÖKKUŞAĞI','KIRAĞI','SİS','KASIRGA','TİPİ','ÇİSELEME']}
},
CLOSE_CATS:[['meyve','sebze'],['muzik','spor'],['mutfak','okul'],['giysi','okul'],['tasit','meslek']],
// Kelime Avı için kabul edilen diğer geçerli dizilişler.
ANAGRAM_ALT:{ELMA:['ALEM','AMEL','MEAL'],KALEM:['KELAM','EMLAK'],ATKI:['KATI','TAKI','ATIK','KITA'],ETEK:['TEKE'],ARMUT:['MURAT'],ÇİLEK:['ÇELİK'],ASLAN:['SANAL'],TİLKİ:['KİLİT','LİKİT'],İNEK:['EKİN','İKEN'],GEMİ:['İMGE'],BİSİKLET:['BİTKİSEL'],KAYIK:['KIYAK'],KEMAN:['MEKAN'],TAVA:['VAAT'],TABAK:['BATAK'],RENDE:['ENDER'],PALTO:['TOPAL','PLATO'],ESKRİM:['MİKSER'],KİTAP:['KATİP','TAKİP']},
SYNONYMS:[['SİYAH','KARA'],['BEYAZ','AK'],['CEVAP','YANIT'],['OKUL','MEKTEP'],['ÖĞRENCİ','TALEBE'],['DOKTOR','HEKİM'],['YAŞLI','İHTİYAR'],['HEDİYE','ARMAĞAN'],['MİSAFİR','KONUK'],['ÖRNEK','MİSAL'],['ZAMAN','VAKİT'],['HAYAL','DÜŞ'],['SÖZCÜK','KELİME'],['YIL','SENE'],['AKIL','US'],['NEDEN','SEBEP'],['ANLAM','MANA'],['ULUS','MİLLET'],['YURT','VATAN'],['ÖZGÜR','HÜR'],['SINAV','İMTİHAN'],['DOĞA','TABİAT'],['ÇABUK','SÜRATLİ'],['İLGİ','ALAKA'],['OLANAK','İMKÂN'],['ÜLKE','MEMLEKET'],['AMAÇ','GAYE'],['GÜÇ','KUVVET'],['İSTEK','ARZU'],['KİRLİ','PİS'],['UZAK','IRAK'],['DUYGU','HİS'],['SONUÇ','NETİCE'],['KANIT','DELİL'],['YOKSUL','FAKİR']],
ANTONYMS:[['SICAK','SOĞUK'],['UZUN','KISA'],['BÜYÜK','KÜÇÜK'],['AÇIK','KAPALI'],['GENİŞ','DAR'],['HIZLI','YAVAŞ'],['ZENGİN','YOKSUL'],['AĞIR','HAFİF'],['KOLAY','ZOR'],['ERKEN','GEÇ'],['YUKARI','AŞAĞI'],['GÜNDÜZ','GECE'],['DOĞRU','YANLIŞ'],['TEMİZ','KİRLİ'],['YENİ','ESKİ'],['GENÇ','YAŞLI'],['KALIN','İNCE'],['ACI','TATLI'],['SEVİNÇ','ÜZÜNTÜ'],['CESUR','KORKAK'],['DOLU','BOŞ'],['YAKIN','UZAK'],['ISLAK','KURU'],['GİRİŞ','ÇIKIŞ'],['BARIŞ','SAVAŞ'],['DOST','DÜŞMAN'],['AYDINLIK','KARANLIK'],['ÖN','ARKA'],['YÜKSEK','ALÇAK'],['ÇALIŞKAN','TEMBEL']],
// "Güç" zor anlamına da gelir; "çabuk", "süratli" hızlı demektir.
BENZER:[['HIZLI','ÇABUK','SÜRATLİ'],['ZOR','GÜÇ']]
};
/** Anlam Eşi: bir turda çeldirici olamayacak sözcükler. Eş anlam görevinde sözcüğün eşleri ve onların eşleri; zıt anlam
    görevinde sözcüğün (ve eşlerinin) zıtları ile onların eşleri ("ZENGİN"in zıttı YOKSUL ise FAKİR de doğrudur). BENZER grupları eş sayılır. */
function anlamYasakli(gorev,sozcuk){
  const ek={};const bagla=(a,b)=>{(ek[a]??=new Set).add(b);(ek[b]??=new Set).add(a)};
  for(const [a,b] of SOZCUKLER.SYNONYMS) bagla(a,b);
  for(const g of SOZCUKLER.BENZER||[]) for(const a of g) for(const b of g) if(a!==b) bagla(a,b);
  const zit={};for(const [a,b] of SOZCUKLER.ANTONYMS){(zit[a]??=new Set).add(b);(zit[b]??=new Set).add(a)}
  // Eş anlam kümesi (geçişli): A=B, B=C ise A=C.
  const es=w=>{const k=new Set([w]),y=[w];while(y.length){for(const x of ek[y.pop()]||[]) if(!k.has(x)){k.add(x);y.push(x)}}return k};
  if(gorev!=='ant') return es(sozcuk);
  // Zıt görevde sözcüğün eşleri doğru cevap değildir, çeldirici (tuzak) olarak kalır.
  const yasak=new Set([sozcuk]);
  for(const w of es(sozcuk)) for(const z of zit[w]||[]) for(const x of es(z)) yasak.add(x);
  return yasak;
}
/** Büyük/küçük harf dönüşümü dilin kuralıyla: İngilizcede i → I (Türkçede İ). Bütün dosyalar toLocale…Case(YEREL) kullanır. */
const YEREL=globalThis.DIL==='en'?'en':'tr';
