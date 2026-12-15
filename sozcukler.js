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
ANAGRAM_ALT:{LEMON:['MELON'],MELON:['LEMON'],PEAR:['REAP','PARE'],PLATE:['PLEAT','PETAL','LEAPT'],SPOON:['SNOOP'],TEACHER:['CHEATER'],LEEK:['KEEL']},
SYNONYMS:[['BIG','LARGE'],['ANSWER','REPLY'],['BEGIN','START'],['END','FINISH'],['QUICK','RAPID'],['HAPPY','GLAD'],['GIFT','PRESENT'],['GUEST','VISITOR'],['CHOOSE','SELECT'],['REASON','CAUSE'],['ROCK','STONE'],['JOB','WORK'],['TALK','SPEAK'],['CLEVER','SMART'],['RICH','WEALTHY'],['FUNNY','AMUSING'],['SCARED','AFRAID'],['HUGE','ENORMOUS'],['ALMOST','NEARLY'],['BUY','PURCHASE'],['HELP','ASSIST'],['LOUD','NOISY'],['SHOP','STORE'],['TRIP','JOURNEY'],['BRAVE','FEARLESS'],['DIRTY','FILTHY'],['SICK','ILL'],['FIX','REPAIR'],['SILENT','QUIET'],['ANGRY','CROSS'],['CHILD','KID'],['MISTAKE','ERROR']],
ANTONYMS:[['HOT','COLD'],['LONG','SHORT'],['BIG','SMALL'],['OPEN','CLOSED'],['WIDE','NARROW'],['FAST','SLOW'],['RICH','POOR'],['HEAVY','LIGHT'],['EASY','HARD'],['EARLY','LATE'],['UP','DOWN'],['DAY','NIGHT'],['TRUE','FALSE'],['CLEAN','DIRTY'],['NEW','OLD'],['YOUNG','OLD'],['THICK','THIN'],['SWEET','SOUR'],['JOY','SORROW'],['BRAVE','COWARDLY'],['FULL','EMPTY'],['NEAR','FAR'],['WET','DRY'],['ENTRY','EXIT'],['PEACE','WAR'],['FRIEND','ENEMY'],['BRIGHT','DARK'],['FRONT','BACK'],['HIGH','LOW'],['HARDWORKING','LAZY']]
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
ANAGRAM_ALT:{ELMA:['ALEM'],KALEM:['KELAM'],ATKI:['KATI'],ETEK:['TEKE']},
SYNONYMS:[['SİYAH','KARA'],['BEYAZ','AK'],['CEVAP','YANIT'],['OKUL','MEKTEP'],['ÖĞRENCİ','TALEBE'],['DOKTOR','HEKİM'],['YAŞLI','İHTİYAR'],['HEDİYE','ARMAĞAN'],['MİSAFİR','KONUK'],['ÖRNEK','MİSAL'],['ZAMAN','VAKİT'],['HAYAL','DÜŞ'],['SÖZCÜK','KELİME'],['YIL','SENE'],['AKIL','US'],['NEDEN','SEBEP'],['ANLAM','MANA'],['ULUS','MİLLET'],['YURT','VATAN'],['ÖZGÜR','HÜR'],['SINAV','İMTİHAN'],['DOĞA','TABİAT'],['ÇABUK','SÜRATLİ'],['İLGİ','ALAKA'],['OLANAK','İMKÂN'],['ÜLKE','MEMLEKET'],['AMAÇ','GAYE'],['GÜÇ','KUVVET'],['İSTEK','ARZU'],['KİRLİ','PİS'],['UZAK','IRAK'],['DUYGU','HİS'],['SONUÇ','NETİCE'],['KANIT','DELİL'],['YOKSUL','FAKİR']],
ANTONYMS:[['SICAK','SOĞUK'],['UZUN','KISA'],['BÜYÜK','KÜÇÜK'],['AÇIK','KAPALI'],['GENİŞ','DAR'],['HIZLI','YAVAŞ'],['ZENGİN','YOKSUL'],['AĞIR','HAFİF'],['KOLAY','ZOR'],['ERKEN','GEÇ'],['YUKARI','AŞAĞI'],['GÜNDÜZ','GECE'],['DOĞRU','YANLIŞ'],['TEMİZ','KİRLİ'],['YENİ','ESKİ'],['GENÇ','YAŞLI'],['KALIN','İNCE'],['ACI','TATLI'],['SEVİNÇ','ÜZÜNTÜ'],['CESUR','KORKAK'],['DOLU','BOŞ'],['YAKIN','UZAK'],['ISLAK','KURU'],['GİRİŞ','ÇIKIŞ'],['BARIŞ','SAVAŞ'],['DOST','DÜŞMAN'],['AYDINLIK','KARANLIK'],['ÖN','ARKA'],['YÜKSEK','ALÇAK'],['ÇALIŞKAN','TEMBEL']]
};
/** Büyük/küçük harf dönüşümü dilin kuralıyla: İngilizcede i → I (Türkçede İ). Bütün dosyalar toLocale…Case(YEREL) kullanır. */
const YEREL=globalThis.DIL==='en'?'en':'tr';
