/* ceviri-son.js — İngilizce kipte son geçiş (en son yüklenen oyun betiği, pwa.js'ten önce).
   Oyun adları, kategori adları ve renk adları kod boyunca kimlik gibi taşınır; bu yüzden tanımlarda Türkçe kalır ve
   bütün dosyalar yüklendikten sonra burada bir kez çevrilir. Renk adı hem ekranda gösterilir hem de ekrandaki yazıyla
   karşılaştırılır (Renk Çatışması); ikisi de bu çevrilmiş adı kullandığı için eşleşme bozulmaz.
   Ayrıca content.js'teki Türkçe metin düzeltmeleri (düzenli ifadeler) İngilizce metinde eşleşmez: oraya eklenip sonra
   çıkarılan cümleler burada katalog karşılığıyla çıkarılır.
   Dil seçimi (iki dilde de): Oyun tercihleri'nde Dil satırı ve alt bilgide öbür dile geçiş bağlantısı. Dil ?lang= ile
   seçilir, i18n.js onu tarayıcıda hatırlar; ilerleme localStorage'da olduğu için dil değişince kayıp olmaz. */
(function(){
  if(globalThis.DIL!=='en')return;
  const cikar=[
    __('Akışta başarıya göre düzey otomatik artar; oyun sonuç ekranıyla kesilmez. İstediğin anda Turu bitir ile kaydedebilirsin.'),
    __('Akış modunda üç art arda doğruyla düzey yükselir; üç canla kesintisiz devam edersin. Kısa tur seçeneği de vardır.')
  ];
  for(const g of [...GAMES,...(typeof ARCHIVED_GAMES!=='undefined'?ARCHIVED_GAMES:[])]){
    g.name=__(g.name);
    if(g.desc)g.desc=__(g.desc);
    if(g.instruction){for(const c of cikar)g.instruction=g.instruction.split(' '+c).join('');}
  }
  for(const k of Object.keys(CATS))CATS[k].name=__(CATS[k].name);
  if(typeof COLORS!=='undefined')for(const c of COLORS)c.name=__(c.name);
  if(typeof render==='function')render();
})();

/* Dil seçimi: sayfa ?lang= ile yeniden açılır. Oyun sırasında değil, yalnız tercihler penceresinden ve alt bilgiden. */
function dilSec(d){if(d!=='tr'&&d!=='en')return;const u=new URL(location.href);u.searchParams.set('lang',d);u.searchParams.delete('oyun');location.href=u.toString()}
const dilAyarOncesi=showSettings;
showSettings=function(){dilAyarOncesi();const yer=$('modalContent').querySelector('.actions');if(!yer)return;const en=globalThis.DIL==='en';
  yer.insertAdjacentHTML('beforebegin','<label class="setting"><span>'+__('Dil')+'</span><select aria-label="'+__a('Dil')+'" data-onchange="dilSec(this.value)"><option value="tr"'+(en?'':' selected')+' lang="tr">Türkçe</option><option value="en"'+(en?' selected':'')+' lang="en">English</option></select></label>')};
document.addEventListener('DOMContentLoaded',()=>{const f=document.querySelector('footer');if(!f)return;const en=globalThis.DIL==='en';
  const giz=f.querySelector('a[href*="gizlilik"]');if(giz&&en)giz.href='https://ysfdurak.com/en/privacy/';
  const a=document.createElement('a');a.href='?lang='+(en?'tr':'en');a.lang=en?'tr':'en';a.hreflang=a.lang;a.textContent=en?'Türkçe':'English';a.addEventListener('click',e=>{e.preventDefault();dilSec(a.lang)});(giz||f.lastChild).before(a,' ')});
