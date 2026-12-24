"""Doğru yanıt iki dilde de doğru sayılır (İngilizce sürüm, Aralık 2026).

Neden: çeviri bir metni hem ekranda gösterip hem de yanıtla karşılaştırırsa (renk adı, sözcük, kural etiketi) biri
çevrilip öbürü çevrilmeyince doğru yanıt yanlış sayılır; ekranda bir şey görünmez, oyun sessizce bozulur.
Her tur tabanlı oyunda birkaç tur boyunca oyunun beklediği yanıt (active.expected) verilir; Türkçede doğru sayılan
her yanıt İngilizcede de doğru sayılmalı. Sözel oyunlarda (Kelime Avı, Hangisi Farklı?, Anlam Eşi) sözcükler o dilin
takımından gelmeli.
Çalıştırma: python3 tests/dogru_yanit_test.py [chrome-yolu]
"""
import mimetypes, pathlib, sys
from playwright.sync_api import sync_playwright

KOK = pathlib.Path(__file__).resolve().parent.parent
BASE = 'https://kivilcim.ysfdurak.com/'
TUR = 4


def yol(r):
    u = r.request.url
    if 'olcum.ysfdurak.com' in u:
        return r.fulfill(body='', content_type='application/javascript')
    if u.startswith(BASE):
        y = u[len(BASE):].split('?')[0].split('#')[0] or 'index.html'
        f = KOK / y
        if f.is_file():
            return r.fulfill(body=f.read_bytes(), content_type=mimetypes.guess_type(str(f))[0] or 'application/octet-stream')
        return r.fulfill(status=404, body='')
    return r.abort()


KUR = """() => { window.__sonuc = []; const f = finishRound;
  finishRound = function (ok, ...r) { if (active && active.awaiting) window.__sonuc.push(!!ok); return f.call(this, ok, ...r) }; }"""


def oyna(b, dil):
    c = b.new_context(viewport={'width': 1280, 'height': 900}, bypass_csp=True, service_workers='block')   # worker'ın istekleri route'u atlar, canlı adrese gider; wait_for_function dizesi CSP'de eval sayılır
    c.route('**/*', yol)
    s = c.new_page()
    hatalar = []
    s.on('pageerror', lambda e: hatalar.append(str(e)))
    s.goto(BASE + '?lang=' + dil)
    s.wait_for_timeout(1200)
    s.evaluate("user.relaxed = true")   # süre sınırı yok: tur kendiliğinden bitmez
    ids = s.evaluate("GAMES.filter(g => g.kind === 'round').map(g => g.id)")
    sonuc, sozcuk = {}, {}
    for gid in ids:
        s.evaluate(f"openGame('{gid}'); beginGame('{gid}', false)")
        s.wait_for_timeout(300)
        s.evaluate(KUR)
        for _ in range(TUR):
            try:
                s.wait_for_function("active && active.awaiting && active.expected !== undefined", timeout=8000)
            except Exception:
                break
            if gid in ('anagram', 'oddword', 'meaning'):
                sozcuk.setdefault(gid, s.evaluate("document.querySelector('#board').innerText + ' ' + document.querySelector('#answers')?.innerText"))
            s.evaluate("respond(active.expected)")
            s.wait_for_timeout(250)
            s.evaluate("typeof nextRound === 'function' && active && !active.awaiting && nextRound()")
            s.wait_for_timeout(250)
        sonuc[gid] = s.evaluate("window.__sonuc")
        s.evaluate("typeof exitGame === 'function' && exitGame()")
    c.close()
    return sonuc, sozcuk, hatalar


def main():
    chrome = sys.argv[1] if len(sys.argv) > 1 else None
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path=chrome) if chrome else p.chromium.launch()
        tr, _, h1 = oyna(b, 'tr')
        en, soz, h2 = oyna(b, 'en')
        b.close()
    sorun = []
    for gid, liste in tr.items():
        dogru_tr = [x for x in liste if x]
        if not dogru_tr:
            continue   # bu oyunda beklenen yanıt respond() ile verilmiyor (ayrı arayüz); bu test kapsamı dışında
        if en.get(gid) and not all(en[gid]):
            sorun.append(f'{gid}: TR {liste} · EN {en[gid]}')
    for gid, metin in soz.items():
        if any(ch in metin for ch in 'ÇĞİÖŞÜçğıöşü'):
            sorun.append(f'{gid}: İngilizcede Türkçe sözcük: {metin[:120]}')
    for h in h1 + h2:
        sorun.append('sayfa hatası: ' + h)
    if sorun:
        print('\n'.join(sorun))
        sys.exit(1)
    kapsanan = [g for g, l in tr.items() if any(l)]
    print(f'Doğru yanıt iki dilde de doğru: {len(kapsanan)} tur tabanlı oyun ({", ".join(kapsanan)}).')


if __name__ == '__main__':
    main()
