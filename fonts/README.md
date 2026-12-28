# Yazı tipleri

Gövde yazı tipi DM Sans siteyle birlikte gelir; ziyaretçinin cihazında yüklü olması gerekmez (28 Aralık 2026'ya kadar yalnız
adla çağrılıyordu, çoğu cihazda yedek yazı görünüyordu). `style.css`'te geçen `'Manrope'` başlıklarda bilerek `system-ui` ile
ezilir (`h1,h2,h3,… {font-family:system-ui,sans-serif!important}`), bu yüzden eklenmedi.

| Dosya | Yazı tipi | Kaynak | Lisans |
|---|---|---|---|
| `dm-sans-latin-wght-normal.woff2`, `dm-sans-latin-ext-wght-normal.woff2` | DM Sans (değişken, 100–1000) | `@fontsource-variable/dm-sans` 6.0.0 | SIL OFL 1.1 (`OFL-dm-sans.txt`) |

Yalnız Latin ve Latin genişletilmiş alt kümeleri var (Türkçe ğ, ı, İ, ş Latin genişletilmişte). `style.css`'in başındaki
`@font-face` kuralları `unicode-range` ile yalnız gereken dosyayı indirtir; `sw.js` ikisini çevrimdışı önbelleğe alır.
