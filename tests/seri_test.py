"""Seri, oynanan gün ve tamamlanan oyun sayısı 500 kayıtlık geçmiş sınırından hesaplanmaz (K2; zor veri turu 27 Aralık 2026, icerik-01).

Neden: endGame geçmişi son 500 kayda kırpar; seri (art arda gün), "Oyun oynanan gün" ve "Tamamlanan oyun" bu kırpılmış listeden
sayılıyordu. Günde 3 oyun oynayanın serisi 167. günde takılıyor, 30 gün × 20 oyunda seri 25 görünüyordu.
Test gerçek endGame'i çağırır (saat sabitlenir, her gün için oyun bitirilir) ve sayıları bağımsız sayımla karşılaştırır.
Gün sınırı da sabitlenir (K1): Türkiye saatiyle 00:30'daki oyun yeni günündür, 23:30'daki aynı günün.
Çalıştırma: python3 tests/seri_test.py [chrome-yolu]
"""
import datetime, functools, http.server, json, pathlib, sys, threading
from playwright.sync_api import sync_playwright

KOK = pathlib.Path(__file__).resolve().parent.parent
GUN0 = datetime.datetime(2026, 1, 1, 9, 0, tzinfo=datetime.timezone.utc)   # Türkiye 12:00

# Gerçek endGame'i oyun ekranı açmadan çağırır: bitmiş bir bulmaca durumu kurar. Sonuç ekranını çizer, kaydı yazar.
OYNA = """(adet) => { for (let i = 0; i < adet; i++) {
  $('playView').innerHTML = '<div id="gameProgress"></div><div id="gameCounter"></div><div class="arena"></div>';
  active = {game: GAMES.find(g => g.id === 'hanoi'), start: performance.now(), level: 1, startingLevel: 1, quality: 1, resultLabel: 'seri testi',
            variant: 0, moves: 7, completed: true};
  endGame(); }
  active = null; $('playView').innerHTML = ''; }"""
OZET = """() => { navigate('progress'); const s = [...document.querySelectorAll('#main .stat')].map(e => [e.querySelector('small').textContent, e.querySelector('b').textContent]);
  navigate('home'); return {seri: playStreak(), gecmis: user.history.length, bugun: today(), kutular: s,
  kayit: JSON.parse(localStorage.getItem('kivilcim-v1'))}; }"""


def kutu(o, ad):
    return next(int(''.join(c for c in v if c.isdigit()) or 0) for k, v in o['kutular'] if k == ad)


def main():
    chrome = sys.argv[1] if len(sys.argv) > 1 else None
    sunucu = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(type('S', (http.server.SimpleHTTPRequestHandler,), {'log_message': lambda *a: None}), directory=str(KOK)))
    threading.Thread(target=sunucu.serve_forever, daemon=True).start()
    adres = f'http://127.0.0.1:{sunucu.server_address[1]}/'
    sorun = []

    def bekle(kosul, ne):
        if not kosul:
            sorun.append(ne)

    with sync_playwright() as p:
        b = p.chromium.launch(executable_path=chrome) if chrome else p.chromium.launch()

        def sayfa(kayit=None, an=GUN0):
            c = b.new_context(service_workers='block', timezone_id='Europe/Istanbul', locale='tr-TR')
            c.route('**/*', lambda r: r.continue_() if r.request.url.startswith(adres) else r.abort())
            s = c.new_page(); s.clock.install(time=an)
            if kayit is not None:
                s.add_init_script("if(!localStorage.getItem('kivilcim-v1'))localStorage.setItem('kivilcim-v1'," + json.dumps(json.dumps(kayit)) + ")")
            s.goto(adres); s.wait_for_function("typeof playStreak==='function' && typeof endGame==='function' && GAMES.some(g=>g.id==='hanoi')")
            return s

        def gunler(s, gun, oyun, bas=GUN0):
            """gun gün boyunca her gün oyun kadar oyun bitirir; son günün özetini döner."""
            for g in range(gun):
                s.clock.set_fixed_time(bas + datetime.timedelta(days=g)); s.evaluate(OYNA, oyun)
            return s.evaluate(OZET)

        # 1) Bulgunun iki vakası: beklenen seri = oynanan gün (bağımsız sayım).
        for gun, oyun in ((30, 20), (200, 3)):
            s = sayfa(); o = gunler(s, gun, oyun)
            bekle(o['seri'] == gun, f'{gun} gün × {oyun} oyun: seri {o["seri"]}, beklenen {gun}')
            bekle(kutu(o, 'Oyun oynanan gün') == gun, f'{gun} gün × {oyun} oyun: "Oyun oynanan gün" {kutu(o, "Oyun oynanan gün")}, beklenen {gun}')
            bekle(kutu(o, 'Tamamlanan oyun') == gun * oyun, f'{gun} gün × {oyun} oyun: "Tamamlanan oyun" {kutu(o, "Tamamlanan oyun")}, beklenen {gun * oyun}')
            bekle(o['gecmis'] == min(500, gun * oyun), f'geçmiş {o["gecmis"]} kayıt (sınır 500 yerinde olmalı)')
            # Kayıt yeniden açılınca aynı sayılar (yazılan veri tam).
            s.reload(); s.wait_for_function("typeof playStreak==='function'"); o2 = s.evaluate(OZET)
            bekle(o2['seri'] == gun and kutu(o2, 'Tamamlanan oyun') == gun * oyun, f'{gun} × {oyun}: yeniden açınca seri {o2["seri"]}, toplam {kutu(o2, "Tamamlanan oyun")}')
            # Bir gün boş geçince seri sıfırdan başlar (dün de bugün de oynanmadı).
            s.clock.set_fixed_time(GUN0 + datetime.timedelta(days=gun + 1)); s.reload(); s.wait_for_function("typeof playStreak==='function'")
            bekle(s.evaluate('playStreak()') == 0, f'{gun} × {oyun}: boş günden sonra seri sıfırlanmadı')
            s.evaluate(OYNA, 1); bekle(s.evaluate('playStreak()') == 1, 'boş günden sonraki ilk oyunda seri 1 olmalı')
            s.context.close()

        # 2) Sınır + 1 kayıt: tek günde 501 oyun.
        s = sayfa(); o = gunler(s, 1, 501)
        bekle(kutu(o, 'Tamamlanan oyun') == 501 and o['gecmis'] == 500, f'501 oyun: "Tamamlanan oyun" {kutu(o, "Tamamlanan oyun")}, geçmiş {o["gecmis"]}')
        s.context.close()

        # 3) Eski kayıtla açılış (geçiş): 200 gün × 3 oyunun kırpılmış son 500 kaydı, yeni alanlar yok. Seri en az eskisi kadar
        #    (167), sonraki günlerde her gün 1 artar; eski kayıttaki hiçbir alan kaybolmaz.
        eski = {'history': [{'edition': 2, 'id': 'hanoi', 'level': 1, 'quality': 1, 'label': 'eski', 'variant': 0, 'mode': 'short',
                             'date': (GUN0 + datetime.timedelta(days=g, hours=3)).strftime('%Y-%m-%d'), 'at': int((GUN0 + datetime.timedelta(days=g)).timestamp() * 1000) + k}
                            for g in range(200) for k in range(3)][-500:],
                'favorites': ['hanoi'], 'levels': {'hanoi': 4}, 'relaxed': True, 'custom': ['slide'], 'bilinmeyenAlan': {'a': 1}}
        s = sayfa(eski, GUN0 + datetime.timedelta(days=199)); o = s.evaluate(OZET)
        bekle(o['seri'] == 167, f'eski kayıt: açılışta seri {o["seri"]}, beklenen 167 (eskisi kadar)')
        bekle(kutu(o, 'Tamamlanan oyun') == 500 and kutu(o, 'Oyun oynanan gün') == 167, f'eski kayıt: kutular {o["kutular"][:2]}')
        o = gunler(s, 41, 3, GUN0 + datetime.timedelta(days=199))   # bugün dahil 41 gün daha (ilk gün zaten oynanmıştı)
        bekle(o['seri'] == 207, f'eski kayıt + 40 gün: seri {o["seri"]}, beklenen 207')
        bekle(kutu(o, 'Tamamlanan oyun') == 500 + 41 * 3, f'eski kayıt + 123 oyun: "Tamamlanan oyun" {kutu(o, "Tamamlanan oyun")}')
        k = o['kayit']
        bekle(k['favorites'] == ['hanoi'] and 'hanoi' in k['levels'] and k['relaxed'] is True and k['custom'] == ['slide'] and k['bilinmeyenAlan'] == {'a': 1}, 'eski kayıttaki alanlar korunmadı')
        bekle(len(k['history']) == 500 and k['history'][-1]['date'] == o['bugun'], 'geçmiş son 500 kayıt olmalı')
        # Öbür sekme eski sürümle (yeni alanlar olmadan) yazarsa günler ve toplam kaybolmaz.
        s.evaluate("() => { const o = JSON.parse(localStorage.getItem('kivilcim-v1')); delete o.gunler; delete o.toplamOyun; o.history = o.history.slice(-10); kayitBirlestir(o); save(); }")
        o = s.evaluate(OZET)
        bekle(o['seri'] == 207 and kutu(o, 'Tamamlanan oyun') == 623, f'eski sürümlü sekmeyle birleşince seri {o["seri"]}, toplam {kutu(o, "Tamamlanan oyun")}')
        s.context.close()

        # 4) Gün sınırı (K1): UTC 21:30 = Türkiye 00:30 yeni gün; UTC 20:30 = Türkiye 23:30 aynı gün. Yıl sonunda.
        s = sayfa(an=datetime.datetime(2026, 12, 30, 9, 0, tzinfo=datetime.timezone.utc)); s.evaluate(OYNA, 1)
        s.clock.set_fixed_time(datetime.datetime(2026, 12, 31, 20, 30, tzinfo=datetime.timezone.utc)); s.evaluate(OYNA, 1); o = s.evaluate(OZET)
        bekle(o['bugun'] == '2026-12-31' and o['seri'] == 2, f'31 Aralık 23:30: gün {o["bugun"]}, seri {o["seri"]} (beklenen 2026-12-31, 2)')
        s.clock.set_fixed_time(datetime.datetime(2026, 12, 31, 21, 30, tzinfo=datetime.timezone.utc)); o = s.evaluate(OZET)
        bekle(o['bugun'] == '2027-01-01' and o['seri'] == 2, f'1 Ocak 00:30, henüz oynanmadı: gün {o["bugun"]}, seri {o["seri"]} (beklenen 2027-01-01, 2)')
        s.evaluate(OYNA, 1); o = s.evaluate(OZET)
        bekle(o['seri'] == 3 and o['kayit']['history'][-1]['date'] == '2027-01-01', f'1 Ocak 00:30 oyunu: seri {o["seri"]}, kayıt günü {o["kayit"]["history"][-1]["date"]}')
        s.context.close(); b.close()
    sunucu.shutdown()
    if sorun:
        print('SERİ: KIRMIZI\n- ' + '\n- '.join(sorun)); sys.exit(1)
    print('SERİ: TEMİZ (30×20, 200×3, 501 oyun, eski kayıtla geçiş, iki sekme, gün ve yıl sınırı)')


if __name__ == '__main__':
    main()
