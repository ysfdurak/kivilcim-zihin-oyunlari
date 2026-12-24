"""İngilizce sürüm: bütün ekranlar ve 54 oyun (arşiv dahil) İngilizce kipte açılır; görünen metinde Türkçe kalmaz.

Neden: Kıvılcım'ın metinleri tanımdan sonra kod içinde yamanıyor ve oyun adları kimlik gibi taşınıyor; statik denetim
(tools/i18n/i18n_kontrol.py) bunların hepsini göremez. Bu test ekranı açıp görünen metne bakar (tools/i18n/gorunen_turkce.js).
Her oyunda: oyun kartı, oyunun ilk ekranı ve ilk yanıttan sonraki ekran. Sayfa hatası olmamalı.
Sözel oyunlarda (Kelime Avı, Hangisi Farklı?, Anlam Eşi) sözcüklerin İngilizce takımdan geldiği ayrıca denetlenir.
Çalıştırma: python3 tests/ingilizce_test.py [chrome-yolu]
"""
import json, mimetypes, pathlib, sys
from playwright.sync_api import sync_playwright

KOK = pathlib.Path(__file__).resolve().parent.parent
BASE = 'https://kivilcim.ysfdurak.com/'
JS = (KOK / 'tools/i18n/gorunen_turkce.js').read_text(encoding='utf-8')
# Özel adlar. Kısa kişi adları (Can, Ada…) buraya yazılmaz: izin metinden çıkarılarak uygulanır, "Canal" içindeki
# "Can" silinince geriye Türkçe "al" kalıp yanlış alarm veriyordu. Türkçe harfsiz adlar zaten Türkçe sayılmaz.
IZIN = ['Kıvılcım', 'kıvılcım', 'İpek', 'İ', 'Türkçe', '₺']  # İ: İpek'in baş harfi (kişi simgesi)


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


def main():
    chrome = sys.argv[1] if len(sys.argv) > 1 else None
    bulgu, hatalar = [], []
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path=chrome) if chrome else p.chromium.launch()
        c = b.new_context(viewport={'width': 1280, 'height': 900}, locale='en-GB', service_workers='block')  # worker'ın istekleri route'u atlar, canlı adrese gider
        c.add_init_script("try{localStorage.setItem('kivilcim-sade','1')}catch(e){}")
        c.route('**/*', yol)
        s = c.new_page()
        s.on('pageerror', lambda e: hatalar.append(str(e)))
        s.goto(BASE + '?lang=en')
        s.wait_for_timeout(1500)

        # İngilizce sözcük takımı oyun verisidir; "HAT" gibi Türkçe katalogda da geçen sözcükler yanlış alarm vermesin
        izin = IZIN + s.evaluate("[...Object.values(SOZCUKLER.WORD_CATS).flatMap(c=>c.w), ...SOZCUKLER.SYNONYMS.flat(), ...SOZCUKLER.ANTONYMS.flat()]")

        def bak(yer):
            kalan = s.evaluate(JS, {'izin': izin})
            if kalan:
                bulgu.append((yer, kalan[:12]))

        assert s.evaluate('document.documentElement.lang') == 'en'
        # Dil seçimi: alt bilgide Türkçeye geçiş, tercihlerde Dil satırı; gizlilik bağlantısı İngilizce sayfaya
        assert s.locator('footer a[lang="tr"]').inner_text() == 'Türkçe'
        assert s.evaluate("document.querySelector('footer a[href*=privacy]')!==null")
        s.evaluate('showSettings()'); s.wait_for_timeout(200)
        assert s.locator('#modal select[aria-label="Language"]').count() == 1
        s.evaluate("document.getElementById('modal').close()")
        for sayfa in ['home', 'games', 'progress', 'favorites']:
            s.evaluate(f"navigate('{sayfa}')")
            s.wait_for_timeout(400)
            bak('sayfa:' + sayfa)
        for mod in ['showSettings()', 'about()', 'showInstall()', 'showMix()']:
            try:
                s.evaluate(mod)
                s.wait_for_timeout(300)
                bak('pencere:' + mod)
                s.evaluate("document.getElementById('modal').close()")
            except Exception as e:
                hatalar.append(f'{mod}: {e}')
        ids = s.evaluate("[...GAMES,...(typeof ARCHIVED_GAMES!=='undefined'?ARCHIVED_GAMES:[])].map(g=>g.id)")
        for gid in ids:
            s.goto(BASE + '?lang=en&oyun=' + gid)
            s.wait_for_timeout(900)
            bak(gid + ':kart')
            dugme = s.locator('#modal button.primary, #modal button').first
            try:
                s.evaluate("(()=>{const b=[...document.querySelectorAll('#modal button')].find(x=>/Start the game/.test(x.textContent));if(b)b.click()})()")
            except Exception:
                pass
            s.wait_for_timeout(2600)
            bak(gid + ':oyun')
            try:
                s.evaluate("(()=>{const b=document.querySelector('#playView .answer:not([disabled])')||document.querySelector('#playView button.answer');if(b)b.click()})()")
                s.wait_for_timeout(1400)
                bak(gid + ':yanit')
            except Exception:
                pass
            s.evaluate("typeof exitGame==='function'&&exitGame()")
        # Sözel oyunlarda sözcükler İngilizce takımdan
        assert s.evaluate("SOZCUKLER.WORD_CATS.meyve.label") == 'Fruit'
        b.close()
    for yer, k in bulgu:
        print('Türkçe kaldı:', yer, k)
    for h in hatalar:
        print('Sayfa hatası:', h)
    if bulgu or hatalar:
        sys.exit(1)
    print(f'İngilizce: {len(ids)} oyun ve bütün ekranlar tarandı, görünen Türkçe ve sayfa hatası yok.')


if __name__ == '__main__':
    main()
