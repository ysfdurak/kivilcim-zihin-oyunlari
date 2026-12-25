"""Açılışta ve her oyun ekranında konsol hatası yok; açılış 60 farklı günde denenir.

Neden (25 Aralık 2026): #42 sözel oyunları new-games.js'ten sozel-oyunlar.js'e taşıdı. new-games.js "Sözel" alanını
kaydedip ana sayfayı çiziyordu ama alanın oyunları henüz yüklenmemişti; günün karışımı (dailyIds) o gün Sözel alanına
denk gelince boş havuzdan oyun seçip "Cannot read properties of undefined (reading 'id')" verdi. Karışım tarihe bağlı:
PR günü (24 Aralık) Sözel seçilmediği için hiçbir test görmedi, ertesi gün canlıda görsel fark testi yakaladı.
Ders: günün tarihine ya da rastgeleliğe bağlı ekran, testte tek gün değil bütün durumlarıyla açılmalı.

Ne dener:
  1. Ana sayfa, art arda 60 günün her birinde (saat sabitlenir; Sözel dahil her alan karışıma en az bir kez girer),
     boş kayıtla ve eski biçimde bir kayıtla (bilinmeyen oyun kimliği, eksik alanlar).
  2. Dört sayfa (Bugün, kütüphane, Yolculuğum, Favoriler) ve her oyun: açılır, başlar, çıkılır; telefon ve masaüstü.
Sayfa hatası (pageerror) ya da konsol hatası bulgu sayılır.
Çalıştırma: python3 tests/konsol_test.py [chrome-yolu]
"""
import datetime, json, sys
from playwright.sync_api import sync_playwright
from dogru_yanit_test import BASE, yol

GUN = 60
ANAHTAR = 'kivilcim-v1'   # app.js STORE
BASLANGIC = datetime.date(2026, 12, 20)
ESKI_KAYIT = {  # eski sürümlerden kalmış olabilecek biçim: kaldırılmış oyun, eksik alanlar
    'history': [{'id': 'kaldirilmis-oyun', 'date': '2026-11-01'}, {'id': 'grid', 'date': '2026-12-01', 'score': 3}],
    'favorites': ['kaldirilmis-oyun'], 'levels': {'kaldirilmis-oyun': 4},
}


def baglam(b, genislik, yukseklik):
    c = b.new_context(viewport={'width': genislik, 'height': yukseklik}, service_workers='block', bypass_csp=True)
    c.route('**/*', yol)
    return c


def izle(s, sorun, etiket):
    s.on('pageerror', lambda e: sorun.append(f'{etiket()}: sayfa hatası: {e}'))
    s.on('console', lambda m: m.type == 'error' and sorun.append(f'{etiket()}: konsol hatası: {m.text}'))


def main():
    chrome = sys.argv[1] if len(sys.argv) > 1 else None
    sorun = []
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path=chrome) if chrome else p.chromium.launch()

        # 1. Açılış, her gün; boş ve eski kayıtla (kayıt sayfa betiklerinden önce yazılır)
        for kayit in (None, ESKI_KAYIT):
            c = baglam(b, 390, 844)
            if kayit:
                c.add_init_script(f'localStorage.setItem({json.dumps(ANAHTAR)}, {json.dumps(json.dumps(kayit))})')
            else:
                c.add_init_script(f'localStorage.removeItem({json.dumps(ANAHTAR)})')
            s = c.new_page()
            durum = {'ad': ''}
            izle(s, sorun, lambda: durum['ad'])
            for i in range(GUN):
                gun = BASLANGIC + datetime.timedelta(days=i)
                durum['ad'] = f'açılış {gun} ({"eski kayıt" if kayit else "boş kayıt"})'
                s.clock.set_fixed_time(datetime.datetime(gun.year, gun.month, gun.day, 9, 0, tzinfo=datetime.timezone.utc))
                s.goto(BASE)
                s.wait_for_function('typeof dailyIds === "function" && !!document.querySelector("#main")')
                s.wait_for_timeout(150)
            c.close()

        # 2. Her sayfa ve her oyun
        for ad, (g, y) in (('telefon', (390, 844)), ('masaüstü', (1440, 900))):
            c = baglam(b, g, y)
            s = c.new_page()
            durum = {'ad': ad}
            izle(s, sorun, lambda: durum['ad'])
            s.goto(BASE)
            s.wait_for_timeout(900)
            for sayfa in ('home', 'games', 'progress', 'favorites'):
                durum['ad'] = f'{ad} sayfa {sayfa}'
                s.evaluate('p => navigate(p)', sayfa)
                s.wait_for_timeout(150)
            ids = s.evaluate('GAMES.map(g => g.id)')
            for gid in ids:
                durum['ad'] = f'{ad} oyun {gid}'
                s.evaluate('id => { openGame(id); beginGame(id, false) }', gid)
                s.wait_for_timeout(350)
                s.evaluate('() => { if (typeof active !== "undefined" && active) exitGame() }')
            print(f'{ad}: {len(ids)} oyun açıldı')
            c.close()
        b.close()
    if sorun:
        print('\n'.join(dict.fromkeys(sorun)))
        sys.exit(1)
    print(f'Konsol: açılış {GUN} günde (boş ve eski kayıtla), 4 sayfa ve her oyun iki ekranda hatasız.')


if __name__ == '__main__':
    main()
