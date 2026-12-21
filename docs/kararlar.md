# Kararlar · Kıvılcım

Tarih sırasıyla. Her kayıtta karar, gerekçe, alternatifler ve sonuç.

## 15 Aralık 2026: Sitede "Yan projeler" bölümünde
- **Karar:** Kıvılcım ysfdurak.com'da ayrı bir "Yan projeler" (EN: Side projects) bölümünde yayında; ana sayfa seçkisinde yok. Ofis oyunu fikri onunla birlikte gösterilmiyor.
- **Gerekçe:** Site iş araçlarını öne çıkarıyor; zihin oyunu aynı rafta dursa vitrinin odağını dağıtır. Ayrı bölüm, emeği gösterirken ana mesajı korur.
- **Alternatifler:** Hiç koymamak (yapılan işi saklar), ana kümelerden birine koymak (yanlış beklenti), ofis oyunuyla birlikte koymak (ciddiyet algısı) seçilmedi.
- **Sonuç:** Sayfada iş projelerindeki "Problem" başlığı yerine "Neden yaptım?" kullanılıyor; "Sentetik demo" etiketi gösterilmiyor (ysfdurak.com #334, #335, #337).

## 15 Aralık 2026: Tam İngilizce sürüm
- **Karar:** Arayüzün tamamı İngilizce; sözel oyunlar için İngilizce sözcük takımı ayrıca yazıldı (`sozcukler.js`). Dil Ayarlar'dan ve alt bilgiden seçiliyor (`?lang=en`).
- **Gerekçe:** Oyunlar evrensel; sitenin İngilizce ziyaretçisi de oynayabilmeli. Sözcüğü çevirmek anagram ve kategori oyunlarını bozar, bu yüzden her dilin kendi takımı var.
- **Alternatifler:** Yalnız arayüzü çevirip sözel oyunları Türkçe bırakmak, ya da sözel oyunları İngilizcede gizlemek seçilmedi.
- **Sonuç:** Kıvılcım #21, site #339, ortak araç düzeltmesi #338. Denetim: `i18n_kontrol`, `tests/ingilizce_test.py` (54 oyun), `tests/dogru_yanit_test.py`.

## 15 Aralık 2026: Kurum paketi yok
- **Karar:** Kurum kurulum kiti kaldırıldı.
- **Gerekçe:** Oyun zaten herkese açık adreste ve telefonda oynanıyor; kurumda ayrıca kurmanın kazancı yok.
- **Sonuç:** Kıvılcım #22 (iş akışı ve KURULUM.md silindi), site #340 (sayfadan "Kurumunuzda kurun" kalktı), envanterde `kurum: gerekmez`. Daha önce yayımlanmış GitHub Release paketleri şimdilik duruyor.

## 21 Aralık 2026: Ölçüme oyun işlemleri
- **Karar:** Ölçüm yalnız ekran ve süreyi değil, işlemleri de sayar: `islem:oyun_basladi`, `islem:oyun_bitirdi`, `islem:seans_tamamladi`, `islem:favori`, `islem:karisim` ve açılan oyunun kimliği (`oyun:<kimlik>`). Her biri oturumda bir kez; skor ve cevap gitmez. Yalnız resmî adreste (`olcum.js`).
- **Gerekçe:** Panelde ekran süresi vardı ama kişinin bir oyunu bitirip bitirmediği ve hangi oyunların açıldığı görünmüyordu. Oyun çeşitliliği kararları (hangi oyun hiç açılmıyor) bu veriye dayanacak.
- **Nasıl:** Ekranlarda olduğu gibi global işlevler sarmalanır (`beginGame`, `endGame`, `completeSession`, `favorite`, `showMix`); oyun koduna dokunulmadı. `endGame` iki kez çağrılsa da `active.recorded` olduğunda bir kez sayılır. Panel tarafı: ysfdurak.com → `sunucu/olcum/projeler.json` (huni: açtı → oyun başlattı → bitirdi → seans → geri bildirim).
