// Kelime Avı: aynı harflerle kurulan başka geçerli sözcük "yanlış" sayılmaz (yönerge böyle söyler). 22 Aralık 2026: sözcükler
// gerçek kullanım sıklığı listesiyle (wordfreq) tarandı; TİLKİ için KİLİT, KİTAP için TAKİP, DOG için GOD yazan "yanlış" alıyordu.
// Çalıştırma: node tests/anagram_test.cjs
const fs = require('node:fs'), path = require('node:path'), assert = require('node:assert/strict');
const src = fs.readFileSync(path.join(__dirname, '..', 'sozcukler.js'), 'utf8');
const sirala = (w) => [...w].sort().join('');
for (const [dil, ornek] of [['tr', { TİLKİ: 'KİLİT', KİTAP: 'TAKİP', ÇİLEK: 'ÇELİK', PALTO: 'PLATO' }], ['en', { DOG: 'GOD', CLOUD: 'COULD', CANOE: 'OCEAN' }]]) {
  globalThis.DIL = dil;
  const S = new Function(src + '\nreturn SOZCUKLER;')();
  const hepsi = new Set(Object.values(S.WORD_CATS).flatMap((c) => c.w));
  for (const [w, alt] of Object.entries(S.ANAGRAM_ALT)) {
    assert.ok(hepsi.has(w), `${dil}: ${w} oyunda yok, ANAGRAM_ALT kaydı işe yaramaz`);
    for (const a of alt) { assert.equal(sirala(a), sirala(w), `${dil}: ${a} ile ${w} aynı harfler değil`); assert.notEqual(a, w); }
  }
  for (const [w, a] of Object.entries(ornek)) assert.ok(S.ANAGRAM_ALT[w].includes(a), `${dil}: ${w} için ${a} kabul edilmeli`);
  console.log(`${dil}: ${Object.keys(S.ANAGRAM_ALT).length} sözcüğün başka dizilişi kabul ediliyor`);
}
