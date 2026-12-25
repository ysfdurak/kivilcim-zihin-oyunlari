/* content.js — oyuncuya görünen metinlerin tek kaynağı ve arayüz katmanı.
   Önceki dosyalardaki açıklama ve düzey özetleri burada son haline getirilir:
   - Her oyun için kısa "nasıl oynanır" adımları (GUIDE)
   - Gerçek oyun parametreleriyle uyumlu düzey özetleri (difficultySummary)
   - Sade oyun açılış penceresi, deneme turu, yıldızlar ve kişisel rekor
   - Kısa ana sayfa, seri göstergesi, "Sakin" filtresi, titreşim
   Yeni oyunlar new-games.js içindedir ve bu dosyadan sonra yüklenir. */

/* ---------- 1. Metinler: tek kural, kısa adımlar, düzeltilmiş açıklamalar ---------- */
const LEVEL_RULE=__('Kısa turda %85 ve üzeri başarı bir sonraki düzeyi açar; %55’in altı bir düzey geri götürür. Akışta düzey kendiliğinden yükselir: art arda iki iyi seri (en az %90 isabet) yeter.');
const STAR_RULE=__('★ %60 · ★★ %85 · ★★★ %95 başarı. Akışta geçtiğin her düzey en az ★★ sayılır.');

const GUIDE={
ordermemory:[__('Kişilerin siparişlerini, malzemeleri ve adetleriyle incele.'),__('Liste gizlenince sorulan kişinin çantasını hazırla; her dokunuş adedi 0–3 arasında değiştirir.'),__('5 canın var; kısa tur 90 saniye.')],
scenememory:[__('Kim nerede, elinde ne var, birlikte incele.'),__('Sahne gizlenince kişi–eşya–yer sorularını yanıtla.'),__('İleri düzeylerde eşyalar yer değiştirir; değişikliği aklındaki sahneye uygula.')],
safari:[__('Hedef kuşun rengine ve kanat desenine bak.'),__('Hareketli kuşlar arasından yalnız hedef türü fotoğrafla.'),__('4. düzeyden sonra hedef kartı gizlenir; 5 canın var.')],
vitrine:[__('Vitrinden bu koleksiyonda daha önce seçmediğin bir nesne seç.'),__('Her seçimden sonra vitrin karışır; seçtiklerini aklında tut.'),__('Aynı nesneyi ikinci kez seçmek bir can götürür; 3 canın var.')],
ceramics:[__('Bir sipariş al, doğru şekil ve sır rengini seçip pişir.'),__('Ürün pişince teslim et; sipariş süresi dolmadan yetiştir.'),__('4. düzeyden sonra tarif gizlenir; 5 canın var.')],
lightlab:[__('Aynaların yerini ve yönünü incele.'),__('Aynalar gizlenince ışığın yolunu zihninde izle, çıkış kapısını seç.'),__('{0} ve {1} aynaları ışığı 90° çevirir; 5 canın var.', ['/', '\\'])],
search:[__('Üstteki örnek işareti incele.'),__('Alanda örneğin tıpatıp aynısını bul ve dokun.'),__('Yanlış seçenekler bazı özellikleri paylaşır; hepsini birlikte kontrol et.')],
route:[__('Bütün numaralı duraklara teslimat yapıp depoya dön.'),__('Yoldaki sayılar dakikadır; ok tek yön, × kapalı yol demektir.'),__('Amaç toplam süreyi en aza indirmek; sonunda en kısa rotayla karşılaştırılırsın.')],
racer:[__('Sol/sağ düğmeleriyle şerit değiştir.'),__('Engellerden kaç, altın halkaları topla.'),__('Fren enerji harcar ve kısa süre yavaşlatır.')],
ringdodge:[__('Sol veya sağı basılı tutarak gemiyi döndür.'),__('Küçülen çemberin açıklığına hizalan.'),__('Üst düzeylerde açıklık daralır ve döner.')],
junction:[__('Kuyruk başındaki işarete göre (↑ düz, ↶ sola) doğru faza yeşil ver.'),__('Kuyrukların taşmasına izin verme.'),__('İleri düzeylerde acil araçlar ve yayalar gelir; 5 canın var.')],
stacktiming:[__('Hareket eden bloğu alttakinin üstüne hizala, Yerleştir’e bas.'),__('Taşan kısım kesilir; tam isabet genişlik kazandırır.'),__('3 canın var; hedef kata ulaş.')],
associations:[__('Sembol–nesne çiftlerini incele.'),__('Çiftler gizlenince sorulan nesnenin sembolünü seç.'),__('Düzey yükseldikçe çift sayısı artar.')],
radar:[__('Her radarın üstünde aradığı renk ve şekil yazar.'),__('İşaret kurala uyuyorsa ONAY’a bas, uymuyorsa geçmesini bekle.'),__('4. düzeyden itibaren iki radar aynı anda çalışır.')],
targetmath:[__('İki sayı ve bir işlem seçerek onları birleştir.'),__('Bütün başlangıç sayılarını tam bir kez kullanıp hedefe ulaş.'),__('Bölme yalnız kalansız yapılır; geri alabilirsin.')],
chainmath:[__('Başlangıç sayısını aklında tut.'),__('Gelen her işlemi bir önceki sonuca uygula.'),__('Sonda ulaştığın sayıyı yaz.')],
parking:[__('Bir aracı seç, yön düğmesiyle kaydır.'),__('Kırmızı aracı sağdaki çıkışa ulaştır.'),__('Araçlar yalnız kendi doğrultusunda gider; geri alabilirsin.')],
power:[__('Bir parçaya dokunarak saat yönünde çevir.'),__('Sol üstteki kaynaktan bütün parçaları birbirine bağla.'),__('Dışarı açılan uç kalmamalı; enerji alan parça yeşile döner.')],
trains:[__('Makaslara dokunarak rayın yönünü değiştir.'),__('Her treni harfi ve rengi aynı istasyona ulaştır.'),__('Tren makası geçtikten sonra yapılan değişiklik onu etkilemez.')],
fallmath:[__('Düşen işlemin sonucunu tuş takımından yaz ve onayla.'),__('İşlem alt çizgiye ulaşırsa bir can gider.'),__('Aynı sonuca uyan birden çok işlem varsa en alttaki çözülür.')],
orbit:[__('Vurgulanan hedefleri aklında tut.'),__('Hepsi aynı renge dönünce hareket eden hedefleri gözünle takip et.'),__('Durduklarında başlangıçtaki hedeflere dokun.')],
pathmemory:[__('Haritada sırayla yanan durakları izle.'),__('Gösterim bitince aynı güzergâhı aynı sırayla çiz.'),__('Düzey yükseldikçe harita büyür, yol uzar, gösterim hızlanır.')],
crew:[__('Ekipte kimin hangi istasyonda olduğunu aklında tut.'),__('Moladaki yer değişikliklerini sırayla takip et.'),__('Sonunda her istasyona doğru kişiyi yerleştir.')],
flow:[__('Her turda en fazla iki hat seç; seçilen her hattan bir paket çıkar.'),__('Gelecek dalgaları izleyerek hatların 3 paketlik kapasitesini aşma.'),__('Taşan paketler kaybolur; amaç en çok teslimat.')],
market:[__('Tezgahtaki eşyaların değerlerini incele.'),__('Pazarda değerler gizlenir; fiyat ve çanta yerine göre al ya da geç.'),__('Değerlere yeniden bakmak 1 jeton harcar.')],
grid:[__('Yanan kareleri aklında tut.'),__('Işıklar sönünce aynı karelere dokun.'),__('Yanlış kareye dokunursan tur biter.')],
sequence:[__('Renklerin yanma sırasını izle.'),__('Gösteri bitince aynı sırayla dokun.'),__('Turlar ilerledikçe dizi uzar.')],
nback:[__('Şekiller tek tek gelir; ilk birkaçı hazırlıktır.'),__('Her yeni şekli N adım önceki şekille karşılaştır (N ekranda yazar).'),__('Aynı ya da Farklı’ya dokun.')],
change:[__('Şekillerin yerlerini incele.'),__('Ekran kapanıp açılınca değişen konumları bul.'),__('Düzey yükseldikçe alan büyür, değişiklik sayısı artar.')],
stroop:[__('Kelimenin anlamına değil, yazının rengine bak.'),__('Mürekkebin rengini seç.'),__('Örnek: yeşil yazılmış KIRMIZI → YEŞİL.')],
switch:[__('Önce üstteki kuralı oku.'),__('Sayıyı o kurala göre sınıflandır.'),__('Kural her turda değişebilir.')],
operator:[__('Eşitliği doğru yapan işlem işaretini seç.'),__('4. düzeyden itibaren işlem önceliği önemlidir (× ve ÷ önce yapılır).'),__('Birden çok işaret doğruysa hepsi kabul edilir.')],
pattern:[__('Sayı dizisinin kuralını bul.'),__('Sıradaki sayıyı seç.'),__('Kural artış, çarpma ya da iç içe iki dizi olabilir.')],
hanoi:[__('Bütün diskleri soldaki kuleden sağdakine taşı.'),__('Önce kaynak kuleye, sonra hedef kuleye dokun.'),__('Büyük disk küçüğün üstüne konamaz.')],
slide:[__('Boşluğun yanındaki taşa dokunarak kaydır.'),__('Sayıları sıraya diz; boşluk sağ altta kalsın.'),__('Düzeye göre alan 3×3, 4×4 ya da 5×5’tir.')]
};

// Açıklaması gerçek oyunla çelişen oyunlar.
const TEXT_FIX={
grid:{instruction:__('Yanan kareleri hatırla; ışıklar söndüğünde aynı karelere dokun. Düzey yükseldikçe alan büyür (3×3’ten başlar; büyük ekranda 8×8’e, telefonda 6×6’ya kadar) ve hedef sayısı artar. Hedef çoğaldıkça inceleme süresi de biraz uzar. Yanlış kareye dokunursan tur biter.')},
associations:{instruction:__('Gösterilen sembol–nesne çiftlerini incele. Çiftler gizlendiğinde sorulan nesnenin sembolünü seç. Düzey yükseldikçe çift sayısı artar; çift çoğaldıkça inceleme süresi de uzar. İlişkiler her turda yeniden kurulur.')},
nback:{desc:__('Şimdiki şekil, birkaç adım önceki şekille aynı mı?'),instruction:__('Şekiller tek tek gösterilir. Her yeni şekli ekranda yazan sayı kadar önceki şekille karşılaştır. 1. düzeyde 1 adım, 2–5. düzeylerde 2 adım, 6–8. düzeylerde 3 adım, 9–10. düzeylerde 4 adım geriye bakarsın. İlk şekiller hazırlıktır.')},
pathmemory:{instruction:__('Haritada sırayla yanan durakları izle. Gösterim bitince aynı güzergâhı aynı sırayla çiz. Düzey yükseldikçe harita büyür, güzergâh uzar ve duraklar daha hızlı yanar.')}
};
for(const [id,fix] of Object.entries(TEXT_FIX)){const g=getGame(id);if(g)Object.assign(g,fix)}
// Can dilini birleştir: her yerde "can" kullanılır.
for(const g of [...GAMES,...ARCHIVED_GAMES])g.instruction=g.instruction
  .replace(/beş hatada oyun biter/gi,'5 canın bitince oyun biter')
  .replace(/Beş hata veya/g,'5 canın bitmesi veya')
  .replace(/beş hata yapana kadar/g,'5 canın bitene kadar')
  .replace(/Beş taşma\/öncelik hatasında Akış sona erer/g,'Her taşma ya da öncelik hatası bir can götürür; 5 canın bitince oyun biter')
  .replace(/ Akışta başarıya göre düzey otomatik artar; oyun sonuç ekranıyla kesilmez\. İstediğin anda Turu bitir ile kaydedebilirsin\./g,'')
  .replace(/ Akış modunda iki başarılı seri ve 30–45 saniye aktif oyunla düzey yükselir; üç canla kesintisiz devam edersin\. Kısa tur seçeneği de vardır\./g,'')
  .replace(/ Akışta iki başarılı seriyle pekişerek ilerlersin;/g,'');

// Düzey özetleri: gerçek parametrelerden üretilir, Akış ayrıntısı tek kurala taşınır.
const contentSummary=difficultySummary;
const fmtSec=ms=>__('{0} sn', [(Math.round(ms/100)/10).toLocaleString('tr-TR')]);
const SUMMARY={
grid:n=>{const m=memoryProfile(n);return __('{0}×{1} alan · {2} hedef · {3} inceleme', [m.size, m.size, m.targets, fmtSec(m.hold)])},
associations:n=>{const p=Math.min(8,2+Math.floor(n*.65));return __('{0} sembol–nesne çifti · {1} inceleme', [p, fmtSec(2500+p*700)])},
stroop:n=>{const pool=Math.min(6,3+n),clash=Math.round((1-Math.max(.12,.65-n*.1))*100);return __('{0} renk · kelimelerin %{1}’i rengiyle çelişir · yanıt süresi {2}', [pool, clash, fmtSec(Math.max(1500,4800-n*300))])},
operator:n=>n<4?__('Tek işlem (a ? b) · sayılar en çok {0} · {1}', [14+n*3, fmtSec(18000-n*650)]):__('İki adım ve işlem önceliği (a ? b × c) · sayılar en çok {0} · {1}', [14+n*3, fmtSec(18000-n*650)]),
switch:n=>n<4?__('3 kural (tek/çift, 50 eşiği, 3’e bölünme) · iki basamaklı sayılar · {0}', [fmtSec(6500-n*300)]):n<5?__('5 kural (rakam toplamı ve son basamak eklenir) · iki basamaklı sayılar · {0}', [fmtSec(6500-n*300)]):__('5 kural · üç basamaklı sayılar · {0}', [fmtSec(6500-n*300)]),
ceramics:n=>__('{0} fırın · {1} şekil × {2} sır rengi · sipariş süresi {3} sn · tarif {4}', [n>=4?3:2, n<3?2:3, n<2?2:3, Math.round(Math.max(26,46-n*1.6)), n>=4?'gizli':__('görünür')]),
orbit:n=>{const small=typeof smallScreen==='function'&&smallScreen(),count=small?Math.min(12,6+n):6+n,targets=small?Math.min(5,2+Math.floor(n/2)):Math.min(7,2+Math.floor(n/2));return __('{0} nesne · {1} hedef · hız %{2} · {3} sn takip', [count, targets, Math.round((24+n*5)/29*100), (6+n*.7).toLocaleString('tr-TR',{maximumFractionDigits:1})])},
crew:n=>{const p=Math.min(6,n+2);return __('{0} kişi · turda {1}+ yer değişikliği (turlar ilerledikçe artar)', [p, 1+Math.ceil(n/2)])},
flow:n=>__('{0} gelen dalga · 3 hat · hat kapasitesi 3 paket', [6+n*2]),
market:n=>__('{0} eşya · {1} jeton · 6 birimlik çanta', [4+n, 16+n*2]),
nback:n=>__('{0} adım geriye bakış · yanıt süresi {1}', [n===1?1:n<6?2:n<9?3:4, fmtSec(7000-n*300)])
};
difficultySummary=function(id,n){if(typeof NEW_SUMMARY!=='undefined'&&NEW_SUMMARY[id])return NEW_SUMMARY[id](n);const s=SUMMARY[id]?SUMMARY[id](n):contentSummary(id,n);return String(s).replace(/(\d)\.(\d)(?= sn)/g,'$1,$2').replace(/ · Akışta iki başarılı seri.*$/,'').replace(/ · iki seriyle pekiştirme/,'')};

/* ---------- 2. Yıldızlar ve kişisel rekor ---------- */
function recordStars(h,n){if(!h||h.edition!==2)return 0;if(h.mode==='flow'){const trace=h.levelTrace||[h.level];if(!trace.includes(n))return 0;if(n<(h.highestLevel||h.level))return h.quality>=.9?3:2;return h.quality>=.6?1:0}if(h.level!==n)return 0;const q=h.quality||0;return q>=.95?3:q>=.85?2:q>=.6?1:0}
function starsFor(id,n,hist){hist=hist||user.history.filter(h=>h.id===id);let best=0;for(const h of hist)best=Math.max(best,recordStars(h,n));return best}
function starText(s){return '★'.repeat(s)+'☆'.repeat(3-s)}
function gameStars(id){const hist=user.history.filter(h=>h.id===id);let total=0,top=0;for(let n=1;n<=10;n++){const s=starsFor(id,n,hist);total+=s;if(s)top=n}return{total,top,played:hist.length}}
levelPathHTML=function(id,selected){const hist=user.history.filter(h=>h.id===id);return '<div class="levelPath starPath">'+Array.from({length:10},(_,i)=>i+1).map(n=>{const s=starsFor(id,n,hist);return ('<button class="' + (s>=2?'passed':'') + ' ' + (selected===n?'current':'') + '" data-onclick="chooseLevel(' + n + ')" aria-label="' + __a('Düzey {0}, {1} yıldız', [n, s]) + '"><b>' + n + '</b><small>' + starText(s) + '</small></button>')}).join('')+'</div>'};

/* ---------- 3. Sade açılış penceresi ve deneme turu ---------- */
function howToHTML(g){const steps=GUIDE[g.id]||(typeof NEW_GUIDE!=='undefined'&&NEW_GUIDE[g.id]);if(!steps)return `<p>${g.instruction}</p>`;return ('<ol class="howTo">' + steps.map(s=>`<li>${s}</li>`).join('') + '</ol><details class="fullRules"><summary>' + __('Bütün kurallar') + '</summary><p>' + g.instruction + '</p></details>')}
const contentOpen=openGame;
openGame=function(id,fromSession=false){contentOpen(id,fromSession);const box=$('modalContent'),g=getGame(id);if(!box||!g)return;const h2=box.querySelector('h2'),p=h2&&h2.nextElementSibling;if(p&&p.tagName==='P')p.outerHTML=howToHTML(g);box.querySelector('label.setting')?.remove();const legend=box.querySelector('.levelPathLegend');if(legend)legend.innerHTML=('<b>' + __('Düzey nasıl atlanır?') + '</b> ' + LEVEL_RULE + '<br>' + STAR_RULE);const pick=box.querySelector('#levelPath');if(pick)pick.insertAdjacentHTML('beforebegin',('<div class="levelPickTitle">' + __('Başlangıç düzeyi') + '</div>'));const actions=box.querySelector('.actions');if(actions&&!g.fixed)actions.insertAdjacentHTML('beforeend',('<button class="secondary practiceButton" data-onclick="beginPractice(\'' + id + '\',' + fromSession + ')">' + __('Deneme turu · kaydedilmez') + '</button>'))};
let practicePending=false;
function beginPractice(id,fromSession=false){const mode=user.playMode,level=setupLevel;user.playMode='short';setupLevel=1;practicePending=true;try{beginGame(id,fromSession)}finally{user.playMode=mode;setupLevel=level;practicePending=false}}
const contentBegin=beginGame;
beginGame=function(id,fromSession=false){contentBegin(id,fromSession);const a=active;if(!a)return;if(practicePending){a.practice=true;a.practiceActive=0;$('playView').querySelector('.arena')?.insertAdjacentHTML('afterbegin',('<div class="practiceBadge">' + __('DENEME TURU · 1. düzey · sonuç kaydedilmez') + '</div>'));if(a.game.kind!=='round'){const timer=setInterval(()=>{if(active!==a||a.recorded){clearInterval(timer);return}if(a.paused)return;a.practiceActive+=.5;if(a.practiceActive>=35){clearInterval(timer);endGame()}},500)}}startHapticWatch(a)};
const contentNextRound=nextRound;
nextRound=function(){const a=active;if(a?.practice&&a.round>=3){endGame();return}return contentNextRound()};
function practiceToReal(fromSession){const id=active?.game.id;exitGame(false);if(id)openGame(id,fromSession)}

/* ---------- 4. Sonuç ekranı: yıldız, rekor ve sade düzey mesajı ---------- */
const contentEnd=endGame;
endGame=function(){const a=active;if(!a||a.recorded)return contentEnd();if(a.practice){cancelTimers();if(typeof stopArcadeLoop==='function')stopArcadeLoop();a.recorded=true;a.completed=true;const arena=$('playView').querySelector('.arena');$('gameProgress').style.width='100%';$('gameCounter').textContent=__('Deneme bitti');arena.innerHTML=('<div class="resultPanel"><span class="roundInfo">' + __('DENEME TURU BİTTİ') + '</span><h1>' + __('Kuralları kaptın mı?') + '</h1><p class="sub">' + __('Deneme sonucu kaydedilmedi. Hazırsan asıl oyuna geç; düzeyini kendin seçebilirsin.') + '</p><div class="answerRow"><button class="primary" data-onclick="practiceToReal(' + (!!session) + ')">' + __('Asıl oyuna başla →') + '</button><button class="secondary" data-onclick="exitGame()">' + __('Oyun alanına dön') + '</button></div></div>');return}
const id=a.game.id,lvl=a.flow?(a.highestLevel||a.level):a.level,before=starsFor(id,lvl),beforeTop=gameStars(id).top,levelBefore=a.level;contentEnd();if(!active?.recorded)return;const after=starsFor(id,lvl),afterTop=gameStars(id).top,panel=$('playView').querySelector('.resultPanel');if(!panel)return;const improved=after>before||(a.flow&&afterTop>beforeTop),badge=!improved?'':before===0&&!(a.flow&&beforeTop)?__('Bu düzeyde ilk yıldızların!'):__('Yeni kişisel rekor!');panel.querySelector('.scoreLabel')?.insertAdjacentHTML('afterend',('<div class="starRow" aria-label="' + __a('{0} yıldız', [after]) + '">' + starText(after) + '<small>' + __('Düzey {0}', [lvl]) + '</small></div>' + (badge&&after?`<div class="recordBadge">${badge}</div>`:'')));const next=user.levels[id];panel.querySelectorAll('.playHint').forEach(p=>{p.innerHTML=p.innerHTML.replace(/Önerilen sonraki düzey: (\d+) \/ 10\./,()=>a.flow?__('Bir dahaki sefere {0}. düzeyden başlarsın.', [next]):next>levelBefore?__('{0}. düzey açıldı. Bir dahaki tur oradan başlar.', [next]):next<levelBefore?__('Bir düzey geri: {0}. Orada pekiştirip yeniden dene.', [next]):__('{0}. düzeyde bir tur daha dene; %85’e ulaşınca bir sonraki açılır.', [next]))})};

/* ---------- 5. Oyun içi sade dil ---------- */
const contentHUD=flowHUD;
flowHUD=function(){contentHUD();const a=active;if(!a?.flow||a.pendingLevel)return;const status=$('flowRibbon')?.querySelector('.flowStatus');if(!status)return;let text;try{const s=masteryState(a),m=flowMetrics(a),base=a.masteryBase||m,threshold=flowThreshold(a.game.id),progress=Math.min(threshold,m.good-base.good+m.bad-base.bad),blocks=s.blocks||0;text=a.level===10?__('En üst düzey · rekorunu koru'):blocks>=2?(s.seconds<s.required?__('Harika gidiyorsun · düzey birazdan açılır'):__('Bir doğru daha → Düzey {0}', [a.level+1])):__('Sonraki düzey: {0}{1} · bu seri {2}/{3}', ['●'.repeat(blocks), '○'.repeat(2-blocks), progress, threshold])}catch(e){return}const node=status.firstChild;if(node&&node.nodeType===3){if(node.textContent!==text)node.textContent=text}else status.insertAdjacentText('afterbegin',text);status.title=__('İki iyi seri (en az %90 isabet) bir düzey açar.');const tempo=$('flowRibbon').querySelector('.flowTempo');if(tempo&&a.game.kind!=='round'){const sec=Math.floor(playSeconds(a)),t=(a.tempo||1)<.95?__('Tempo yavaşladı'):`⏱ ${Math.floor(sec/60)}:${String(sec%60).padStart(2,'0')}`;if(tempo.textContent!==t)tempo.textContent=t}};

/* ---------- 6. Titreşim geri bildirimi ---------- */
function buzz(pattern){if(user.haptics===false||!navigator.vibrate)return;try{navigator.vibrate(pattern)}catch(e){}}
const contentFinishRound=finishRound;
finishRound=function(ok,explain=''){const a=active;if(a&&a.awaiting&&!a.paused&&!a.recorded)buzz(ok?12:[35,40,35]);return contentFinishRound(ok,explain)};
function startHapticWatch(a){if(a.game.kind==='round')return;let last=null;const timer=setInterval(()=>{if(active!==a||a.recorded){clearInterval(timer);return}let m;try{m=flowMetrics(a)}catch(e){return}const bad=(m&&m.bad)||0,lives=a.lives;if(last){if(bad>last.bad||(lives!=null&&last.lives!=null&&lives<last.lives))buzz([35,40,35])}last={bad,lives}},200)}
const contentSettings=showSettings;
showSettings=function(){contentSettings();const first=$('modalContent').querySelector('p');first?.insertAdjacentHTML('beforebegin',('<label class="setting"><span>' + __('Titreşim') + '<br><small style="font-size:12.5px;color:#5f6e55">' + __('Doğru ve yanlışlarda kısa titreşim (destekleyen telefonlarda).') + '</small></span><input type="checkbox" ' + (user.haptics!==false?'checked':'') + ' data-onchange="setPref(\'haptics\',this.checked)"></label>'))};

/* ---------- 7. Kart, filtre ve ana sayfa ---------- */
const contentCard=card;
card=function(g){const html=contentCard(g),st=gameStars(g.id);if(!st.played)return html;return html.replace(/<div class="cardBottom"><span>[^<]*<\/span>/,`<div class="cardBottom"><span class="cardStars">★ ${st.total}/30${st.top?(' ' + __('· en iyi D{0}', [st.top])):''}</span>`)};
function isCalm(g){return g.kind==='puzzle'||!!g.calm}
filterHTML=function(){return ('<div class="filters">' + Object.entries(CATS).map(([k,v])=>`<button class="chip ${filter===k?'active':''}" data-onclick="setFilter('${k}')">${k!=='all'?`<i style="--dot:${v.color}"></i>`:''}${v.name}</button>`).join('') + '<button class="chip ' + (filter==='calm'?'active':'') + '" data-onclick="setFilter(\'calm\')" title="' + __a('Süre baskısı olmayan oyunlar') + '">' + __('☾ Sakin') + '</button><button class="chip ' + (filter==='atelier'?'active':'') + '" data-onclick="setFilter(\'atelier\')">' + __('✧ Atölye') + '</button><input class="search" aria-label="' + __a('Oyun ara') + '" placeholder="' + __a('Oyun ara…') + '" value="' + esc(query) + '" data-oninput="searchGames(this.value)"></div>')};
filtered=function(){return GAMES.filter(g=>(page!=='favorites'||user.favorites.includes(g.id))&&(filter==='all'||g.cat===filter||(filter==='atelier'&&g.original)||(filter==='calm'&&isCalm(g)))&&(!query||(g.name+' '+g.desc).toLocaleLowerCase(YEREL).includes(query.toLocaleLowerCase(YEREL))))};
function dayKey(offset){const d=new Date();d.setDate(d.getDate()+offset);return d.toLocaleDateString('en-CA',{timeZone:'Europe/Istanbul'})}
function playStreak(){const days=new Set(user.history.map(h=>h.date));let i=days.has(dayKey(0))?0:-1,n=0;while(days.has(dayKey(i))){n++;i--}return n}
week=function(){const base=new Date(),day=base.getDay(),monday=new Date(base);monday.setDate(base.getDate()-(day+6)%7);const t=today();let html='';for(let i=0;i<7;i++){const d=new Date(monday);d.setDate(monday.getDate()+i);const date=d.toLocaleDateString('en-CA',{timeZone:'Europe/Istanbul'}),played=user.history.some(h=>h.date===date);html+=`<div class="day ${date===t?'today':''} ${played?'played':''} ${date>t?'future':''}" aria-label="${d.toLocaleDateString('tr-TR',{weekday:'long'})}${played?__(', oynandı'):''}"><span>${(globalThis.DIL==='en'?['M','T','W','T','F','S','S']:['P','S','Ç','P','C','C','P'])[i]}</span><b>${played?'✓':d.getDate()}</b></div>`}return html};
/* Karışım yalnız oyunu olan alanlardan seçer: alanı kaydeden dosya, alanın oyunları yüklenmeden ana sayfayı çizebilir
   (25 Aralık 2026: Sözel alanı new-games.js'te, oyunları sozel-oyunlar.js'te; o gün boş havuzdan seçip hata verdi).
   Bütün dosyalar yüklendikten sonra her alanın oyunu olduğundan günün karışımı değişmez. tests/konsol_test.py */
dailyIds=function(){const n=[...today()].reduce((s,c)=>s+c.charCodeAt(0),0),areas=Object.keys(CATS).filter(k=>k!=='all'&&GAMES.some(g=>g.cat===k));return [0,1,2].map(i=>{const pool=GAMES.filter(g=>g.cat===areas[(n+i*2)%areas.length]);return pool[(n*13+i*7)%pool.length].id})};
function homeSuggestions(exclude){const seed=[...today()].reduce((s,c)=>s+c.charCodeAt(0),0),recent=user.history.filter(h=>h.date>=dayKey(-7)),count={};for(const k of Object.keys(CATS))if(k!=='all')count[k]=recent.filter(h=>getGame(h.id)?.cat===k).length;const cats=Object.keys(count).sort((a,b)=>count[a]-count[b]||((seed+a.length)%3)-((seed+b.length)%3));const out=[];for(const c of cats){const pool=GAMES.filter(g=>g.cat===c&&!exclude.includes(g.id)&&!out.includes(g));if(!pool.length)continue;const fresh=pool.filter(g=>!user.history.some(h=>h.id===g.id));const pick=(fresh.length?fresh:pool)[seed%(fresh.length||pool.length)];out.push(pick);if(out.length===4)break}return out}
/** Karışım kartının gerekçe satırı (KIV-05): bugün çalışılan beceriler ya da karışımdaki, en uzun süredir çalışılmayan beceri.
    Karışım günlük takvimden gelir; satır "bu yüzden seçildi" demez, yalnız geçmişteki gerçeği söyler. */
function karisimNedeni(ids){const ad=k=>CATS[k].name,kat=[...new Set(ids.map(id=>getGame(id).cat))],son={};for(const h of user.history){const k=getGame(h.id)?.cat;if(k&&CATS[k]&&(!son[k]||h.date>son[k]))son[k]=h.date}
const bugun=Object.keys(CATS).filter(k=>son[k]===today());if(bugun.length)return __('Bugün çalıştıkların: {0}.', [bugun.map(ad).join(', ')]);
if(!user.history.length)return __('Üç ayrı beceri: {0}.', [kat.map(ad).join(', ')]);
const gun=k=>son[k]?Math.round((Date.parse(today())-Date.parse(son[k]))/864e5):Infinity,k=kat.reduce((a,b)=>gun(b)>gun(a)?b:a),n=gun(k);
return n===Infinity?__('{0}: henüz denemedin.', [ad(k)]):n===1?__('{0}: en son dün çalıştın.', [ad(k)]):__('{0}: {1} gündür çalışmadın.', [ad(k), n])}
renderHome=function(){const complete=new Set(user.history.filter(h=>h.date===today()&&h.sessionDate===today()).map(h=>h.id)).size,ids=dailyIds(),streak=playStreak();const recentIds=[...new Set(user.history.slice().reverse().map(h=>h.id))].filter(id=>GAMES.some(g=>g.id===id)).slice(0,3),recent=recentIds.map(id=>GAMES.find(g=>g.id===id)),suggest=homeSuggestions([...ids,...recentIds]);$('main').innerHTML=('<section class="homeHero"><div><span class="eyebrow">' + __('BUGÜN KENDİNE BİR OYUN MOLASI VER') + '</span><h1 class="heroTitle">' + __('Küçük bir mola.') + '<br>' + __('Yeni bir {0}kıvılcım.{1}', ['<em>', '</em>']) + '</h1><p class="heroDesc">' + __('Hatırla, odaklan, farklı düşün.') + '<br>' + __('Her gün başka oyunlarla kendi ritmini bul.') + '</p><div class="streakLine">' + (streak?('Serin: ' + __('{0}{1} gün{2} art arda.{3}', ['<b>', streak, '</b>', user.history.some(h=>h.date===today())?'':(' ' + __('Bugün de oynarsan seri sürer.'))])):__('Bugün bir oyun oyna, serini başlat.')) + '</div><div class="weekly">' + week() + '</div></div><div class="dailyCard"><span class="eyebrow">' + __('GÜNÜN KARIŞIMI') + '</span><h2>' + __('Üç oyun. Taze bir başlangıç.') + '</h2><p>' + ids.map(id=>GAMES.find(g=>g.id===id).name).join(' · ') + '<br>' + (complete>=3?__('Bugünkü seansın tamamlandı. Yeniden oynayabilirsin.'):__('Yaklaşık 4–6 dakika · kendi hızında')) + '</p><p class="mixReason">' + karisimNedeni(ids) + '</p><button class="primary" data-onclick="startDaily()">' + (complete>=3?__('Yeniden oyna'):__('Günlük seansa başla')) + ' <span style="margin-left:15px">→</span></button><div class="dailyArt">' + art('sequence') + '</div></div></section>' + (recent.length?('<div class="sectionHeader"><h2>' + __('Kaldığın yerden') + '</h2><span>' + __('son oynadıkların') + '</span></div><div class="cardGrid">' + recent.map(card).join('') + '</div>'):'') + '<div class="sectionHeader"><h2>' + (recent.length?__('Bugün için öneriler'):__('Buradan başlayabilirsin')) + '</h2><span>' + __('az oynadığın alanlardan') + '</span></div><div class="cardGrid">' + suggest.map(card).join('') + '</div><div class="homeMore"><button class="primary" data-onclick="navigate(\'games\')">' + __('Bütün oyunlara göz at · {0} oyun →', [GAMES.length]) + '</button><p>' + __('Her oyunda deneme turu ve düzey yıldızları var; “☾ Sakin” filtresi süre baskısı olmayan oyunları gösterir.') + '</p></div>')};
