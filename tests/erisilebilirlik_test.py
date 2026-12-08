"""Erişilebilirlik taraması (denetim GH-028), gerçek Chrome + axe-core.

Ana sayfa ve her oyunun açılış ekranı + ilk turu, masaüstü (1280) ve telefon (390) genişliğinde
WCAG 2 A/AA kurallarıyla taranır. Ayrıca: yatay taşma yok, dokunma hedefleri en az 24×24 px (WCAG 2.2 AA),
oyun ekranında klavyeyle odaklanabilir öğe var. Bulunan ihlaller oyun ve kural adına göre yazdırılır.

Çalıştırma: python3 tests/erisilebilirlik_test.py [chrome-yolu] [axe.min.js yolu]
axe-core: npm i axe-core (ya da başka projedeki node_modules/axe-core/axe.min.js)
"""
import functools, http.server, json, os, socketserver, sys, threading
from playwright.sync_api import sync_playwright

REPO = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CHROME = sys.argv[1] if len(sys.argv) > 1 else '/usr/bin/google-chrome'
AXE = sys.argv[2] if len(sys.argv) > 2 else os.path.join(REPO, 'tools', 'node_modules', 'axe-core', 'axe.min.js')


def sunucu():
    class Sessiz(http.server.SimpleHTTPRequestHandler):
        def log_message(self, *a):
            pass
    socketserver.TCPServer.allow_reuse_address = True
    srv = socketserver.TCPServer(('127.0.0.1', 0), functools.partial(Sessiz, directory=REPO))
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    return srv, f'http://127.0.0.1:{srv.server_address[1]}/'


def tara(sayfa, axe_js):
    sayfa.add_script_tag(content=axe_js)
    return sayfa.evaluate("""async () => {
      const r = await axe.run(document, { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21aa'] } });
      return r.violations.map(v => ({ id: v.id, impact: v.impact, n: v.nodes.length, ornek: v.nodes[0]?.target?.join(' ') }));
    }""")


def kucuk_hedefler(sayfa):
    return sayfa.evaluate("""() => [...document.querySelectorAll('button, a[href], [role=button], input, select')]
      .filter(e => { const r = e.getBoundingClientRect(); const s = getComputedStyle(e);
        return r.width > 0 && r.height > 0 && s.visibility !== 'hidden' && (r.width < 24 || r.height < 24) && !e.closest('svg'); })
      .map(e => (e.getAttribute('aria-label') || e.textContent || e.tagName).trim().slice(0, 30))""")


def main():
    axe_js = open(AXE).read()
    srv, url = sunucu()
    sorun = {}
    try:
        with sync_playwright() as p:
            t = p.chromium.launch(executable_path=CHROME, args=['--no-sandbox'])
            for ad, gen, yuk in (('masaüstü', 1280, 800), ('telefon', 390, 844)):
                b = t.new_context(viewport={'width': gen, 'height': yuk}, reduced_motion='reduce', bypass_csp=True)  # axe satır içi betikle eklenir; uygulamanın CSP'si artık 'unsafe-inline' içermiyor
                s = b.new_page()
                s.goto(url, wait_until='networkidle')
                s.evaluate("() => { try { document.querySelectorAll('dialog[open]').forEach(d => d.close()); } catch {} }")
                for v in tara(s, axe_js):
                    sorun.setdefault(f"{v['id']} ({v['impact']})", set()).add(f'ana sayfa/{ad}')
                if s.evaluate('document.documentElement.scrollWidth > innerWidth + 1'):
                    sorun.setdefault('yatay taşma', set()).add(f'ana sayfa/{ad}')
                for h in kucuk_hedefler(s):
                    sorun.setdefault('dokunma hedefi < 24px', set()).add(f'ana sayfa/{ad}: {h}')
                oyunlar = s.evaluate('GAMES.map(g => g.id)')
                for oyun in oyunlar:
                    s.goto(url, wait_until='networkidle')
                    try:
                        s.evaluate(f"() => openGame({json.dumps(oyun)})")
                        s.wait_for_timeout(250)
                        s.evaluate(f"() => {{ try {{ beginGame({json.dumps(oyun)}); }} catch (e) {{}} }}")
                        s.wait_for_timeout(400)
                    except Exception as e:
                        sorun.setdefault('oyun açılamadı', set()).add(f'{oyun}: {str(e)[:80]}')
                        continue
                    for v in tara(s, axe_js):
                        sorun.setdefault(f"{v['id']} ({v['impact']})", set()).add(f'{oyun}/{ad}')
                    if s.evaluate('document.documentElement.scrollWidth > innerWidth + 1'):
                        sorun.setdefault('yatay taşma', set()).add(f'{oyun}/{ad}')
                    if ad == 'masaüstü' and not s.evaluate("() => [...document.querySelectorAll('#playView button, #playView [tabindex]:not([tabindex=\"-1\"])')].some(e => e.offsetParent)"):
                        sorun.setdefault('klavyeyle odaklanılacak öğe yok', set()).add(oyun)
                b.close()
            t.close()
    finally:
        srv.shutdown()
    print(f'{len(oyunlar)} oyun × 2 genişlik tarandı.')
    for k in sorted(sorun):
        yerler = sorted(sorun[k])
        print(f'- {k}: {len(yerler)} yer · ' + ', '.join(yerler[:8]) + (' …' if len(yerler) > 8 else ''))
    ciddi = [k for k in sorun if '(critical)' in k or '(serious)' in k or k in ('yatay taşma', 'oyun açılamadı')]
    print('SONUÇ:', 'ciddi ihlal yok' if not ciddi else 'ciddi: ' + ', '.join(ciddi))
    sys.exit(1 if ciddi else 0)


if __name__ == '__main__':
    main()
