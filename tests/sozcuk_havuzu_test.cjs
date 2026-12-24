// Sözel oyunların sözcük havuzu (KIV-02). Denetimde (24 Aralık 2026) Kelime Avı 9-10. düzeyde yalnız 20 sözcük vardı
// (4 oturumda bitiyordu) ve Anlam Eşi'nde düzey arttıkça sözcük zorlaşmıyor, yalnız süre kısalıyordu.
// Ölçülen: toplam havuz, her düzeyde kaç oturum tekrarsız oynanır, üst düzeyin gerçekten daha seyrek sözcük vermesi,
// çeldiricinin aynı zorluk ve türden bulunması, veri hataları (iki kategoride sözcük, iki kez çift).
// Çalıştırma: node tests/sozcuk_havuzu_test.cjs
const fs = require('node:fs'), path = require('node:path'), assert = require('node:assert/strict');
const oku = (f) => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');
const src = oku('sozcukler.js');
const uzunluklar = new Function(oku('sozel-oyunlar.js').match(/function anagramLengths[^\n]+/)[0] + ';return anagramLengths')();
for (const dil of ['tr', 'en']) {
  globalThis.DIL = dil;
  const { S, zorluk, yasakli } = new Function(src + '\nreturn {S:SOZCUKLER,zorluk:sozcukZorlugu,yasakli:anlamYasakli}')();
  const kat = Object.entries(S.WORD_CATS), hepsi = kat.flatMap(([, c]) => c.w);
  // Taban: denetimdeki havuzun (146 sözcük, 35 eş, 30 zıt çift) en az üç katı.
  assert.ok(hepsi.length >= 438, `${dil}: ${hepsi.length} sözcük (en az 438)`);
  assert.ok(S.SYNONYMS.length >= 105 && S.ANTONYMS.length >= 90, `${dil}: ${S.SYNONYMS.length} eş, ${S.ANTONYMS.length} zıt`);
  assert.deepEqual(hepsi.filter((w, i) => hepsi.indexOf(w) !== i), [], `${dil}: sözcük iki kez geçiyor`);
  for (const [k, c] of kat) {
    assert.ok(c.w.length >= 18, `${dil} ${k}: ${c.w.length} sözcük`);
    for (const w of c.w) assert.match(w, dil === 'tr' ? /^[A-ZÇĞİÖŞÜ]{3,10}$/ : /^[A-Z]{3,10}$/, `${dil} ${k}: ${w}`);
  }
  for (const g of [...S.CLOSE_CATS, ...S.KARISIR]) for (const k of g) assert.ok(S.WORD_CATS[k], `${dil}: bilinmeyen kategori ${k}`);
  const anahtar = (g) => g.slice().sort().join();
  assert.deepEqual(S.CLOSE_CATS.map(anahtar).filter((x) => S.KARISIR.map(anahtar).includes(x)), [], 'karışan gruplar yakın grup olamaz');
  // Her kategorinin, karışmayan bir uzak grubu olmalı (Hangisi Farklı? 1-6. düzey)
  for (const [k] of kat) assert.ok(kat.some(([o]) => o !== k && ![...S.CLOSE_CATS, ...S.KARISIR].some((p) => p.includes(k) && p.includes(o))), `${dil} ${k}: uzak grup yok`);

  const ort = (l) => l.reduce((a, b) => a + b, 0) / l.length;
  let onceki = 0;
  for (let n = 1; n <= 10; n++) {
    const z = zorluk('anagram', n), havuz = hepsi.filter((w) => uzunluklar(n).includes([...w].length) && z.includes(S.ZORLUK[w]));
    assert.ok(havuz.length >= 60, `${dil} Kelime Avı ${n}. düzey: ${havuz.length} sözcük, 10 oturumluk değil (en az 60)`);
    const m = zorluk('meaning', n), o = ort(m);
    assert.ok(o >= onceki, `${n}. düzey Anlam Eşi öncekinden kolay`); onceki = o;
    for (const [ad, liste] of [['syn', S.SYNONYMS], ['ant', S.ANTONYMS]]) {
      if ((n <= 2 && ad === 'syn') || (n > 2 && n <= 4 && ad === 'ant')) continue;
      const duzey = (p) => m.includes(S.CIFT_BILGI.get(p).zorluk), l = liste.filter(duzey);
      assert.ok(l.length >= 30, `${dil} Anlam Eşi ${ad} ${n}. düzey: ${l.length} çift (en az 30)`);
      for (const p of l) for (const w of p) {
        const y = yasakli(ad, w), tur = S.CIFT_BILGI.get(p).tur;
        const cel = new Set([...S.SYNONYMS, ...S.ANTONYMS].filter((q) => duzey(q) && S.CIFT_BILGI.get(q).tur === tur).flat().filter((x) => !y.has(x)));
        assert.ok(cel.size >= 6, `${dil} ${ad} ${w} ${n}. düzey: aynı türden ${cel.size} çeldirici`);
      }
    }
  }
  assert.ok(ort(zorluk('meaning', 10)) > ort(zorluk('meaning', 1)), 'üst düzey yalnız hız demek olmamalı');
  // BENZER kümeleri birbirine zincirlenir; zıt bir çift aynı kümeye düşerse doğru cevap yasaklanmış olur.
  const bilinen = new Set([...S.SYNONYMS, ...S.ANTONYMS].flat());
  for (const g of S.BENZER) for (const w of g) assert.ok(bilinen.has(w), `${dil}: BENZER'de oyunda olmayan sözcük ${w}`);
  for (const [a, b] of S.ANTONYMS) assert.ok(!yasakli('syn', a).has(b), `${dil}: ${a} ile ${b} hem zıt hem yakın anlamlı`);
  console.log(`${dil}: ${hepsi.length} sözcük, ${kat.length} kategori, ${S.SYNONYMS.length} eş, ${S.ANTONYMS.length} zıt çift; her düzeyde en az 10 oturumluk Kelime Avı`);
}
