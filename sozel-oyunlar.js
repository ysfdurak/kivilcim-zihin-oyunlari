/* sozel-oyunlar.js — Kelime Avı, Hangisi Farklı?, Anlam Eşi. Her oyun tek kayıt nesnesiyle eklenir (kayit.js); sözcükler
   sozcukler.js'ten gelir. Ortak tur akışı, düzey ve yıldız sistemi games.js ile content.js'tedir. */

/* ---------- Sözcük verisi: sozcukler.js (dile göre Türkçe ya da İngilizce takım; zorluk 1 sık, 2 orta, 3 seyrek) ---------- */
const {WORD_CATS,CLOSE_CATS,KARISIR,ANAGRAM_ALT,SYNONYMS,ANTONYMS,ZORLUK,CIFT_BILGI}=SOZCUKLER;
function relSets(list){const m={};for(const [a,b] of list){(m[a]??=new Set).add(b);(m[b]??=new Set).add(a)}return m}
const SYN=relSets(SYNONYMS),ANT=relSets(ANTONYMS);
const ALL_WORDS=Object.values(WORD_CATS).flatMap(c=>c.w);
const letters=w=>Array.from(w);
const sortedKey=w=>letters(w).sort().join('');
const ANAGRAM_INDEX={};for(const w of ALL_WORDS)(ANAGRAM_INDEX[sortedKey(w)]??=new Set).add(w);
for(const [w,alts] of Object.entries(ANAGRAM_ALT))for(const a of alts)(ANAGRAM_INDEX[sortedKey(w)]??=new Set).add(a);
/** Düzey özetindeki sözcük düzeyi. */
function zorlukAdi(oyun,n){const z=sozcukZorlugu(oyun,n);return z.length===3?__('sıktan seyreğe'):z.includes(1)?(z.length===1?__('günlük sözcükler'):__('günlük ve orta sıklıkta')):z.length===2?__('orta ve seyrek sözcükler'):__('seyrek sözcükler')}
function anagramSuresi(n){return Math.max(20000,50000-n*2600)}
function farkliSuresi(n){return Math.max(4500,12000-n*700)}
function anlamSuresi(n){return Math.max(4500,11000-n*600)}
function anagramLengths(n){return n<=2?[4,5]:n<=4?[5,6]:n<=6?[6,7]:n<=8?[7,8]:[8,9,10]}

/* ---------- Kelime Avı ---------- */
function anagramRound(){const a=active,n=a.level,lens=anagramLengths(n),zor=sozcukZorlugu('anagram',n);let pool=[];for(const [k,c] of Object.entries(WORD_CATS))for(const w of c.w)if(lens.includes(letters(w).length)&&zor.includes(ZORLUK[w]))pool.push([k,w]);if(!pool.length)pool=Object.entries(WORD_CATS).flatMap(([k,c])=>c.w.map(w=>[k,w]));a.used??=[];const fresh=pool.filter(p=>!a.used.includes(p[1]));const [cat,word]=pick(fresh.length?fresh:pool);a.used.push(word);const chars=letters(word);let order;do{order=shuffle(chars.map((_,i)=>i))}while(chars.length>2&&order.every((v,i)=>chars[v]===chars[i]));a.word=word;a.cat=cat;a.tiles=order.map(i=>chars[i]);a.slots=Array(chars.length).fill(null);a.fixedFirst=n<=4;if(a.fixedFirst){const t=a.tiles.findIndex(c=>c===chars[0]);a.slots[0]=t}drawAnagram();a.awaiting=true;newDeadline(anagramSuresi(n))}
function drawAnagram(){const a=active;const used=new Set(a.slots.filter(v=>v!=null));ui(__('Gizli sözcüğü kur.'),__('İpucu: {0} · {1} harf', [WORD_CATS[a.cat].label, letters(a.word).length]),`<div class="kvSlots">${a.slots.map((t,i)=>('<button class="kvSlot ' + (t!=null?'filled':'') + ' ' + (a.fixedFirst&&i===0?'locked':'') + '" aria-label="' + __a('{0}. harf {1}', [i+1, t!=null?a.tiles[t]:__('boş')]) + '" data-onclick="anagramSlot(' + i + ')">' + (t!=null?a.tiles[t]:'') + '</button>')).join('')}</div><div class="kvTiles">${a.tiles.map((c,i)=>`<button class="kvTile" ${used.has(i)?'disabled':''} aria-label="${__a('Harf {0}', [c])}" data-onclick="anagramTile(${i})">${c}</button>`).join('')}</div>`,('<button class="answer" data-onclick="anagramClear()">' + __('Temizle') + '</button><button class="answer" data-onclick="anagramSkip()">' + __('Pas geç') + '</button>'))}
function anagramTile(i){const a=active;if(!a?.awaiting||a.game.id!=='anagram'||a.slots.includes(i))return;const slot=a.slots.indexOf(null);if(slot<0)return;a.slots[slot]=i;redrawAnagram();if(!a.slots.includes(null)){const built=a.slots.map(t=>a.tiles[t]).join('');const ok=built===a.word||ANAGRAM_INDEX[sortedKey(a.word)]?.has(built);finishRound(!!ok,ok?(built===a.word?__('Sözcük: {0}.', [a.word]):__('{0} da geçerli. Aradığımız: {1}.', [built, a.word])):__('Aradığımız sözcük: {0}.', [a.word]))}}
function anagramSlot(i){const a=active;if(!a?.awaiting||a.game.id!=='anagram'||(a.fixedFirst&&i===0))return;a.slots[i]=null;redrawAnagram()}
function anagramClear(){const a=active;if(!a?.awaiting||a.game.id!=='anagram')return;a.slots=a.slots.map((v,i)=>a.fixedFirst&&i===0?v:null);redrawAnagram()}
function anagramSkip(){const a=active;if(!a?.awaiting)return;finishRound(false,__('Aradığımız sözcük: {0}.', [a.word]))}
function redrawAnagram(){const a=active,used=new Set(a.slots.filter(v=>v!=null));document.querySelectorAll('.kvSlot').forEach((b,i)=>{const t=a.slots[i];b.textContent=t!=null?a.tiles[t]:'';b.classList.toggle('filled',t!=null)});document.querySelectorAll('.kvTile').forEach((b,i)=>b.disabled=used.has(i))}

/* ---------- Hangisi Farklı? ---------- */
/** Kategorinin o düzeydeki sözcükleri; bölüm küçükse (ör. günlük çiçek adı az) bir üst bölümle tamamlanır. */
function takim(k,n){const z=sozcukZorlugu('oddword',n),t=WORD_CATS[k].w,s=t.filter(w=>z.includes(ZORLUK[w]));for(const u of [2,1,3])if(s.length<8&&!z.includes(u))s.push(...t.filter(w=>ZORLUK[w]===u));return s}
function oddRound(){const a=active,n=a.level,total=n<=3?4:n<=6?5:6,keys=Object.keys(WORD_CATS);let main,other;const useClose=n>=7||(n>=4&&Math.random()<.5);if(useClose){const pair=shuffle(pick(CLOSE_CATS).slice());[main,other]=pair}else{main=pick(keys);const far=keys.filter(k=>k!==main&&![...CLOSE_CATS,...KARISIR].some(p=>p.includes(main)&&p.includes(k)));other=pick(far)}const words=shuffle(takim(main,n)).slice(0,total-1),odd=pick(sorulmamis(takim(other,n),w=>w));a.sorulan.push(odd);const all=shuffle([...words,odd]);a.expected=all.indexOf(odd);a.explain=__('{0} bir {1}; diğerleri {2}.', [odd, WORD_CATS[other].label.toLocaleLowerCase(YEREL), WORD_CATS[main].label.toLocaleLowerCase(YEREL)]);ui(__('Hangisi gruba ait değil?'),__('Çoğunluğun ortak grubunu bul, dışarıda kalanı seç.'),('<div class="kvHint">' + __('Sözcüklerden biri farklı bir gruptan.') + '</div>'),all.map((w,i)=>answerButton(w,i,'kvWord')).join(''));a.awaiting=true;newDeadline(farkliSuresi(n))}

/* ---------- Anlam Eşi ---------- */
/* Son iki oturumun çiftleri (2 × 10 tur) de atlanır; geçmiş user.anlamSon'da, oyun sonucuyla birlikte kaydedilir. Deneme turu yazılmaz. */
const ANLAM_GECMIS=20;
function anlamCifti(list){const a=active,kimlik=p=>p.slice().sort().join('/');a.onceki??=Array.isArray(user.anlamSon)?user.anlamSon.slice():[];const kalan=sorulmamis(list,kimlik),yeni=kalan.filter(p=>!a.onceki.includes(kimlik(p))),pair=pick(yeni.length?yeni:kalan),k=kimlik(pair);a.sorulan.push(k);if(!a.practice&&!practicePending)user.anlamSon=[...(Array.isArray(user.anlamSon)?user.anlamSon:[]),k].slice(-ANLAM_GECMIS);return pair}
/* Çeldirici aynı zorluktan ve aynı türden gelir (sıfata sıfat, fiile fiil): biçimden elenemez. */
function meaningRound(){const a=active,n=a.level;const task=n<=2?'ant':n<=4?'syn':(Math.random()<.5?'syn':'ant');const zor=sozcukZorlugu('meaning',n),duzeyde=p=>zor.includes(CIFT_BILGI.get(p).zorluk),list=(task==='syn'?SYNONYMS:ANTONYMS).filter(duzeyde),other=task==='syn'?ANT:SYN;const pair=anlamCifti(list),flip=Math.random()<.5,word=flip?pair[1]:pair[0],answer=flip?pair[0]:pair[1];const banned=anlamYasakli(task,word);const count=n<=4?3:4;const opts=[answer];if(n>=7&&other[word]){const lure=[...other[word]].find(w=>!banned.has(w));if(lure)opts.push(lure)}const tur=CIFT_BILGI.get(pair).tur,pool=shuffle([...new Set([...SYNONYMS,...ANTONYMS].filter(p=>duzeyde(p)&&CIFT_BILGI.get(p).tur===tur).flat())]).filter(w=>!banned.has(w)&&!opts.includes(w));/* birbirinin eşi iki çeldirici olmaz: ikisi birden elenir */for(const w of pool)if(opts.length<count&&!opts.slice(1).some(o=>anlamYasakli('syn',o).has(w)))opts.push(w);const shown=shuffle(opts.slice());a.expected=shown.indexOf(answer);a.explain=`${word} → ${answer} (${task==='syn'?__('eş anlamlı'):__('zıt anlamlı')}).`;ui(task==='syn'?__('EŞ ANLAMLISI hangisi?'):__('ZIT ANLAMLISI hangisi?'),task==='syn'?__('Aynı anlama gelen sözcüğü seç.'):__('Karşıt anlamdaki sözcüğü seç.'),`<span class="kvTask ${task}">${task==='syn'?__('EŞ ANLAM'):__('ZIT ANLAM')}</span><span class="stimulus kvBig">${word}</span>`,shown.map((w,i)=>answerButton(w,i,'kvWord')).join(''));a.awaiting=true;newDeadline(anlamSuresi(n))}

/* ---------- Kayıtlar ---------- */
oyunlariEkle(
{tanim:{id:'anagram',name:'Kelime Avı',cat:'verbal',kind:'round',rounds:6,calm:false,desc:__('Karışık harflerden gizli sözcüğü kur.'),instruction:__('Karışık harflere sırayla dokunarak gizli sözcüğü kur. Üstte sözcüğün kategorisi yazar. Bir harfi geri almak için kutusuna dokun. İlk düzeylerde ilk harf verilir; düzey yükseldikçe sözcükler uzar, daha seyrek kullanılanlar gelir ve süre kısalır. Aynı harflerle kurulan başka geçerli bir sözcük de doğru sayılır.')},
 rehber:[__('Üstte sözcüğün kategorisi yazar.'),__('Harflere sırayla dokunarak sözcüğü kur; geri almak için kutuya dokun.'),__('Düzey yükseldikçe sözcük uzar, süre kısalır.')],
 ozet:n=>{const l=anagramLengths(n);return __('{0}–{1} harf · {2} · {3} · {4} sn', [l[0], l[l.length-1], zorlukAdi('anagram',n), n<=4?__('ilk harf verilir'):__('ipucu yalnız kategori'), Math.round(anagramSuresi(n)/1000)])},
 kur:anagramRound,
 sanat:(c,bg)=>(globalThis.DIL==='en'?['W','O','R','D','S']:['K','E','L','İ','M']).map((ch,i)=>`<rect x="${52+i*32}" y="${i%2?52:40}" width="26" height="28" rx="6" fill="${i===2?c:'#ffffff22'}"/><text x="${65+i*32}" y="${i%2?72:60}" text-anchor="middle" font-size="16" font-weight="700" fill="${i===2?bg:'#f6e4de'}">${ch}</text>`).join('')},
{tanim:{id:'oddword',name:'Hangisi Farklı?',cat:'verbal',kind:'round',rounds:8,desc:__('Sözcüklerden biri gruba ait değil. Onu bul.'),instruction:__('Ekrandaki sözcüklerin çoğu aynı gruptandır (ör. meyveler). Gruba ait olmayan tek sözcüğü seç. Düzey yükseldikçe sözcük sayısı artar, gruplar birbirine yakınlaşır (meyve ve sebze gibi) ve süre kısalır.')},
 rehber:[__('Sözcüklerin çoğu aynı gruptan (ör. meyveler).'),__('Gruba ait olmayan tek sözcüğü seç.'),__('Üst düzeylerde gruplar birbirine yakınlaşır.')],
 ozet:n=>__('{0} sözcük · {1} · {2} · {3}', [n<=3?4:n<=6?5:6, zorlukAdi('oddword',n), n<=3?__('birbirinden uzak gruplar'):n<=6?__('bazen yakın gruplar'):__('yakın gruplar'), fmtSec(farkliSuresi(n))]),
 kur:oddRound,
 sanat:(c,bg)=>[__('ELMA'),__('ARMUT'),__('HAVUÇ'),__('KİRAZ')].map((w,i)=>`<rect x="${40+(i%2)*92}" y="${24+Math.floor(i/2)*40}" width="84" height="30" rx="8" fill="${i===2?c:'#ffffff1c'}"/><text x="${82+(i%2)*92}" y="${44+Math.floor(i/2)*40}" text-anchor="middle" font-size="12" font-weight="600" fill="${i===2?bg:'#f6e4de'}">${w}</text>`).join('')},
{tanim:{id:'meaning',name:'Anlam Eşi',cat:'verbal',kind:'round',rounds:10,desc:__('Eş ya da zıt anlamlısını hızla seç.'),instruction:__('Ekrandaki sözcüğün istenen anlam ilişkisini seç: EŞ ANLAMLI (aynı anlam) ya da ZIT ANLAMLI (karşıt anlam). İlk düzeylerde tek görev vardır; 5. düzeyden sonra görev her turda değişebilir ve seçeneklerde yanıltıcı sözcükler çıkar. Düzey yükseldikçe sözcükler daha seyrek kullanılanlardan gelir. Önce görevi oku.')},
 rehber:[__('Önce görevi oku: EŞ mi, ZIT mı?'),__('Ekrandaki sözcük için doğru seçeneği seç.'),__('5. düzeyden sonra görev turdan tura değişir.')],
 ozet:n=>__('{0} · {1} · {2} seçenek{3} · {4}', [n<=2?__('Yalnız zıt anlam'):n<=4?__('Yalnız eş anlam'):__('Eş ve zıt anlam karışık'), zorlukAdi('meaning',n), n<=4?3:4, n>=7?(' ' + __('· yanıltıcı seçenekler')):'', fmtSec(anlamSuresi(n))]),
 kur:meaningRound,
 sanat:c=>('<text x="86" y="66" text-anchor="middle" font-size="18" font-weight="700" fill="#f6e4de">' + __('SICAK') + '</text><path d="M118 60H146" stroke="' + c + '" stroke-width="3" marker-end="url(#a)"/><text x="186" y="66" text-anchor="middle" font-size="18" font-weight="700" fill="' + c + '">' + __('SOĞUK') + '</text>')}
);
if(typeof active==="undefined"||!active)render();
