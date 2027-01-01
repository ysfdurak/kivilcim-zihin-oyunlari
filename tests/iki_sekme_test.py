"""İki sekmede ilerleme kaybı (tur 2, 19 Aralık 2026).

Neden: her sekme açılışta okuduğu kaydı bellekte tutup tamamını yazıyordu; aynı tarayıcıda iki sekme açıkken son kaydeden
sekme, öbüründe oynanan oyunları, düzeyleri ve favorileri siliyordu. Artık öbür sekmenin kaydı birleştirilir.
Çalıştırma: python3 tests/iki_sekme_test.py [chrome-yolu]
"""
import json, mimetypes, pathlib, sys
from playwright.sync_api import sync_playwright

KOK = pathlib.Path(__file__).resolve().parent.parent
BASE = 'https://kivilcim.ysfdurak.com/'


def yol(r):
    u = r.request.url
    if u.startswith(BASE):
        y = u[len(BASE):].split('?')[0].split('#')[0] or 'index.html'
        f = KOK / y
        if f.is_file():
            return r.fulfill(body=f.read_bytes(), content_type=mimetypes.guess_type(str(f))[0] or 'application/octet-stream')
        return r.fulfill(status=404, body='')
    return r.abort()


def main():
    chrome = sys.argv[1] if len(sys.argv) > 1 else None
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path=chrome) if chrome else p.chromium.launch()
        c = b.new_context(bypass_csp=True, service_workers='block'); c.route('**/*', yol)
        a = c.new_page(); a.goto(BASE); a.wait_for_timeout(1500)
        bb = c.new_page(); bb.goto(BASE); bb.wait_for_timeout(1500)
        # A sekmesi bir oyun bitirir ve düzey atlar; B sekmesi (A'nın kaydını hiç okumamış) favori ekler
        a.evaluate("() => { user.history.push({id: 'iki-sekme-a', date: today(), score: 90}); user.levels['iki-sekme-a'] = 4; save(); }")
        bb.wait_for_timeout(300)
        bb.evaluate("() => favorite('iki-sekme-fav')"); bb.wait_for_timeout(300)
        son = json.loads(a.evaluate("() => localStorage.getItem('kivilcim-v1')") or '{}')
        # Çıkarılan favori ve açılan Rahat mod (1 Ocak 2027): öbür sekme bir oyun bitirince favori geri geliyor, mod kapanıyordu.
        sorun = []
        oku = lambda: a.evaluate("() => { const u = JSON.parse(localStorage.getItem('kivilcim-v1')); return [u.favorites, u.relaxed, u.custom] }")
        oyna = lambda s: (s.evaluate("() => { gecmiseYaz({id: GAMES[1].id, date: today(), at: Date.now(), level: 1}); save(); }"), s.wait_for_timeout(200))
        def yap(s, betik): s.evaluate('() => {' + betik + '}'); s.wait_for_timeout(200)
        yap(a, "favorite('grid'); setPref('relaxed', true); user.custom = ['grid', 'stroop', 'nback']; save()"); yap(a, "favorite('grid'); user.custom = ['grid', 'stroop', 'change']; save()"); oyna(bb)
        if oku() != [['iki-sekme-fav'], True, ['grid', 'stroop', 'change']]: sorun.append(f'favori, Rahat mod ya da karışım eskiye döndü: {oku()}')
        yap(bb, "favorite('stroop'); setPref('relaxed', false)"); oyna(a)
        if oku()[:2] != [['iki-sekme-fav', 'stroop'], False]: sorun.append(f'öbür sekmedeki yeni seçim kalmadı: {oku()}')
        a.reload(); a.wait_for_timeout(1500)
        if a.evaluate("[user.favorites, user.relaxed]") != [['iki-sekme-fav', 'stroop'], False]: sorun.append('yenileyince seçim değişti')
        # zamanı olmayan eski kayıt: listeler birleşir, hiçbiri kaybolmaz
        eski = a.evaluate("() => { user = {history: [], favorites: ['a'], levels: {}, relaxed: true, custom: []}; kayitBirlestir({history: [], favorites: ['b'], levels: {}, relaxed: false}); return [user.favorites, user.relaxed] }")
        if eski != [['a', 'b'], True]: sorun.append(f'eski kayıt birleşmesi değişti: {eski}')
        b.close()
    if not any(h.get('id') == 'iki-sekme-a' for h in son.get('history', [])):
        sorun.append('B sekmesinin kaydı A sekmesinde oynanan oyunu sildi')
    if (son.get('levels') or {}).get('iki-sekme-a') != 4:
        sorun.append('B sekmesinin kaydı A sekmesindeki düzeyi sildi')
    if 'iki-sekme-fav' not in (son.get('favorites') or []):
        sorun.append('B sekmesinin kendi favorisi kaydedilmedi')
    if sorun:
        print('İKİ SEKME: KIRMIZI\n- ' + '\n- '.join(sorun)); sys.exit(1)
    print('İKİ SEKME: TEMİZ (öbür sekmenin oyunları, düzeyleri ve favorileri korunuyor)')


if __name__ == '__main__':
    main()
