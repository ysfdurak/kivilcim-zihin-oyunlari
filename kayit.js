/* kayit.js — bir oyunun tek kayıt nesnesi (KIV-03).
   Eskiden yeni oyun eklemek için altı ortak işlev sarmalanıyordu (nextRound, art, difficultySummary…); son yüklenen dosya
   kazandığından hangi sürümün çalıştığını bulmak zordu. Yeni oyun artık oyunKaydet({...}) ile eklenir; ortak işlevlere yalnız
   bu dosya bağlanır. Eski oyunlar dokunuldukça buraya taşınır (ilk taşınanlar: sozel-oyunlar.js).

   oyunKaydet({
     tanim:  {id, name, cat, kind:'round'|'puzzle', rounds, desc, instruction, calm?},   // kart ve oyun penceresi
     eklendi:'2026-12-24',      // kartta 30 gün "YENİ" yazar (yeniMi, content.js); eski oyunda yazılmaz
     rehber: [adım, adım, adım], // "nasıl oynanır"
     ozet:   n => metin,         // düzey özeti; süre ve sayılar kur() ile aynı işlevden gelir
     kur:    a => {…},           // turu ya da bulmacayı kurar ve ui(...) ile çizer
     sanat:  c => svg            // kart görselinin içi, c alanın vurgu rengi
   })
   Puanlama: kur() a.expected yazarsa respond() karşılaştırır; başka türlü puanlanan oyun finishRound(doğru, açıklama) ya da
   puzzleDone(nitelik, etiket) çağırır. new-games.js'ten sonra, kayıtlı oyunlardan önce yüklenir. */
const OYUN_KAYDI={};
function oyunKaydet(k){
  const id=k.tanim?.id,eksik=['tanim','rehber','ozet','kur','sanat'].filter(x=>!k[x]);
  if(!id||eksik.length) throw new Error('Oyun kaydı eksik: '+(id||'kimliksiz')+' · '+eksik.join(', '));
  if(OYUN_KAYDI[id]||GAMES.some(g=>g.id===id)) throw new Error('Oyun iki kez kaydedildi: '+id);
  OYUN_KAYDI[id]=k;
  NEW_GUIDE[id]=k.rehber;NEW_SUMMARY[id]=k.ozet;
  return Object.assign(k.tanim,{original:true,newSet:true},k.eklendi?{eklendi:k.eklendi}:{});
}
/** Kayıtları listenin başına, verilen sırayla ekler. */
function oyunlariEkle(...kayitlar){GAMES.unshift(...kayitlar.map(oyunKaydet))}

const kayitliOyun=()=>active&&OYUN_KAYDI[active.game.id];
const kayitRound=nextRound;
nextRound=function(){const a=active,k=kayitliOyun();if(!k)return kayitRound();if(a.practice&&a.round>=3){endGame();return}cancelTimers();$('gameCounter').textContent=`${a.round+1} / ${a.game.rounds}`;$('roundInfo').textContent=__('TUR {0}', [a.round+1]);a.awaiting=false;a.selected=[];a.step=0;k.kur(a)};
const kayitPuzzle=initPuzzle;
initPuzzle=function(){const k=kayitliOyun();if(!k)return kayitPuzzle();$('gameCounter').textContent=__('Kendi hızında');$('roundInfo').textContent=__('HAMLELERİNİ PLANLA');k.kur(active)};
const KAYIT_RENK={verbal:['#4a2f3a','#e2a093'],spatial:['#24395a','#9fc0ea'],math:['#4a3b46','#e4c07e']};
const kayitArt=art;
art=function(id){const k=OYUN_KAYDI[id];if(!k)return kayitArt(id);const [bg,c]=KAYIT_RENK[k.tanim.cat]||['#304e46','#b9d8a8'];return `<svg viewBox="0 0 260 120" aria-hidden="true"><defs><marker id="a" viewBox="0 0 8 8" refX="6" refY="4" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0L8 4 0 8Z" fill="${c}"/></marker></defs><rect width="260" height="120" fill="${bg}"/><circle cx="240" cy="-15" r="80" fill="#ffffff10"/>${k.sanat(c,bg)}<path d="M0 115H260" stroke="#ffffff13" stroke-width="10"/></svg>`};
