# Durum

Bu tablo projenin şu anki gerçek durumudur; ayrıntı `docs/` altındaki proje rehberindedir.
Her sürümde ya da doğrulamada güncellenir; `tools/durum-kontrol.mjs` CI'da tutarlılığını denetler (şablon: ysfdurak.com/sablonlar/durum).

| Alan | Değer |
|---|---|
| **Sürüm** | sürüm numarası yok, yayın tarihleri sürüm notlarında / commit geçmişinde |
| **Son doğrulama** | 2026-12-15 · yeni adrese geçiş: yönlendirme, ilerleme aktarımı ve çevrimdışı açılış Chrome'da denendi · önceki: 2026-12-15 · İngilizce sürüm: 54 oyun ve bütün ekranlar İngilizce açıldı (görünen Türkçe yok), 13 tur tabanlı oyunda doğru yanıt iki dilde de doğru, i18n_kontrol tam, Türkçe erişilebilirlik ve SW güncelleme testi geçti · resmî adres dışında alt bilgide "Geri bildirim ver" (ağ isteği yok, meta etiketinde data-adres/data-kapali); kurum paketi (statik_paket.py), yerel kopya ve resmî adres taklidi gerçek Chromium'da, SW güncelleme ve erişilebilirlik testi geçti · önceki: 2026-12-08 · 208 satır içi olay işleyicisi data-on* özniteliğine ve app.js'teki eval'siz yorumlayıcıya çevrildi; CSP'de 'unsafe-inline' yok; 50 oyun açılıp tıklama, klavye ve basılı tutma ile denendi (hata yok), erişilebilirlik testi geçti |
| **Test** | Sözdizimi, SW sürümü, çeviri kataloğu (i18n_kontrol), Chrome güncelleme testi, axe erişilebilirlik taraması (50 oyun × 2 genişlik), İngilizce ekran taraması (54 oyun), doğru yanıtın iki dilde eşitliği |
| **Demo** | https://kivilcim.ysfdurak.com/ |
| **Yayın** | Cloudflare Workers (`wrangler.jsonc`), `main` dalından otomatik. GitHub Pages açık kalır: eski adresten yönlendirme ve ilerleme aktarımı (`tasima.js`) oradan çalışır |
| **Bilinen sınır** | Erişilebilirlik taraması her oyunun ilk turunu görür; ekran okuyucuyla elle oyun denenmedi. İngilizce taraması her oyunun kartını, ilk ekranını ve ilk yanıtını görür; ileri düzeylerde açılan metinler örneklemle denendi. Uygulama manifesti (ana ekran adı ve açıklaması) tek dildedir. |
| **Sonraki adım** | TalkBack ile bir oyunu baştan sona oyna (kullanıcı). |

Commit bilgisi bilerek bu tabloda yok: belge kendi commit'ini yazamaz; doğrulanan commit, CI çalıştırmasının özetinde görünür.
