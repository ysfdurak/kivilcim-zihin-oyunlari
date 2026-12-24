// Yük sırası (KIV-03): ortak işlevlerin çoğu birden çok dosyada yeniden tanımlıdır ve son yüklenen kazanır. Dosya sırası
// değişirse oyun hata vermeden eski hâline döner. Bu test index.html'deki sırayla her işlevin tanım zincirini çıkarır ve
// tests/yuk-sirasi.json ile karşılaştırır: sıra değişince, tanım eklenince ya da silinince kırmızı olur.
// Bilerek değiştirdiysen: node tests/yuk_sirasi_test.cjs --yaz, sonra JSON'daki farkı oku (hangi dosya artık son?).
// Yeni oyun zinciri uzatmaz: oyunKaydet({...}) ile eklenir (kayit.js). Yeni zincir halkası YASAK listesinde ayrıca durdurulur.
const fs = require('node:fs'), path = require('node:path'), assert = require('node:assert/strict');
const kok = path.join(__dirname, '..'), oku = (f) => fs.readFileSync(path.join(kok, f), 'utf8');
const sira = [...oku('index.html').matchAll(/<script src="([^"]+\.js)"/g)].map((m) => m[1]).filter((f) => !/^https?:/.test(f));

const ilk = new Set(), tanim = {};
for (const f of sira) for (const m of oku(f).matchAll(/(?:^|[;}])(?:async )?function (\w+)\(/gm)) ilk.add(m[1]);
for (const f of sira) {
  const t = oku(f), yer = [];
  for (const m of t.matchAll(/(?:^|[;}])(?:async )?function (\w+)\(/gm)) yer.push([m.index, m[1], f]);
  for (const m of t.matchAll(/(?:^|[;}])(\w+)=(?:async )?(?:function\b|\([^()]*\)=>)/gm)) if (ilk.has(m[1])) yer.push([m.index, m[1], f]);
  for (const [, ad, d] of yer.sort((a, b) => a[0] - b[0])) (tanim[ad] ??= []).push(d);
}
const zincir = Object.fromEntries(Object.entries(tanim).filter(([, d]) => new Set(d).size > 1).sort(([a], [b]) => a.localeCompare(b)));
const simdi = { sira, zincir }, dosya = path.join(__dirname, 'yuk-sirasi.json');
if (process.argv.includes('--yaz')) {
  fs.writeFileSync(dosya, JSON.stringify(simdi, null, 1).replace(/\[\n\s+([^\]]+?)\n\s+\]/g, (_, x) => '[' + x.replace(/\n\s+/g, ' ') + ']') + '\n');
  console.log(`yazıldı: ${sira.length} dosya, ${Object.keys(zincir).length} işlev`); process.exit(0);
}
const kayit = JSON.parse(fs.readFileSync(dosya, 'utf8')), fark = [];
if (kayit.sira.join() !== sira.join()) fark.push(`dosya sırası değişti:\n  kayıtta ${kayit.sira.join(' ')}\n  şimdi   ${sira.join(' ')}`);
for (const ad of new Set([...Object.keys(kayit.zincir), ...Object.keys(zincir)])) {
  const a = (kayit.zincir[ad] || []).join(' → '), b = (zincir[ad] || []).join(' → ');
  if (a !== b) fark.push(`${ad}: kayıtta "${a || 'tek dosyada'}", şimdi "${b || 'tek dosyada'}"`);
}
assert.deepEqual(fark, [], 'Yük sırası değişti; bilerek yaptıysan --yaz ile güncelle:\n' + fark.join('\n'));

// Oyun ekleyen dosyalar dondu: bu işlevlerin zinciri uzamaz, yeni oyun kayit.js'e yazılır.
const YASAK = { nextRound: 9, art: 9, difficultySummary: 11, initArcade: 7, initPuzzle: 4 };
for (const [ad, en] of Object.entries(YASAK)) assert.ok(zincir[ad].length <= en, `${ad} zinciri ${zincir[ad].length} halka (en çok ${en}): yeni oyunu oyunKaydet() ile ekle`);

// Çevrimdışı kopya aynı dosyaları içerir.
const sw = [...oku('sw.js').match(/const core = \[([\s\S]*?)\]\.map/)[1].matchAll(/'([^']+\.js)'/g)].map((m) => m[1]);
assert.deepEqual(sira.filter((f) => !sw.includes(f)), [], 'sw.js core listesinde olmayan betik');
console.log(`Yük sırası sabit: ${sira.length} dosya, ${Object.keys(zincir).length} işlevin son tanımı kayıttaki gibi.`);
