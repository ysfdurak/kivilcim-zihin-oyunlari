# Kıvılcım · Zihin Oyunları

Kıvılcım, yetişkinler için hafıza, dikkat, işlem yeteneği, strateji, sözel, uzamsal ve dinleme alanlarında 50 kısa oyun içeren bir web uygulamasıdır. Türkçe ve İngilizce oynanır.

**Oyna:** https://kivilcim.ysfdurak.com/ · **English:** https://kivilcim.ysfdurak.com/?lang=en

> **In English:** Kıvılcım is a set of 50 short brain games in seven areas (memory, attention, arithmetic, strategy, verbal, spatial, listening) that runs on phones and in the browser, with no account and no ads. Open it with `?lang=en` or switch the language in Game preferences; the word games use their own English word lists.

Telefon ve bilgisayar için **ayrı bir bağlantı gerekmez**: aynı adres iki cihazda da açılır, ekran boyutuna ve dokunmatik/klavye kullanımına göre kendini ayarlar. Telefonda ana ekrana, bilgisayarda uygulama olarak kurulabilir; yeni sürümler aynı adresten otomatik gelir.

Tek bir oyun seçebilir, üç oyunluk günlük seansı oynayabilir veya favorilerinle kendi seansını oluşturabilirsin.

- **Hafıza** · Sipariş Hafızası, Mekân Hafızası ve antika hatırlama.
- **Dikkat** · Foto Safari, Dikkat Pisti, çift radar görevleri ve Sıra Avı.
- **İşlem yeteneği** · düşen işlemler, Eksik İşlem ve sayı hedefleri.
- **Strateji** · Çıkış Planı, Kavşak Kontrolü, rota bulmacaları, Şifre Kırıcı, Işıkları Söndür ve Sayı Yerleştir (sudoku).
- **Sözel** · Kelime Avı, Hangisi Farklı? ve Anlam Eşi.
- **Uzamsal** · Zihinde Döndür ve Ayna Ustası.
- **Dinleme** · Ses Hafızası, Tiz mi Pes mi?, Ritim Ustası ve Kaç Ses? Sesle oynanır; sesler tarayıcıda üretilir, çevrimdışı da çalışır. Telefon sessizdeyse ses gelmeyebilir; oyun penceresindeki **Sesi dene** düğmesiyle kontrol edilir. Günün karışımına sesli oyun konmaz.

İşlem alanına Tahmin Ustası ve Kasa Başı eklendi. Süre baskısı olmayan oyunlar **☾ Sakin** filtresinde toplanır.


**Projeyi anlatırken:** Mülakatta sorulabilecek 10 soru, kısa cevaplar ve verilen kararlar (sorun → karar → bedel): [docs/MULAKAT.md](docs/MULAKAT.md). Uygulamanın içeride nasıl çalıştığı, kod turu ve sınırları: [docs/PROJE.md](docs/PROJE.md).

## İngilizce sürüm (Aralık 2026)

Dil `?lang=en` / `?lang=tr` ile ya da **Oyun tercihleri → Dil** satırından seçilir; tarayıcı seçimi hatırlar, ilerleme dil değişince korunur. Alt bilgide öbür dile geçiş bağlantısı vardır.

- **Anahtar tabanlı çeviri:** arayüz metni kodda `__('Türkçe metin')`; İngilizce karşılıklar `i18n-en.js` kataloğunda. Çalışma zamanı `i18n.js` ve denetleyici `tools/i18n/` ortak kaynaktan kopyalanır (ysfdurak.com/araclar/i18n, `esitle.sh`), elle değiştirilmez.
- **Sözel oyunlar:** sözcükler çevrilmez, her dilin kendi takımı vardır (`sozcukler.js`: kategoriler, eş ve zıt anlamlılar, Kelime Avı için geçerli başka dizilişler). Büyük/küçük harf dönüşümü dilin kuralıyla yapılır (`YEREL`): İngilizcede i → I.
- **Son geçiş (`ceviri-son.js`):** oyun, kategori ve renk adları kodda kimlik gibi taşındığı için en sonda bir kez çevrilir; Türkçe metinlere uygulanan düzeltmelerin İngilizce karşılığı da burada yapılır. Dil seçimi de bu dosyada.
- **Denetim:** `python3 tools/i18n/i18n_kontrol.py` (eksik ileti, yer tutucu, `__()` dışında metin), `tests/ingilizce_test.py` (bütün ekranlar ve arşivdeki 4 oyun dahil 54 oyun İngilizce açılır, görünen Türkçe yok) ve `tests/dogru_yanit_test.py` (doğru yanıt iki dilde de doğru sayılır). Üçü de CI'da.
- Kod içinde adıyla çağrılan (oyun adı gibi) ve bu yüzden denetleyicinin göremediği iletiler `i18n.json` → `harici_metin`'de; `i18n_kontrol.py --temizle` onları silmez.

## Düzeyler ve yıldızlar

Üst düzeylerde kolay kalan oyunların zorluğu artırıldı: İşaret Avı’nda tek özellik farkı ve gizlenen örnek, Kural Değişti’de “VE / YA DA” ile birleşik kurallar, Eksik İşlem’de dört sayılı ifadeler, Ne Değişti?’de 6×6 alan ve 4 değişiklik, Seramik Vardiyası’nda 16 saniyeye inen sipariş süresi, Renk Çatışması’nda “kelimeye bak” görev değişimi.


Her oyunda 10 düzey vardır. Kısa turda %85 ve üzeri başarı bir sonraki düzeyi açar, %55’in altı bir düzey geri götürür. Akış modunda düzey, art arda iki iyi seriyle (en az %90 isabet) kendiliğinden yükselir. Her düzey için ★ %60, ★★ %85, ★★★ %95 başarıyla kazanılır. Her oyun kaydedilmeyen kısa bir **deneme turuyla** denenebilir.

## Okunabilirlik notu (Kasım 2026)
Açılıştaki "Günün karışımı" kartında etiket 12 px, oyun listesi ve süre 14 px, ana düğme 15 px ve 48 px yükseklikte (`style.css` sonundaki blok). Dosya değişince `node tools/sw-surum.mjs` çalıştır.

## Yerelde çalıştırma

Depo klasöründe aşağıdaki komutu çalıştır. Node.js, paket kurulumu veya derleme adımı gerekmez.

```sh
python -m http.server 8000 --bind 127.0.0.1
```

Tarayıcıda `http://localhost:8000` adresini aç.

## Yayın

Site Cloudflare Workers'ta yayınlanır (`wrangler.jsonc`, kivilcim.ysfdurak.com); `main` dalına giren her değişiklik kendiliğinden yayına çıkar. Derleme adımı yoktur, uygulama dosyaları kök dizindedir; `.assetsignore` belgeleri ve testleri dışarıda bırakır.

GitHub Pages de açık kalır (**Settings → Pages**, `main`, `/ (root)`): eski adresi (ysfdurak.github.io/kivilcim-zihin-oyunlari) açanları `tasima.js` yeni adrese götürür ve tarayıcıdaki ilerlemelerini taşır. Pages kapatılırsa eski bağlantılar ve aktarılmamış ilerlemeler kaybolur.

### Yayından önce: önbellek sürümü

Herhangi bir uygulama dosyası (oyun, stil, metin, simge) değiştiğinde göndermeden önce şunu çalıştır:

```sh
node tools/sw-surum.mjs
```

Betik `sw.js` içindeki önbellek adını dosyaların içeriğinden üretilen bir özetle günceller. Tarayıcı yeni sürümü yalnızca `sw.js` değişince fark eder; bu adım atlanırsa telefona kurulu kullanıcı eski dosyalarla kalır. Kayıtlar `localStorage`'da durduğu için önbellek değişimi onlara dokunmaz. Unutulursa GitHub Actions'taki **Kontroller** işi kırmızı olur. Kökteki yeni bir `.js`/`.css` dosyası `sw.js` içindeki `core` listesine eklenmezse de aynı iş uyarır.

## Durum

**Sürüm 1.0 · tamamlandı (Kasım 2026).** 7 kategoride 50 oyun, 10 düzey ve yıldız sistemi, deneme turu, telefon ve tarayıcı desteği, çevrimdışı kullanım. Proje bu kapsamla kapatıldı; yeni oyun eklenmesi planlanmıyor.

## Sonraki adım (kendi sunucuya geçişte)

İlerleme şu an yalnız kullanılan tarayıcıda saklanır. Uygulama kendi sunucuya (VPS) taşındığında ele alınacaklar:

- Kullanıcı hesabı ve giriş
- İlerlemenin telefon ile bilgisayar arasında eşitlenmesi
- İsteğe bağlı sıralama tablosu
- Mevcut yerel kayıtların hesaba aktarılması (Ayarlar → İlerlemeyi yedekle dosyası kullanılabilir)
- Kod yapısının sadeleştirilmesi: dosyalar şu an birbirini sarmalayan katmanlar hâlindedir

Bu özellikler sürekli çalışan bir sunucu ve veritabanı gerektirir; mevcut yayın yalnız statik dosya sunduğu için bu sürümde yer almaz.

## Tarayıcı ve telefon

Kıvılcım aynı adresten hem bilgisayar tarayıcısında hem telefonda çalışır; ekran genişliğine göre düzen değişir.

- **Telefon:** dokunmatik kontroller, alt gezinme çubuğu, ana ekrana ekleme (Android: Chrome → ⋮ → Uygulamayı yükle · iPhone: Safari → Paylaş → Ana Ekrana Ekle).
- **Bilgisayar:** fare ve klavye. Seçenekli oyunlarda 1–9 tuşları, Kelime Avı'nda harfleri yazma, Kasa Başı'nda rakam + Enter, her oyunda Esc ile ara verme. Chrome/Edge adres çubuğundaki yükle simgesiyle masaüstü uygulaması olarak da kurulabilir.
- **Bağlantılar:** `?oyun=anagram` bir oyunu doğrudan açar, `?gunluk=1` günün karışımını başlatır, `?sayfa=oyunlar` kütüphaneyi açar.
- Yeni sürüm yayınlandığında kurulu uygulamada “Yeni sürüm hazır · Şimdi güncelle” bildirimi çıkar.

## Telefon ve oyun kayıtları

HTTPS üzerinden ilk açılışta çevrimdışı dosyalar hazırlanır. Destekleyen tarayıcılarda **Telefona yükle** menüsünden Kıvılcım’ı ana ekrana ekleyebilirsin.

İlerleme, tercihler ve favoriler tarayıcıda saklanır. Eski GitHub Pages adresindeki ilerleme, o adres aynı tarayıcıda bir kez açılınca kendiliğinden taşınır. Başka cihaza geçerken **Oyun tercihleri → İlerlemeyi yedekle** ile bir kopya al, orada **Yedek yükle** ile içe aktar. Oyun sonuçları uygulama içi performansı gösterir.

## Dosyalar

- `index.html`, `style.css` ve `app.js` uygulamanın arayüzünü ve oturum akışını oluşturur.
- `catalog.js` ile oyun modülleri oyun kataloğunu ve kurallarını içerir. Sonraki dosyalar önceki fonksiyonları sarmalayarak genişletir; yükleme sırası `index.html` içindeki sıradır.
- `i18n.js`, `i18n-en.js`, `sozcukler.js` ve `ceviri-son.js` İngilizce sürümü yönetir (yukarıdaki “İngilizce sürüm” bölümü).
- `content.js` oyuncuya görünen metinlerin tek kaynağıdır: oyun açıklamaları, “nasıl oynanır” adımları, düzey özetleri, yıldızlar, deneme turu ve ana sayfa. Bir oyunun metnini değiştirmek için önce buraya bak.
- `new-games.js` Uzamsal ve yeni İşlem oyunlarını, `sozel-oyunlar.js` Sözel oyunları içerir. Yeni oyun `kayit.js`'teki `oyunKaydet({…})` ile eklenir; `tests/yuk_sirasi_test.cjs` dosya sırasını korur.
- `more-games.js` Sıra Avı, Şifre Kırıcı, Işıkları Söndür ve Sayı Yerleştir oyunlarını içerir.
- `difficulty.js` üst düzey zorluk eğrilerini içerir.
- `listen-games.js` Dinleme kategorisini ve ses motorunu içerir.
- `platform.js` klavye kısayollarını, cihaza göre metinleri ve adres parametrelerini yönetir.
- `pwa.js`, `sw.js` ve `manifest.webmanifest` ana ekrana ekleme ve çevrimdışı açılışı yönetir.
- `olcum.js` yalnız resmî adreste (kivilcim.ysfdurak.com) hangi ekranların açıldığını anonim sayar ve geri bildirim düğmesini gösterir (ortak servis: olcum.ysfdurak.com). Skor, oyun içeriği ve ad gönderilmez, çerez yoktur; tarayıcıda Do Not Track / GPC açıksa hiçbir şey gönderilmez. Başka bir adreste açılan kopya dışarıya istek atmaz. Başka adreste (kurum kurulumu, yerel kopya) alt bilgide ağ isteği göndermeyen **Geri bildirim ver** düğmesi görünür (`geri-bildirim.js`, kaynak: ysfdurak.com/sablonlar/geri-bildirim); ayarı `index.html`'deki `<meta name="geri-bildirim">` etiketinde (`data-adres`, `data-kapali`).
- `tools/sw-surum.mjs` önbellek sürümünü üretir; `tests/sw_guncelleme_test.py` güncellemenin kullanıcıya ulaştığını ve kayıtların korunduğunu gerçek Chrome'da sınar.

## Lisans

Bu proje [PolyForm Shield 1.0.0](LICENSE.md) lisansıyla yayınlanır. Kaynak kodu açıktır, ancak resmi anlamda bir "açık kaynak" lisansı değildir.

- **Serbest:** Kişiler, okullar ve şirketler kendi işlerinde ücretsiz kullanabilir, değiştirebilir ve kendi bilgisayarlarına ya da sunucularına kurabilir. İzin almak gerekmez.
- **Yazılı izin gerekir:** Yazılımı satmak, adını değiştirip ürün gibi sunmak ya da bununla (ücretsiz olsa bile) rakip bir ürün veya hizmet sunmak.
- **Garanti yok:** Yazılım olduğu gibi sunulur. Bağlayıcı olan İngilizce lisans metnidir.
- Üçüncü taraf bileşenler kendi lisanslarına tabidir.

Kurumunuzda kullanıyorsanız haber verirseniz sevinirim: kurulumda yardımcı olabilir, kurumunuza özel ihtiyaçları birlikte değerlendirebiliriz. İletişim: iletisim@ysfdurak.com

### License (English)

Released under [PolyForm Shield 1.0.0](LICENSE.md). The source is available, but this is not an OSI "open source" licence.

- **Free:** individuals, schools and companies may use it in their own work, change it and run it on their own computers or servers. No permission needed.
- **Needs written permission:** selling it, rebranding it as a product, or providing a product or service that competes with it (even free of charge).
- **No warranty:** provided as is. The English licence text is binding.
- Third-party components keep their own licences.

Using it in your organisation? I'd be glad to hear from you: I can help with setup and look at your organisation's needs together. Contact: contact@ysfdurak.com

## Kurumda kullanım

Ayrı bir kurum paketi yok (15 Aralık 2026 kararı): oyun herkese açık adreste tarayıcıda ve telefonda oynanır, hesap
istemez ve ilerleme yalnız oynayanın cihazında kalır. Kurumunuzda kullanıyorsanız haber verirseniz sevinirim:
iletisim@ysfdurak.com

**Organisations:** there is no separate install package; the game runs at the public address in any browser or phone,
needs no account and keeps progress on the player's device.
