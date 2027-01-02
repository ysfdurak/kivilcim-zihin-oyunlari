# Kıvılcım · Proje rehberi

Yaşayan belge: kod değişince aynı değişiklikte güncellenir. Kısa mülakat kartı [MULAKAT.md](MULAKAT.md), kararların tarihli kaydı [kararlar.md](kararlar.md). GitHub, Cloudflare ve servis çalışanı gibi ortak konular ysfdurak.com deposundaki el kitabındadır.

**Nasıl okunur:** 15 dakikan varsa 1, 2 ve 9. bölüm. Bir saatin varsa 3, 5 ve 7'yi de ekle. Koda dokunacaksan 6. bölümdeki tablodan başla.

## 1. Bir bakışta

| | |
| --- | --- |
| **Ne** | Yetişkinler için 50 kısa zihin oyunu: 7 alan, oyun başına 10 düzey ve düzey başına 3 yıldız |
| **Kimin için** | Kısa mola veren yetişkin; telefonda ya da bilgisayarda, hesap açmadan |
| **Canlı adres** | https://kivilcim.ysfdurak.com (İngilizcesi `?lang=en`) |
| **Teknoloji** | Düz JavaScript, HTML ve CSS. Derleme yok, paket yok, sunucu kodu yok |
| **Yayın** | Cloudflare Workers, `main` dalından kendiliğinden |
| **Veri** | Yalnız oynayanın tarayıcısında (`localStorage`, anahtar `kivilcim-v1`) |
| **Durum** | Sürüm 1.0, Kasım 2026'da kapsamı tamamlandı; yeni oyun planlanmıyor. Düzeltme ve içerik bakımı sürüyor |

Oyunların alanlara dağılımı (katalogdan sayıldı, 24 Aralık 2026):

| Alan | Oyun |
| --- | --- |
| Strateji | 12 |
| Hafıza | 11 |
| Dikkat | 11 |
| İşlem Yeteneği | 7 |
| Dinleme | 4 |
| Sözel | 3 |
| Uzamsal | 2 |

Oynanışa göre: 25 tur tabanlı oyun (soru gelir, cevap verirsin), 14 canlı oyun (sahne kendiliğinden akar), 11 bulmaca (kendi hızında). 15 oyun süre baskısı taşımaz ve **☾ Sakin** süzgecinde toplanır. Katalogdan kaldırılmış 4 oyun arşivdedir; eski sonuçların adı doğru görünsün diye silinmediler.

## 2. Sorun ve kararlar

**Sorun.** Zihin oyunu uygulamalarının çoğu hesap ister, reklam gösterir ve sonucu "beyin yaşı" gibi bir puana çevirir. Beş dakikalık mola için bunların hiçbiri gerekmez.

**İddia (tek cümle):** Kısa mola oyunu hesapsız açılmalı, seni yalnız kendi geçmişinle karşılaştırmalı.

| Karar | Neden | Bedeli |
| --- | --- | --- |
| Başkalarıyla sıralama yok | Yarış herkese uymaz; sonuç yalnız kendi düzeyini gösterir | Arkadaşla yarışma isteği karşılanmaz |
| Bilimsel iddia yok, ekranda açıkça yazar | Sonuç bir sağlık ya da zekâ ölçümü değildir | "Beyin yaşı" gibi dikkat çeken bir vaat yok |
| Hesap yok, kayıt tarayıcıda | İlk oyuna kadar hiçbir engel olmasın | Telefon ile bilgisayar arasında ilerleme kendiliğinden eşitlenmez; yedek dosyası gerekir |
| Tam İngilizce sürüm; sözcükler çevrilmedi, ayrıca yazıldı (15 Aralık 2026) | Anagramı çevirmek oyunu bozar | İki sözcük takımına ayrı ayrı bakmak gerekir |
| Kurum paketi kaldırıldı (15 Aralık 2026) | Oyun zaten herkese açık adreste ve telefonda oynanıyor | Kapalı ağda kurmak isteyen kendisi kopyalar |
| Sitede "Yan projeler" bölümünde duruyor (15 Aralık 2026) | Site iş araçlarını öne çıkarıyor; oyun aynı rafta odağı dağıtırdı | Ana sayfadan gelen ziyaretçi az |
| Ölçüm oyun başlatmayı ve bitirmeyi de sayar (21 Aralık 2026) | Hangi oyunun hiç açılmadığı ancak böyle görülür | Yalnız resmî adreste çalışır; skor ve cevap gönderilmez |
| Aynı soru bir oturumda iki kez gelmez (24 Aralık 2026) | İkinci kez gelen soru düşünmeden bilinir, puan şişer | Sözcük listesi küçükse seçenek azalır; 6. bölümdeki sınıra bak |

## 3. Mimari ve veri akışı

```mermaid
flowchart LR
  T[Tarayıcı] -->|ilk açılış| CF[Cloudflare Workers<br/>yalnız dosya sunar]
  T --> SW[sw.js<br/>dosyaların cihazdaki kopyası]
  SW --> U[index.html + 30 betik]
  U --> K[catalog.js<br/>oyun listesi]
  U --> O[oyun dosyaları<br/>tur üretir, cevabı denetler]
  O --> E[endGame<br/>kalite, yıldız, yeni düzey]
  E --> L[(localStorage<br/>kivilcim-v1)]
  U -.yalnız resmî adreste.-> M[olcum.ysfdurak.com<br/>ekran ve işlem adı]
```

Sunucu tarafında çalışan bir program yok. Cloudflare dosyayı verir, gerisi oynayanın cihazında olur. Bu yüzden oyunlar çevrimdışı da çalışır ve aynı anda kaç kişinin oynadığı bizim tarafta bir işlem yükü yaratmaz.

**Bir turun yolculuğu (Anlam Eşi, 7. düzey):**

```
Kart → openGame('meaning')        açılış penceresi: 3 adımda nasıl oynanır
Oyuna başla → beginGame('meaning')  active = { game, level: 7, round: 0, correct: 0, … }
  nextRound → meaningRound        görev (eş/zıt) → çift → çeldiriciler → ekrana çiz, süreyi başlat
Cevap → respond(3)                v === active.expected ?
  finishRound(ok, açıklama)       doğru/yanlış yazısı, titreşim, 0,7 ya da 1,25 sn sonra sonraki tur
10. turdan sonra → endGame        kalite = 10/10 → history'ye kayıt → 8. düzey açılır → save()
```

**Katmanlar: sonra yüklenen önce gelenin üstüne yazar.** Dosyalar `index.html`'deki sırayla yüklenir. Sonraki dosya, öncekinin işlevini alır, saklar ve genişletilmiş hâlini aynı ada koyar. Depodaki karşılığı: rafın ön yüzüne yeni etiket yapıştırırsın, eskisi altta durur.

```js
const contentNextRound=nextRound;                 // eski hâli sakla
nextRound=function(){                             // aynı ada yenisini koy
  const a=active;
  if(a?.practice&&a.round>=3){endGame();return}   // deneme turu 3 soruda biter
  return contentNextRound()                       // gerisi eskisi gibi
};
```

Bu düzen, çalışan koda dokunmadan yeni davranış eklemeyi kolaylaştırdı. Bedeli okunabilirliktir: `nextRound`'un gerçekte ne yaptığını anlamak için onu saran bütün dosyalara bakman gerekir. README bunu "kendi sunucuya geçişte sadeleştirilecek" diye açıkça yazar.

## 4. Veri modeli

Tek kayıt, tek anahtar. `localStorage['kivilcim-v1']` içindeki nesne:

| Alan | İçerik | Örnek |
| --- | --- | --- |
| `history` | Bitirilen oyunlar, en çok son 500 | `{id:'meaning', level:7, quality:1, label:'10 / 10 doğru', date:'2026-12-24', …}` |
| `gunler` | Oyun oynanan günler, gün başına tek kayıt, kırpılmaz; seri ve "Oyun oynanan gün" buradan sayılır | `['2026-12-23','2026-12-24']` |
| `toplamOyun` | Tamamlanan oyun sayısı (geçmiş kırpılsa da artar) | `612` |
| `levels` | Oyun başına önerilen düzey | `{meaning: 8, grid: 4}` |
| `favorites` | Kalplenen oyunlar | `['meaning','route']` |
| `custom` | Kendi üçlü karışımın | üç oyun kimliği |
| `relaxed` | Rahat mod: süre sınırı kalkar | `false` |
| `anlamSon` | Anlam Eşi'nin son 20 sorusu | `['ISLAK/KURU', …]` |

**Neden 500 kayıt?** Tarayıcı deposu sınırlıdır ve her bitişte nesnenin tamamı yeniden yazılır. Yıldızlar da bu geçmişten hesaplanır; 500'den eski bir rekor listeden düşünce yıldızı da düşer. Seri, oynanan gün ve tamamlanan oyun sayısı ise bu listeden SAYILMAZ (27 Aralık 2026: günde 3 oyunda seri 167. günde takılıyordu); `gunler` ve `toplamOyun` alanlarından okunur, eski kayıt açılışta kendiliğinden geçirilir (`app.js` › `ozetHazirla`, test: `tests/seri_test.py`).

**İki sekme sorunu.** Aynı tarayıcıda iki sekme açıkken son kaydeden sekme, öbüründe oynananları siliyordu (19 Aralık 2026'da düzeltildi). Şimdi bir sekme kaydedince öbürü `storage` olayıyla haber alır ve iki kaydı birleştirir: geçmişin birleşimi, düzeyin yükseği; favori, kendi karışımı ve tercihlerde son değiştirilen (`user.ayarZaman`, 1 Ocak 2027: çıkarılan favori geri geliyordu). Koruyan test: `tests/iki_sekme_test.py`.

## 5. Kod turu

| Dosya | Ne yapar |
| --- | --- |
| `catalog.js` | Oyun ve alan listesi, arşiv |
| `app.js` | Sayfalar, kayıt, yedek alma, tıklama yorumlayıcısı |
| `games.js` | Oyun döngüsü: `beginGame`, `nextRound`, `respond`, `endGame` |
| `new-games.js` | Uzamsal ve yeni işlem oyunları (4 oyun) |
| `kayit.js` | Yeni oyun ekleme kapısı: `oyunKaydet({…})` |
| `sozel-oyunlar.js` | Kelime Avı, Hangisi Farklı?, Anlam Eşi; kayıt nesnesiyle eklenen ilk üç oyun |
| `sozcukler.js` | Türkçe ve İngilizce sözcük takımları, `anlamYasakli` |
| `listen-games.js` | Dinleme oyunları ve ses motoru |
| `difficulty.js`, `balance.js`, `mobile.js` | Zorluk eğrileri, akış modu, telefon düzeni |
| `content.js` | Oyuncuya görünen metinler, yıldız, deneme turu, ana sayfa |
| `ceviri-son.js` | Oyun ve renk adlarını en sonda bir kez çevirir |
| `sw.js`, `pwa.js` | Çevrimdışı kopya, kurulum, "Yeni sürüm hazır" |

### 5.1 Düzey ve yıldız nasıl hesaplanıyor?

**Neden var:** Oyun ne sıkıcı ne de bunaltıcı olmalı. Düzey son turdaki başarıya göre kendiliğinden ayarlanır.

```js
quality = isRound ? a.correct / Math.max(1, a.attempts) : a.quality ?? 1;
user.levels[id] = Math.max(1, Math.min(10,
  a.level + (quality >= .85 ? 1 : quality < .55 ? -1 : 0)));   // kısa tur; Kısa Yol oyununda eşik .95
```

- `quality` 0 ile 1 arasıdır: 10 sorudan 8'i doğruysa 0,8.
- 0,85 ve üstü bir düzey yukarı, 0,55'in altı bir düzey aşağı. Arası yerinde kalır. Bu boşluk bilerek var: tek eşik olsaydı oyuncu iki düzey arasında gidip gelirdi.
- `Math.max(1, …)` ve `Math.min(10, …)` düzeyi 1 ile 10 arasında tutar.

Yıldız ayrıdır ve düşmez: aynı düzeydeki en iyi sonucuna bakar (%60 bir, %85 iki, %95 üç yıldız). Akış modunda ise düzey oyun sürerken yükselir: art arda iki iyi seri (en az %90 isabet) gerekir.

### 5.2 Anlam Eşi: tek doğru cevap ve tekrarsız soru

Bu oyunda iki ayrı hata yaşandı. İkisi de ekranda "bozuk" görünmediği için ancak ölçünce bulundu.

**Birinci hata: iki doğru cevap (18 Aralık 2026).** "ZENGİN'in zıt anlamlısı" sorusunda doğru cevap YOKSUL iken FAKİR yanlış şık olarak çıkabiliyordu. `anlamYasakli(görev, sözcük)` şimdi o turda şık olamayacak sözcükleri verir: doğru cevabın bütün eş anlamlıları.

**İkinci hata: aynı soru yeniden geliyordu (KIV-01, 24 Aralık 2026).** Her tur çifti bütün listeden seçiyordu. O gün Türkçe listede 30 zıt ve 35 eş anlamlı çift vardı; 30 çiftten 10 kez rastgele seçersen en az birinin tekrarlanma olasılığı çok yüksektir. Denetimdeki ölçüm: 1. düzeyde oturumların %84'ünde tekrar.

```js
function anlamCifti(list){
  const a=active, kimlik=p=>p.slice().sort().join('/');      // KURU/ISLAK ile ISLAK/KURU aynı sorudur
  a.onceki??=Array.isArray(user.anlamSon)?user.anlamSon.slice():[];  // önceki iki oturumun 20 çifti
  const kalan=sorulmamis(list,kimlik),                       // bu oturumda sorulmayanlar
        yeni=kalan.filter(p=>!a.onceki.includes(kimlik(p))), // önceki iki oturumda da sorulmayanlar
        pair=pick(yeni.length?yeni:kalan), k=kimlik(pair);
  a.sorulan.push(k);
  if(!a.practice&&!practicePending) user.anlamSon=[…, k].slice(-20);   // deneme turu yazılmaz
  return pair }
```

- **Neden 20?** Oturum 10 tur, iki oturum 20 soru. Pencere 30 çiftlik eski listeye göre seçildi: 20'si dışarıda kalınca 10 yeni çift kalıyordu. Bugün en küçük düzey listesi 36 çift; pencere aynı kaldı.
- **Liste biterse?** `yeni` boşsa `kalan`a, o da boşsa bütün listeye dönülür. Oyun hiçbir durumda durmaz.
- **Türdeş oyunlar:** *Hangisi Farklı?* oyununda farklı sözcük, *Tahmin Ustası*'nda işlem de tekrarlanabiliyordu; aynı kural onlara da uygulandı. *Kelime Avı* baştan beri tekrarsızdı.

**Yanlış / doğru.** "Son soruyu tekrar etme" demek yetmez; üç soru önceki yine gelir. Doğrusu, sorulanların listesini tutup seçimi kalanlardan yapmaktır. Depoda sayım yaparken de okutulan koli listeden düşer, akılda tutulmaz.

### 5.3 Sözcük havuzu ve üç zorluk (KIV-02)

Denetimde Kelime Avı'nın 9-10. düzeyinde 20 sözcük vardı: oturum 6 tur olduğundan dört oturumda bitiyordu. Anlam Eşi'nde ise düzey artınca sözcük zorlaşmıyor, yalnız süre kısalıyordu.

| | Önce (Türkçe) | Şimdi (Türkçe) | Şimdi (İngilizce) |
| --- | --- | --- | --- |
| Sözcük | 146 | 558 | 515 |
| Eş anlamlı çift | 35 | 136 | 144 |
| Zıt anlamlı çift | 30 | 121 | 125 |
| Kelime Avı 9-10. düzey | 20 | 94 | 154 |

- **Üç bölüm:** her listede sık, orta ve seyrek sözcükler ayrı satırdadır. Bölümleme wordfreq kullanım sıklığından çıktı; gazetede az geçen ama evde sık duyulan sözcükler (silgi, tava) elle öne alındı.
- **Düzey → bölüm:** `sozcukZorlugu(oyun, düzey)` tek yerde söyler. Anlam Eşi 1-4. düzeyde sık, 10. düzeyde yalnız seyrek sözcük sorar.
- **Çeldirici aynı türden:** sıfatın yanına sıfat, fiilin yanına fiil gelir. Eskiden "KOLAY" sorusunda OKUL gibi bir isim çıkabiliyor, biçimden eleniyordu.
- **Birbirine karışan gruplar (`KARISIR`):** kürek hem alet hem spor sayılabilir; bu iki grup aynı turda buluşmaz.

**Dersi:** havuzu büyütmek ikinci doğru cevap tehlikesini de büyütür. Bu yüzden `BENZER` kümeleri de büyüdü ve test iki yönü denetler: çeldiricide doğru cevap olmasın, zıt iki sözcük aynı kümeye düşmesin.

### 5.4 Yeni oyun nasıl eklenir? (KIV-03)

Eski dosyalar ortak işlevleri üst üste sarar: `art` 9, `nextRound` 9, `difficultySummary` 11 kez tanımlıdır ve son yüklenen kazanır. Yeni oyun bu zinciri uzatmaz, tek nesneyle kaydolur:

```js
oyunlariEkle({ tanim:{id, name, cat, kind, rounds, desc, instruction}, eklendi:'2026-12-24',
  rehber:[…3 adım], ozet:n=>…, kur:a=>…, sanat:c=>… });
```

`kur` turu kurup çizer; puanlama ortak `respond` işlevindedir. Eksik alan ya da aynı kimlik açılışta hata verir. Eski oyunlar toplu taşınmadı; bir oyuna dokunulduğunda o oyun taşınır.

**Sessiz hatanın önü:** `tests/yuk_sirasi_test.cjs` hangi işlevin hangi dosyalarda sırayla tanımlandığını `tests/yuk-sirasi.json` ile karşılaştırır. Dosya sırası değişirse ya da biri zincire yeni halka eklerse CI kırmızı olur.

### 5.5 Tıklamalar neden `data-onclick`?

HTML içine `onclick="…"` yazmak kolaydır ama tarayıcıya "sayfanın içindeki her kodu çalıştır" izni vermeni gerektirir. O izin açıkken sayfaya sızan bir metin de kod olarak çalışabilir. Aralık 2026'da 208 satır içi işleyici `data-onclick` özniteliğine çevrildi. `app.js` içindeki küçük yorumlayıcı bu metni okur ve yalnız belli kalıpları kabul eder: adı bilinen bir işlev, sayı, tırnaklı metin, `this.value`. Tanımadığı kalıbı çalıştırmaz, konsola yazar. Böylece içerik güvenlik politikasında (CSP) `'unsafe-inline'` kalmadı; CI geri gelirse kırmızı olur.

### 5.6 Yeni sürüm kullanıcıya nasıl ulaşıyor?

Telefona kurulan uygulama dosyaları kendi kopyasından açar. Kopyanın adı değişmezse kullanıcı aylarca eski sürümde kalır. `tools/sw-surum.mjs` bütün uygulama dosyalarının özetini alır, ilk 12 karakterini `sw.js` içindeki ada yazar:

```js
const cacheName = `${cachePrefix}1bf363ee8700`;   // tek harf değişse bu ad da değişir
```

Tarayıcı `sw.js`'in değiştiğini görür, yeni kopyayı arka planda indirir ve "Yeni sürüm hazır" der. Oyun sürerken güncelleme düğmesi çalışmaz; önce oyunu bitirmen istenir. Kayıtlar başka yerde (`localStorage`) durduğu için güncelleme onlara dokunmaz.

### 5.7 Sesler nereden geliyor?

Dinleme oyunlarında ses dosyası yok. `listen-games.js` notaları tarayıcının ses motoruyla (Web Audio) üretir. İndirme olmaz, çevrimdışı çalışır. Bedeli: telefon sessizdeyken ses gelmeyebilir. Bu yüzden oyun penceresinde **Sesi dene** düğmesi var ve günün karışımına sesli oyun konmaz.

## 6. Şunu değiştirmek istersem

| İstek | Nereye bakılır | Sonra |
| --- | --- | --- |
| Bir oyunun açıklaması | `content.js` (GUIDE), `new-games.js` (NEW_GUIDE) ya da oyunun kaydı (`rehber`) | Aynı metin `i18n-en.js`'te de değişir |
| Eş ya da zıt anlamlı çift ekleme | `sozcukler.js` → `ES`, `ZIT` (iki dil, üç zorluk); yakın anlamlısı varsa `BENZER` | `node tests/anlam_test.cjs`, `node tests/sozcuk_havuzu_test.cjs` |
| Kelime Avı sözcüğü | `sozcukler.js` → `WORD_CATS`; aynı harflerle başka sözcük kuruluyorsa `ANAGRAM_ALT` | `node tests/anagram_test.cjs`, `node tests/sozcuk_havuzu_test.cjs` |
| Yeni oyun | `oyunlariEkle({…})`, örnek `sozel-oyunlar.js` | Yeni dosyaysa `node tests/yuk_sirasi_test.cjs --yaz` ve JSON farkını oku |
| Düzeyde geçme sınırı | `games.js` → `endGame` (.85 / .55), metni `content.js` → `LEVEL_RULE` | README'deki "Düzeyler ve yıldızlar" |
| Tekrarsız soru penceresi | `sozel-oyunlar.js` → `ANLAM_GECMIS`. En küçük düzey listesinden (36) 10 eksiği geçme | `python3 tests/tekrar_test.py` |
| Renk ve yazı boyutu | `style.css` | `tests/erisilebilirlik_test.py` karşıtlığı ölçer |
| Yeni betik dosyası | `index.html` sırası **ve** `sw.js` → `core` | Unutulursa `sw-surum.mjs --check` kırmızı |

Her değişiklikten sonra `node tools/sw-surum.mjs` çalıştırılır.

## 7. Yayın

`main`'e giren değişiklik Cloudflare'da kendiliğinden yayına çıkar; ayar `wrangler.jsonc`. Derleme adımı yok, depo kökü olduğu gibi sunulur. `.assetsignore` belgeleri, testleri ve araçları dışarıda bırakır. Güvenlik başlıkları `_headers` dosyasındadır.

**Eski adres.** Oyun önce GitHub Pages'teydi. O adres hâlâ açık ve `tasima.js` orada çalışır: ilerlemeyi paketler, yeni adrese taşır ve tarayıcıyı yönlendirir. Yeni adreste zaten ilerleme varsa üstüne yazmaz, hangisini istediğini sorar. Pages kapatılırsa henüz taşınmamış ilerleme kaybolur.

## 8. Testler ve ölçülmüş sayılar

CI her PR'da `.github/workflows/kontroller.yml` dosyasını koşar:

| Test | Neyi yakalar |
| --- | --- |
| `node --check` (bütün betikler) | Yazım hatası |
| `tools/sw-surum.mjs --check` | Önbellek adı güncellenmemiş |
| Satır içi işleyici taraması | `onclick=` geri gelmiş |
| `tools/i18n/i18n_kontrol.py` | Çevrilmemiş arayüz metni |
| `tests/sw_guncelleme_test.py` | Güncelleme kullanıcıya ulaşmıyor ya da kayıt siliniyor |
| `tests/erisilebilirlik_test.py` | 50 oyun, iki ekran genişliği: karşıtlık, klavye, taşma |
| `tests/ingilizce_test.py` | İngilizcede Türkçe kalan metin (50 oyun ve arşivdeki 4) |
| `tests/dogru_yanit_test.py` | Doğru cevap bir dilde yanlış sayılıyor |
| `tests/tekrar_test.py` | Aynı soru bir oturumda iki kez geliyor |
| `tests/iki_sekme_test.py` | İkinci sekme ilerlemeyi siliyor |
| `tests/anlam_test.cjs`, `tests/anagram_test.cjs` | İki doğru cevap; geçerli sözcük yanlış sayılıyor |
| `tests/sozcuk_havuzu_test.cjs` | Havuz bir düzeyde azalmış; üst düzey zorlaşmıyor; iki kategoride aynı sözcük |
| `tests/yuk_sirasi_test.cjs` | Dosya sırası ya da bir işlevin son tanımı değişmiş |
| `tests/ana_ekran_test.py` | Eski oyunda "YENİ" yazıyor; karışım kartının gerekçesi yanlış |
| `tests/ekran/` | Ekrandaki sayılar, düzen, rastgele kullanım |

Tekrar testi düzeltmeden önce kırmızıydı: Türkçe Anlam Eşi 1. düzeyde 40 oturumun 35'inde aynı soru iki kez geliyordu. Düzeltmeden sonraki gerçek çıktı:

```
$ python3 tests/tekrar_test.py
Tekrar yok: 4 oyun, 10 düzey, iki dil, düzey başına 40 oturum.
```

| Ölçüm | Değer | Kaynak |
| --- | --- | --- |
| Uygulama kodu (HTML, CSS, JS) | 786 KB, sıkıştırılmış 243 KB | 24 Aralık 2026, `gzip -9` |
| Açılışta en büyük içeriğin görünmesi (LCP) | 7.008 → 1.740 ms | PR #30, 20 Aralık 2026: açılış başlığı HTML'e alındı |
| Yük testi | Yapılmadı | Sunucu kodu yok; dosyaları Cloudflare verir |

## 9. Sorun giderme

| Belirti | Olası neden | Ne yapmalı |
| --- | --- | --- |
| Değişiklik yayında ama telefonda eski sürüm | Yeni kopya bekliyor | "Yeni sürüm hazır → Şimdi güncelle"; çıkmıyorsa uygulamayı kapatıp aç |
| CI: "önbellek sürümü güncel değil" | Betik çalıştırılmamış | `node tools/sw-surum.mjs`, sonra commit |
| Dinleme oyununda ses yok | Telefon sessizde | Oyun penceresinde **Sesi dene** |
| "Tarayıcı kayıt izni vermiyor" | Gizli pencere ya da depo dolu | O oturumda oynanır, sonuç saklanmaz |
| Düğme basılıyor, bir şey olmuyor | Yorumlayıcının tanımadığı kalıp | Konsolda "Kıvılcım olay:" satırı |
| Oyun adı İngilizcede Türkçe | Katalogda karşılığı yok | `i18n.json` → `harici_metin` ve `i18n-en.js` |

## 10. Bilinen sınırlar ve sonraki adımlar

- Tekrarsızlık penceresi yalnız Anlam Eşi'nde oturumlar arası çalışır; Kelime Avı yalnız oturum içinde tekrar etmez. Havuz artık yeterli; istenirse aynı pencere ona da konabilir.
- İlerleme cihazlar arasında kendiliğinden eşitlenmez. Hesap ve sunucu gerekir; bu sürümde bilerek yok.
- Erişilebilirlik taraması her oyunun ilk turunu görür. Ekran okuyucuyla baştan sona oynanmış oyun yok (`DURUM.md`, sonraki adım).
- Uygulama manifesti tek dildedir: İngilizce kullanan kişi de ana ekranda Türkçe açıklama görür.
- Dosyaların birbirini sarması yeni geleni yorar; yeni oyunlar kayıt nesnesiyle ekleniyor (5.4), eskiler dokunuldukça taşınıyor.

**Ya şöyle olsaydı?** *Aynı anda 1.000 kişi oynasa:* oyun mantığı oynayanın cihazında çalışır, Cloudflare yalnız dosya verir. *Oyuncunun geçmişi 10 kat büyüse:* en çok 500 kayıt tutulur, fazlası eskiden başlayarak düşer. *Ölçüm servisi kapansa:* betik yüklenmez, oyunlar çalışmaya devam eder.

## 11. Mülakat soruları

**"Neden bir çatı (React gibi) kullanmadın?"** Oyunların çoğu kendi sahnesini çiziyor; ortak olan kısım birkaç sayfa ve bir pencere. Derleme olmadığı için depo olduğu gibi yayına gider. Bedelini de söylerim: dosyalar birbirini sarıyor, 50 oyuna gelince takip etmek zorlaştı.

**"Zorluk ayarı nasıl çalışıyor?"** Son turdaki başarıya göre: %85 ve üstü yukarı, %55'in altı aşağı, arası yerinde. Arada boşluk bırakılması gidip gelmeyi önler.

**"Rastgele soru seçmenin nesi yanlıştı?"** Küçük listede rastgele seçim sık tekrar eder. 30 çiftten 10 soru sorduğumuzda oturumların %84'ünde bir çift yeniden geldi. İkinci gelişte cevap hatırlanıyor, puan gerçeği göstermiyor.

**"Beyni geliştirdiğini kanıtlayabilir misin?"** Hayır, böyle bir iddiam da yok. Uygulama bunu ekranda yazıyor: sonuç yalnız o oyuna aittir.

**"Kodu yapay zekâ yazdıysa sen ne yaptın?"** Kapsamı, hangi oyunun kalacağını ve kuralları belirledim; kararların kaydı `kararlar.md`'de. Kodu yapay zekâyla yazdım ve bunu saklamıyorum.

**"Bugün baştan yapsan?"** Daha az oyun yapar, her birini daha iyi dengelerdim. Sözcük listesinin büyüklüğünü de oyunu yazmadan önce hesaplardım.

## 12. Kendini test et

<details><summary>10 turun 8'i doğru. Düzey ne olur, kaç yıldız alırsın?</summary>0,80: düzey değişmez (0,55 ile 0,85 arası). %60'ı geçtiği için bir yıldız.</details>

<details><summary><code>ANLAM_GECMIS</code> neden 30 değil 20?</summary>Pencere seçildiğinde zıt anlam listesinde 30 çift vardı. 30'u da dışarıda kalırsa seçecek yeni çift kalmaz, kural kendini devre dışı bırakır.</details>

<details><summary>Yeni bir betik ekledin, bilgisayarda çalışıyor ama uçak modunda oyun açılmıyor. Neden?</summary>Dosya <code>sw.js</code> içindeki <code>core</code> listesinde yok; cihazdaki kopyaya girmemiş.</details>

<details><summary>Renk adlarını tanımda çevirsek ne bozulurdu?</summary>Renk Çatışması ekrandaki adı koddaki adla karşılaştırıyor. Biri çevrilip öbürü çevrilmezse doğru cevap yanlış sayılır. Bu yüzden çeviri en sonda, bir kez yapılır.</details>

**Bozarak öğren (yerel kopyada).** `sozel-oyunlar.js` içinde `const pair=anlamCifti(list)` yerine `const pair=pick(list)` yaz, `python3 tests/tekrar_test.py` çalıştır. Hangi düzeyde kaç oturumun tekrar ettiğini satır satır görürsün. Sonra geri al.

**Kendi cümlenle anlat:** Sarmalayan dosyalar neden hem kolaylık hem dert? Yeni sürüm telefona nasıl ulaşıyor?

## 13. Kavram sözlüğü

| Terim | Açıklama |
| --- | --- |
| **localStorage** | Tarayıcının siteye ayırdığı küçük dolap. Yalnız o tarayıcıda durur, sunucuya gitmez |
| **Servis çalışanı (`sw.js`)** | Sayfa ile internet arasında duran betik; dosyaları cihazda saklar, internet yokken onları verir |
| **Önbellek adı** | O kopyanın etiketi. Etiket değişince eski kopya atılır |
| **CSP** | Tarayıcıya verilen izin listesi: hangi kaynaktan kod çalışabilir |
| **Çeldirici** | Yanlış ama akla yatkın şık |
| **Tur tabanlı oyun** | Soru gelir, cevap verilir, sıradaki gelir |
| **Akış modu** | Düzeyin oyun bitmeden, seri başarıyla yükseldiği kip |
| **Rahat mod** | Süre sınırını kaldıran, canlı oyunları yavaşlatan ayar |

## 14. Değişiklik günlüğü

| Tarih | Değişiklik |
| --- | --- |
| 24 Aralık 2026 | Sözcük havuzu yaklaşık dört katı ve üç zorluklu (KIV-02); yeni oyun kayıt nesnesi ve yük sırası testi (KIV-03); "YENİ" etiketi tarihli (KIV-04); karışım kartında gerekçe satırı (KIV-05) |
| 24 Aralık 2026 | Rehber yazıldı. KIV-01: aynı soru bir oturumda iki kez gelmiyor (Anlam Eşi, Hangisi Farklı?, Tahmin Ustası); `tests/tekrar_test.py` |
| 24 Aralık 2026 | Kısa ekranda yan çubuk kendi içinde kayıyor (#40) |
| 22 Aralık 2026 | Kelime Avı: aynı harflerle kurulan başka geçerli sözcük kabul ediliyor (#35) |
| 21 Aralık 2026 | Ölçüme oyun işlemleri eklendi (#33) |
| 19 Aralık 2026 | İki sekmede ilerleme kaybı (#29); Anlam Eşi'nde tek doğru cevap (#28) |
| 15 Aralık 2026 | İngilizce sürüm (#21), kurum paketi kaldırıldı (#22), yeni adres ve ilerleme aktarımı (#25) |
| 8 Aralık 2026 | Satır içi işleyiciler kalktı, CSP'de `'unsafe-inline'` yok (`DURUM.md`) |
| Kasım 2026 | Sürüm 1.0 |
