"""Ana ekran: "YENİ" yalnız tarihi olan yeni oyunda yazar, karışım kartı gerekçesini söyler (KIV-04, KIV-05).

Neden: denetimde (24 Aralık 2026) ilk kez gelen kişi üç kartta "YENİ OYNANIŞ", altta "Yeni: …" görüyordu; oyunların
hepsi beş haftalıktı. Karışım kartı da neden bu üç oyunun geldiğine dair hiçbir şey söylemiyordu.
Çalıştırma: python3 tests/ana_ekran_test.py [chrome-yolu]
"""
import sys
from playwright.sync_api import sync_playwright
from dogru_yanit_test import BASE, yol

BEKLENEN = {
    'tr': {'ilk': 'Üç ayrı beceri: ', 'bugun': 'Bugün çalıştıkların: Hafıza.', 'dun': 'en son dün çalıştın', 'gun': '5 gündür çalışmadın', 'hic': 'henüz denemedin', 'yeni': 'YENİ'},
    'en': {'ilk': 'Three different skills: ', 'bugun': 'Trained today: Memory.', 'dun': 'last trained yesterday', 'gun': 'not trained for 5 days', 'hic': 'not tried yet', 'yeni': 'NEW'},
}


def main():
    chrome = sys.argv[1] if len(sys.argv) > 1 else None
    sorun = []
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path=chrome) if chrome else p.chromium.launch()
        for dil, m in BEKLENEN.items():
            c = b.new_context(viewport={'width': 390, 'height': 844}, service_workers='block')  # worker'ın istekleri route'u atlar
            c.route('**/*', yol)
            s = c.new_page()
            s.on('pageerror', lambda e: sorun.append('sayfa hatası: ' + str(e)))
            s.goto(BASE + '?lang=' + dil)
            s.wait_for_timeout(900)
            # Gövde yazı tipi siteden gelir (28 Aralık 2026): yalnız adla çağrılınca çoğu cihazda yedek yazı görünüyordu.
            if not s.evaluate("() => [...document.fonts].some(f => f.family.replace(/[\"']/g, '') === 'DM Sans' && f.status === 'loaded')"):
                sorun.append(f'{dil}: DM Sans siteden yüklenmedi (fonts/ ya da @font-face eksik)')

            def satir(gecmis):
                """gecmis: karışımdaki becerilerin kaç gün önce çalışıldığı; 'hafiza' bugünkü tek oyun."""
                s.evaluate("""g => { const kat = dailyIds().map(id => getGame(id).cat);
                  user.history = g === 'hafiza' ? [{ id: 'grid', date: today() }]
                    : g.flatMap((n, i) => n === null ? [] : [{ id: GAMES.find(o => o.cat === kat[i]).id, date: dayKey(-n) }]);
                  renderHome(); }""", gecmis)
                return s.locator('.mixReason').inner_text()

            def bekle(ad, metin, parca):
                if parca not in metin:
                    sorun.append(f'{dil} {ad}: "{metin}" içinde "{parca}" yok')

            bekle('geçmiş boş', satir([]), m['ilk'])
            bekle('bugün oynadı', satir('hafiza'), m['bugun'])
            bekle('5 gün önce', satir([2, 5, 1]), m['gun'])
            bekle('dün', satir([1, 1, 1]), m['dun'])
            bekle('bir beceri hiç oynanmadı', satir([1, None, 3]), m['hic'])

            # Etiket: tarihsiz ve eski oyunda yok, son 30 günde eklenende var.
            s.evaluate("user.history = []; renderHome()")
            if s.locator('.gameBadge', has_text=m['yeni']).count():
                sorun.append(f'{dil}: hiçbir oyun yeni değilken ana ekranda "{m["yeni"]}" yazıyor')
            for gun, var in ((0, True), (30, True), (31, False), (-1, False)):
                html = s.evaluate("n => card({ ...GAMES[0], eklendi: dayKey(-n) })", gun)
                if (f'>{m["yeni"]}<' in html) != var:
                    sorun.append(f'{dil}: {gun} gün önce eklenen oyunda etiket {"yok" if var else "var"}')
            c.close()

        # Karışım kartı her gün aynı yükseklikte (27 Aralık 2026): adlar ve gerekçe satır sayısını değiştirince kart ve altındaki
        # bölüm her gün kayıyordu; görsel fark testi bunu "yayın değişmeden değişti" diye iki gece bildirdi. DM Sans yüklü olmayan
        # cihazdaki yedek yazıyla (GitHub makinesindeki gibi) masaüstü ve telefonda 60 gün denenir.
        import datetime
        for dil in BEKLENEN:
            for genislik in (1280, 768, 390):
                c = b.new_context(viewport={'width': genislik, 'height': 800}, service_workers='block', timezone_id='Europe/Istanbul')
                c.route('**/*', yol)
                s = c.new_page()
                s.clock.set_fixed_time(datetime.datetime(2026, 12, 1, 6, tzinfo=datetime.timezone.utc))
                s.goto(BASE + '?lang=' + dil)
                s.wait_for_timeout(600)
                s.add_style_tag(content='*{font-family:"DejaVu Sans",sans-serif!important}')
                boylar = {}
                for gun in range(60):
                    s.clock.set_fixed_time(datetime.datetime(2026, 12, 1, 6, tzinfo=datetime.timezone.utc) + datetime.timedelta(days=gun))
                    boy = s.evaluate("() => { user.history = []; renderHome(); return Math.round(document.querySelector('.dailyCard').getBoundingClientRect().height) }")
                    boylar.setdefault(boy, s.locator('.dailyCard p').first.inner_text().split('\n')[0])
                if len(boylar) > 1:
                    sorun.append(f'{dil} {genislik} px: karışım kartının yüksekliği güne göre değişiyor: '
                                 + '; '.join(f'{k} px ({v})' for k, v in sorted(boylar.items())))
                c.close()
        b.close()
    if sorun:
        print('\n'.join(sorun))
        sys.exit(1)
    print('Ana ekran: gerekçe satırı beş durumda doğru, "yeni" etiketi yalnız son 30 günde (TR ve EN).')


if __name__ == '__main__':
    main()
