# Mülakatta sorulabilecek sorular · Kıvılcım

Bu kart, projeyi kendi ağzınla anlatabilmen için. Cevaplar kısa tutuldu; ayrıntısı belirtilen belgede. Kod yapay zekâ (Claude) ile yazıldı; kapsam, öncelik ve aşağıdaki kararlar senin. Bunu saklama, açıkça söyle: "Ürünü ve kararları ben belirledim, kodu yapay zekâyla yazdım, her kararın nedenini anlatabilirim."

**1. Bu proje ne yapıyor?**
Yetişkinler için hafıza, dikkat, işlem, strateji, sözel, uzamsal ve dinleme alanlarında 50 kısa oyun. Telefonda ve bilgisayarda aynı adresten çalışıyor.

**2. Zorluk nasıl ayarlanıyor?**
Her oyunda 10 düzey: kısa turda %85 ve üzeri sonraki düzeyi açıyor, %55'in altı bir düzey geri götürüyor; akış modunda iki iyi seriyle kendiliğinden yükseliyor.

**3. Bilimsel bir iddia var mı?**
Hayır. Uygulama sonuçları yalnız kendi gelişimini görmen için gösteriyor; başka insanlara göre sıralama ya da bilimsel norm puanı üretmediğini açıkça yazıyor. Kısa zihin egzersizi olarak sunuluyor.

**4. Süre baskısı?**
Süre baskısı olmayan oyunlar 'Sakin' filtresinde toplanıyor.

**5. Erişilebilirlik?**
Büyük yazıda günlük seans kartı ve ana düğme kırpılmıyor, tek elle kullanılabiliyor. Gerçek Android cihazda denenmesi gerekiyor.

**6. Veri?**
Hepsi tarayıcıda; hesap yok.

**7. Teknik yapı?**
Sade JavaScript, Cloudflare Workers üzerinde statik yayın; önbellek adı dosya içeriğinden üretiliyor, CI güncel olmayanı yakalıyor.

**8. Sesli oyunlar?**
Sesler tarayıcıda üretiliyor, çevrimdışı çalışıyor.

**9. Kimin için?**
Kısa mola veren yetişkinler; yarış ya da sıralama yok.

**10. Neyi farklı yapardın?**
Oyun sayısını artırmak yerine daha az oyunu daha iyi dengelemeye odaklanırdım.


## Bu projede verdiğim kararlar (sorun → karar → bedel)

- **İngilizce sürüm, sözcükler çevrilmeden:** Sözel oyunlarda Türkçe sözcüğü çevirmek oyunu bozar (KİRAZ'ın harfleriyle İngilizce sözcük kurulmaz) → her dilin kendi sözcük takımı (`sozcukler.js`), arayüz metni anahtar tabanlı katalogda → İngilizce takımın tek anlamlı sözcüklerle elle bakımı gerekiyor.
- **Kimlik gibi taşınan adlar en sonda çevrilir:** Oyun ve renk adları kodda karşılaştırılıyor → tanımda Türkçe, bütün dosyalar yüklendikten sonra tek geçişte çevriliyor (`ceviri-son.js`) → yeni bir ad eklenince `i18n.json` → `harici_metin`'e de yazılmalı; unutulursa İngilizce taraması yakalar.
- **Sıralama yok:** Rekabet herkese uymaz → yalnız kişisel düzey ve yıldız → sosyal motivasyon yok.

---
Son güncelleme: 19 Kasım 2026.

## Erişilebilirlik nasıl doğrulanıyor? (denetim GH-028)

`tests/erisilebilirlik_test.py` siteyi yerelde açar, gerçek Chrome'da ana sayfayı ve 50 oyunun ilk turunu
masaüstü (1280 px) ve telefon (390 px) genişliğinde axe-core ile WCAG 2 A/AA kurallarına göre tarar; ayrıca yatay
taşmayı ve oyun ekranında klavyeyle odaklanılacak öğe olup olmadığını denetler. CI'da her PR'da çalışır.

İlk taramada bulunanlar ve yapılanlar:
- **Renk karşıtlığı (27 oyun):** koyu oyun yüzeyinde (#0d1c2a) ikincil metinler 3,4:1 civarındaydı; 4,5:1'in
  üstüne çıkacak şekilde aynı ton korunarak açıldı. Açık zeminli parçalarda (akış şeritleri, sayı taşları) metin koyulaştırıldı.
- **İç içe etkileşim (Rota, Safari):** odaklanabilir düğümler `role="img"` taşıyan SVG içindeydi; ekran okuyucu
  bunları göremiyordu. Etkileşimli haritalarda rol `group` yapıldı.

Sınır: tarama her oyunun yalnız ilk turunu görür; sonraki turlarda rastgele çıkan renk/öğe birleşimleri için
tarama iki kez çalıştırılarak denendi. Ekran okuyucuyla (TalkBack) elle bir oyun oynamak hâlâ değerli bir ek test.
