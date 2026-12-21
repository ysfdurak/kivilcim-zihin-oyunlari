// Anonim kullanım ölçümü ve geri bildirim düğmesi (ortak servis: olcum.ysfdurak.com; kaynak: ysfdurak.com → sunucu/olcum).
// Yalnız resmî adreste (kivilcim.ysfdurak.com) yüklenir; başka kopyalar dışarıya istek atmaz.
// Gönderilenler: ekran adı (Bugün, Oyun kütüphanesi…), işlem adı ve açılan oyunun kimliği (oturumda bir kez), aktif süre, cihaz türü, dil. Skor, oyun içeriği, ad, IP yok; çerez yok; DNT/GPC'ye uyar.
// Resmî adres dışında (kurum kurulumu, yerel kopya) ağ isteği göndermeyen "Geri bildirim ver" düğmesi görünür
// (geri-bildirim.js, ysfdurak.com/sablonlar/geri-bildirim; ayarı index.html'deki <meta name="geri-bildirim">, kurum
// data-adres ile kendi adresine yönlendirir, data-kapali ile kapatır). Resmî adreste ortak ölçümün düğmesi olduğu için
// şablon burada kapatılır. Yükleyici bilerek bu dosyada değil: kurum paketi (statik_paket.py) olcum.js'i boşaltır.
(function () {
  if (location.hostname !== 'kivilcim.ysfdurak.com') return;
  var gb = document.querySelector('meta[name="geri-bildirim"]');
  if (gb) gb.setAttribute('data-kapali', '');
  var k = (window.olcumKuyruk = window.olcumKuyruk || []);
  k.push(['ekran', 'home']);
  // Ekranlar adres değiştirmeden navigate() ile açılır; her geçiş ölçüme ekran olarak bildirilir.
  var ekran = function (ad) { (window.olcumKuyruk = window.olcumKuyruk || []).push(['ekran', ad]); };
  var oyunda = function () { try { return typeof active !== 'undefined' && !!active; } catch (e) { return false; } };
  var sarmala = function (ad, sonra) {
    var gercek = window[ad];
    if (typeof gercek !== 'function') return;
    window[ad] = function () { var once = oyunda(); var r = gercek.apply(this, arguments); sonra(arguments, once); return r; };
  };
  // Sayfa değişimi. Oyun açıkken navigate yalnız oyundan çıkar, sayfa değişmez: o durumda exitGame bildirir.
  sarmala('navigate', function (a, once) { if (!once && typeof a[0] === 'string') ekran(a[0]); });
  // Oyun süresi, oyunun açıldığı sayfaya (Bugün, Kütüphane) yazılmasın diye ayrı "oyun" ekranına gider.
  sarmala('beginGame', function () { if (oyunda()) ekran('oyun'); });
  sarmala('exitGame', function () { try { if (!oyunda() && typeof page === 'string') ekran(page); } catch (e) {} });
  // İşlemler (21 Aralık 2026): ekran süresi kişinin oynayıp oynamadığını söylemiyordu. Her işlem oturumda bir kez sayılır;
  // "oyun:<kimlik>" hangi oyunun açıldığını gösterir (skor ve cevap gitmez).
  var giden = {};
  var olay = function (ad) { if (giden[ad]) return; giden[ad] = 1; (window.olcumKuyruk = window.olcumKuyruk || []).push(['olay', ad]); };
  sarmala('beginGame', function (a) { if (!oyunda()) return; olay('islem:oyun_basladi'); if (typeof a[0] === 'string') olay('oyun:' + a[0]); });
  sarmala('endGame', function () { try { if (active && active.recorded) olay('islem:oyun_bitirdi'); } catch (e) {} });
  sarmala('completeSession', function () { olay('islem:seans_tamamladi'); });
  sarmala('favorite', function () { olay('islem:favori'); });
  sarmala('showMix', function () { olay('islem:karisim'); });
  var s = document.createElement('script');
  s.src = 'https://olcum.ysfdurak.com/olcum.js';
  s.defer = true;
  s.dataset.proje = 'kivilcim';
  s.dataset.renk = '#c2410c';
  document.head.appendChild(s);
})();
