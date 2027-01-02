// Projenin dışarıda yazılan sayıları (ysfdurak.com) buradan okunur: sayilar.json. Sayılar içerikten çıkar, elle yazılmaz.
//   node tools/sayilar.cjs            sayilar.json'ı yazar
//   node tools/sayilar.cjs --kontrol  dosya ya da belgedeki sayı içerikten gerideyse durur (CI)
// Anlatım: https://github.com/ysfdurak/ysfdurak.com/blob/main/docs/SAYILAR.md
const fs = require('node:fs'), path = require('node:path'), vm = require('node:vm');
const kok = path.join(__dirname, '..'), oku = (f) => fs.readFileSync(path.join(kok, f), 'utf8');
const tr = (n) => n.toLocaleString('tr-TR');

// Oyunlar catalog.js ile sonraki dosyalarda eklenip çıkarılır; sayı, bütün betikler index.html'deki sırayla yüklenince kalandır.
function say() {
  const sahte = new Proxy(function () {}, { get: (_, k) => (k === Symbol.toPrimitive ? () => '' : k === Symbol.iterator ? function* () {} : k === 'length' ? 0 : sahte), apply: () => sahte, construct: () => sahte, set: () => true });
  const bos = () => {}, w = { console, document: sahte, localStorage: { getItem: () => null, setItem: bos }, navigator: {}, location: { search: '', hash: '', protocol: 'https:', hostname: 'x', pathname: '/' },
    addEventListener: bos, setTimeout: bos, setInterval: bos, matchMedia: () => ({ matches: false, addEventListener: bos }), fetch: () => new Promise(bos) };
  w.window = w; w.self = w; vm.createContext(w);
  for (const [, f] of oku('index.html').matchAll(/<script\b[^>]*?src="([\w.-]+\.js)"/g)) vm.runInContext(oku(f), w, { filename: f });
  return vm.runInContext('({ oyun: GAMES.length, alan: new Set(GAMES.map((g) => g.cat)).size })', w);
}

// Belgede yazan hâli: sayı değişince belge de değişsin
const belge = (s) => ({ 'README.md': [`${tr(s.oyun)} kısa oyun`, `${tr(s.alan)} kategoride ${tr(s.oyun)} oyun`], 'index.html': [`<small>${tr(s.oyun)}</small>`] });

(async () => {
  const s = await say(), metin = JSON.stringify(s, null, 2) + '\n';
  for (const [k, n] of Object.entries(s)) if (!Number.isInteger(n) || n < 1) throw new Error(`${k}: sayılamadı (${n})`);
  if (!process.argv.includes('--kontrol')) { fs.writeFileSync(path.join(kok, 'sayilar.json'), metin); console.log(metin.trim()); return; }
  const hata = [];
  if (oku('sayilar.json') !== metin) hata.push('sayilar.json içerikten geride: node tools/sayilar.cjs');
  for (const [f, l] of Object.entries(belge(s))) for (const x of l) if (!oku(f).includes(x)) hata.push(`${f}: "${x}" yazmıyor (içerikten sayılan)`);
  if (hata.length) { console.error(hata.join('\n')); process.exit(1); }
  console.log('Sayılar içerikle aynı: ' + JSON.stringify(s));
})();
