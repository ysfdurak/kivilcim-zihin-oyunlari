// Anlam Eşi: bir turda tek doğru cevap olur (ön test, 18 Aralık 2026). Eskiden "ZENGİN'in zıt anlamlısı" sorusunda
// YOKSUL doğruyken FAKİR çeldirici olarak çıkıp yanlış sayılabiliyordu; İngilizcede SMALL → BIG sorusunda LARGE.
// Test, sözcük takımını iki dilde yükler ve oyunun kullandığı anlamYasakli() ile her olası tur için çeldirici havuzunu kurar.
// Çalıştırma: node tests/anlam_test.cjs
const fs = require('fs'), vm = require('vm'), assert = require('assert/strict');
const kok = __dirname + '/../';
const oyun = fs.readFileSync(kok + 'sozel-oyunlar.js', 'utf8');
assert.match(oyun, /const banned=anlamYasakli\(task,word\);/, 'Anlam Eşi çeldiricileri anlamYasakli() ile süzmeli');
let tur = 0;
for (const DIL of ['tr', 'en']) {
  const ctx = { DIL };
  ctx.globalThis = ctx;
  vm.runInNewContext(fs.readFileSync(kok + 'sozcukler.js', 'utf8') + ';this.S=SOZCUKLER;this.Y=anlamYasakli', ctx);
  const { SYNONYMS, ANTONYMS, BENZER = [] } = ctx.S;
  assert.equal(typeof ctx.Y, 'function', DIL + ': anlamYasakli tanımlı olmalı');
  const iliski = liste => { const m = {}; for (const [a, b] of liste) { (m[a] ??= new Set()).add(b); (m[b] ??= new Set()).add(a); } return m; };
  const es = iliski([...SYNONYMS, ...BENZER.flatMap(g => g.flatMap(a => g.filter(b => b !== a).map(b => [a, b])))]);
  const zit = iliski(ANTONYMS);
  const havuz = [...new Set([...SYNONYMS, ...ANTONYMS].flat())];
  for (const [gorev, liste] of [['ant', ANTONYMS], ['syn', SYNONYMS]])
    for (const cift of liste)
      for (const ters of [0, 1]) {
        const soz = ters ? cift[1] : cift[0], cevap = ters ? cift[0] : cift[1];
        const yasak = ctx.Y(gorev, soz);
        assert(yasak.has(soz), `${DIL} ${gorev} ${soz}: sözcüğün kendisi çeldirici olmaz`);
        assert(yasak.has(cevap), `${DIL} ${gorev} ${soz}: cevap yasaklıda olmalı (çeldirici olarak tekrar çıkmaz)`);
        // Bağımsız tanım: geçerli cevap = zıt görevde sözcüğün zıtlarının eşleri; eş görevde sözcüğün eşleri ve onların eşleri.
        const gecerli = new Set();
        if (gorev === 'ant') for (const z of zit[soz] || []) { gecerli.add(z); for (const x of es[z] || []) gecerli.add(x); }
        else for (const x of es[soz] || []) { gecerli.add(x); for (const y of es[x] || []) gecerli.add(y); }
        gecerli.delete(soz);
        const cift_dogru = havuz.filter(w => gecerli.has(w) && !yasak.has(w));
        assert.deepEqual(cift_dogru, [], `${DIL} ${gorev} ${soz} → ${cevap}: çeldirici havuzunda başka doğru cevap var`);
        // Zıt görevde sözcüğün eşi tuzak olarak kalabilmeli (düzey 7+).
        if (gorev === 'ant') for (const x of es[soz] || []) assert(!yasak.has(x) || (zit[soz] || new Set()).has(x), `${DIL} ${soz}: eş anlamlı tuzak silinmemeli`);
        tur++;
      }
}
console.log(`Anlam Eşi: ${tur} tur biçiminde tek doğru cevap (TR ve EN).`);
