# Durum

Bu tablo projenin şu anki gerçek durumudur; ayrıntı `docs/` altındaki proje rehberindedir.
Her sürümde ya da doğrulamada güncellenir; `tools/durum-kontrol.mjs` CI'da tutarlılığını denetler (şablon: ysfdurak.com/sablonlar/durum).

| Alan | Değer |
|---|---|
| **Sürüm** | sürüm numarası yok, yayın tarihleri sürüm notlarında / commit geçmişinde |
| **Son doğrulama** | 2026-12-15 · resmî adres dışında alt bilgide "Geri bildirim ver" (ağ isteği yok, meta etiketinde data-adres/data-kapali); kurum paketi (statik_paket.py), yerel kopya ve resmî adres taklidi gerçek Chromium'da, SW güncelleme ve erişilebilirlik testi geçti · önceki: 2026-12-08 · 208 satır içi olay işleyicisi data-on* özniteliğine ve app.js'teki eval'siz yorumlayıcıya çevrildi; CSP'de 'unsafe-inline' yok; 50 oyun açılıp tıklama, klavye ve basılı tutma ile denendi (hata yok), erişilebilirlik testi geçti |
| **Test** | Sözdizimi, SW sürümü, Chrome güncelleme testi, axe erişilebilirlik taraması (50 oyun × 2 genişlik) |
| **Demo** | https://ysfdurak.github.io/kivilcim-zihin-oyunlari/ |
| **Yayın** | GitHub Pages |
| **Bilinen sınır** | Erişilebilirlik taraması her oyunun ilk turunu görür; ekran okuyucuyla elle oyun denenmedi. |
| **Sonraki adım** | TalkBack ile bir oyunu baştan sona oyna (kullanıcı). |

Commit bilgisi bilerek bu tabloda yok: belge kendi commit'ini yazamaz; doğrulanan commit, CI çalıştırmasının özetinde görünür.
