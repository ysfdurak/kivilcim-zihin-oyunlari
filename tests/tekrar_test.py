"""Bir oturumda aynı soru iki kez gelmez (denetim KIV-01, Aralık 2026).

Neden: Anlam Eşi her turda sözcük çiftini bütün listeden seçiyordu; 1. düzeyde oturumların %84'ünde bir çift ikinci kez
soruluyor, doğru yanıt düşünmeden biliniyordu. Aynı pick() ile soru seçen öbür oyunlar da burada ölçülür.
Oyunun kendi tur üreticisi iki dilde ve her düzeyde koşturulur; soru kimliği ekrana yazılan sorudan okunur.
Anlam Eşi'nde ayrıca son iki oturumun çiftleri yeniden gelmez ve deneme turu bu geçmişe yazılmaz.
Çalıştırma: python3 tests/tekrar_test.py [chrome-yolu]
"""
import sys
from playwright.sync_api import sync_playwright
from dogru_yanit_test import BASE, yol

OTURUM = 40
# Kimlik: aynı yanıtı ikinci kez "bildiren" bilgi. Hangisi Farklı?'da farklı sözcük, Anlam Eşi'nde çift, ötekilerde işlem.
SOR = """([id, n, oturum]) => {
  const kimlik = { meaning: () => active.explain.split(' (')[0].split(' → ').sort().join('/'), anagram: () => active.word,
    oddword: () => active.explain.split(' ')[0], estimate: () => document.querySelector('.equation').textContent };
  let tekrarli = 0, eski = 0, ornek = ''; const son = [];
  for (let k = 0; k < oturum; k++) {
    beginGame(id, false); const g = [];
    active.level = n; ['used', 'sorulan', 'onceki'].forEach(x => delete active[x]);
    const R = active.game.rounds;
    // beginGame ilk turu 1. düzeyde kurar; o tur sayılmasın diye geçmiş de geri alınır.
    user.anlamSon = JSON.parse(window.__gecmis || '[]');
    for (let i = 0; i < R; i++) { active.round = i; nextRound(); g.push(kimlik[id]()); }
    window.__gecmis = JSON.stringify(user.anlamSon || []);
    if (new Set(g).size < g.length) { tekrarli++; ornek ||= g.find((x, i) => g.indexOf(x) !== i); }
    if (g.some(x => son.slice(-2).flat().includes(x))) eski++;
    son.push(g);
  }
  exitGame(); return { tekrarli, eski, ornek };
}"""


def main():
    chrome = sys.argv[1] if len(sys.argv) > 1 else None
    sorun = []
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path=chrome) if chrome else p.chromium.launch()
        for dil in ('tr', 'en'):
            c = b.new_context(viewport={'width': 1280, 'height': 900}, service_workers='block')  # worker'ın istekleri route'u atlar
            c.route('**/*', yol)
            s = c.new_page()
            s.on('pageerror', lambda e: sorun.append('sayfa hatası: ' + str(e)))
            s.goto(BASE + '?lang=' + dil)
            s.wait_for_timeout(1000)
            s.evaluate('user.relaxed = true')
            for oyun in ('meaning', 'oddword', 'estimate', 'anagram'):
                for n in range(1, 11):
                    s.evaluate('window.__gecmis = null; delete user.anlamSon')
                    r = s.evaluate(SOR, [oyun, n, OTURUM])
                    if r['tekrarli']:
                        sorun.append(f"{dil} {oyun} düzey {n}: {OTURUM} oturumun {r['tekrarli']}'inde aynı soru iki kez (ör. {r['ornek']})")
                    if oyun == 'meaning' and r['eski']:
                        sorun.append(f"{dil} {oyun} düzey {n}: {r['eski']} oturumda son iki oturumun çifti yeniden soruldu")
            # Deneme turu kaydedilmez: çiftleri geçmişe yazılmaz.
            s.evaluate("delete user.anlamSon; beginPractice('meaning')")
            if s.evaluate("(user.anlamSon || []).length > 0"):
                sorun.append(f'{dil}: deneme turunun çifti geçmişe yazıldı')
            c.close()
        b.close()
    if sorun:
        print('\n'.join(sorun))
        sys.exit(1)
    print(f'Tekrar yok: 4 oyun, 10 düzey, iki dil, düzey başına {OTURUM} oturum.')


if __name__ == '__main__':
    main()
