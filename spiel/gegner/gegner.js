// ===== Gegner, Orte auf dem Weg, Talismane, Zeichen und Packs: gedruckte Bilder aus grafik/bilder =====
// Neu drucken: grafik/werkzeug/drucken.py
const GFX='grafik/bilder/',gfxBild=n=>GFX+n+'.webp';
// Jeder Gegner besteht aus Schichten: [Bewegung, Drehpunkt]. Bild dazu: <gegner>-<nummer>.webp
const ENL={
 kraehe:[['',''],['nick','50% 88%'],['flap','60% 37%']],
 wolf:[['kiefer','50% 70%'],['atm','50% 100%'],['gl','50% 47%']],
 scheuche:[['',''],['schw','50% 95%'],['nick','50% 38%'],['gl','50% 26%']],
 licht:[['dreh','50% 51%'],['flack','50% 95%'],['nick','50% 65%'],['flack2','50% 95%']],
 kroete:[['atm','50% 100%'],['blink','50% 35%'],['zunge','50% 68%']],
 spinne:[['',''],['bein1','50% 52%'],['bein2','50% 52%'],['atm','50% 0%'],['gl','50% 55%']],
 pest:[['schw','31% 56%'],['atm','50% 100%'],['nick','50% 50%'],['gl','55% 37%']],
 hirsch:[['atm','50% 100%'],['nick','50% 80%'],['gl','50% 47%']],
 ritter:[['atm','50% 100%'],['nick','50% 52%'],['gl','50% 32%'],['schw','86% 80%']],
 ratten:[['schw','50% 65%'],['atm','50% 100%'],['bein2','50% 90%'],['nick','48% 45%']],
 keiler:[['atm','50% 100%'],['nick','62% 60%']],
 schlange:[['',''],['atm','50% 100%'],['nick','66% 58%']],
 fledermaus:[['',''],['flap2','44% 50%'],['flap3','56% 50%'],['atm','50% 5%']],
 wurm:[['',''],['nick','42% 96%'],['','']],
 wurzel:[['bein1','30% 62%'],['bein2','70% 62%'],['atm','50% 100%'],['gl','50% 48%']],
 glocke:[['',''],['schw','50% 40%'],['schw','50% 8%']],
 braut:[['',''],['flack','50% 10%'],['auf','50% 60%'],['auf','50% 40%'],['auf','50% 40%']],
 meiler:[['flack','50% 27%'],['atm','50% 100%'],['flack3','50% 92%'],['atm','50% 100%']],
 boss:[['atm','50% 100%'],['gl','55% 35%'],['schw','28% 81%']]};
const EN=Object.fromEntries(Object.keys(ENL).map(k=>[k,gfxBild(k)]));
const foeUri=e=>gfxBild(e);
const layers=e=>ENL[e].map(([a,o],i)=>`<img class="l ${a}" style="transform-origin:${o||'50% 100%'}" src="${gfxBild(e+'-'+i)}" alt="" draggable="false">`).join('');
const relUri=r=>gfxBild('r-'+r);
// Zeichen: k gekreuzte Klingen, r Lagerfeuer, h Heiltrank, d Schild, m Messer
const nodeUri=t=>gfxBild({k:'ni_k',x:'ni_k',b:'ni_k',r:'ni_r',h:'ni_h',d:'ab-d',m:'ab-k'}[t]||'ort-'+t);
const placeUri=t=>gfxBild('ort-'+t);
// Spezialkarten: volle Drucke statt der kleinen Zeichen (karten.js fragt cache['sp'+id] zuerst)
for(const k in SPEC)cache['sp'+k]=gfxBild('sp-'+k);
const jokerUri=()=>gfxBild('joker');
const packUri=t=>gfxBild('pack-'+t);
// Angriff je Gegner: [bewegte Schicht, Bewegung der Schicht, Bewegung des ganzen Gegners]
const ATK={kraehe:[2,[{},{transform:'rotate(70deg)'},{transform:'rotate(-20deg)'},{}],[{},{transform:'translate(-6%,-22%) scale(1.05)'},{transform:'translate(8%,24%) scale(1.55) rotate(16deg)'},{}]],
 wolf:[0,[{},{transform:'translateY(13%)'},{transform:'none'},{}],[{},{transform:'translateY(-7%) scale(.93)'},{transform:'translateY(20%) scale(1.6)'},{}]],
 scheuche:[2,[{},{transform:'rotate(-24deg)'},{transform:'rotate(20deg)'},{}],[{},{transform:'rotate(-15deg)'},{transform:'rotate(19deg) scale(1.3)'},{}]],
 licht:[1,[{},{transform:'scale(.7,.7)'},{transform:'scale(1.35,1.5)'},{}],[{},{opacity:.2},{opacity:1,transform:'scale(1.3)'},{}]],
 kroete:[2,[{transform:'scaleY(0)'},{transform:'scaleY(0)',offset:.35},{transform:'scale(1.5,2.6)',offset:.55},{transform:'scaleY(0)'}],[{},{transform:'scale(1.1,.84)'},{transform:'translateY(-7%) scale(.98,1.12)'},{}]],
 spinne:[4,[{},{transform:'scale(1.12)'},{}],[{},{transform:'translateY(-34%)'},{transform:'translateY(24%) scale(1.45)'},{}]],
 pest:[0,[{},{transform:'rotate(48deg)'},{transform:'rotate(-34deg)'},{}],[{},{transform:'translateX(-10%)'},{transform:'translate(8%,10%) scale(1.28)'},{}]],
 hirsch:[1,[{},{transform:'rotate(-9deg) translateY(-6%)'},{transform:'translateY(15%) scale(1.15)'},{}],[{},{transform:'translateY(-9%) scale(.92)'},{transform:'translateY(16%) scale(1.5)'},{}]],
 ritter:[3,[{},{transform:'rotate(34deg)'},{transform:'rotate(-88deg) scale(1.15)'},{}],[{},{transform:'translateX(6%)'},{transform:'translate(-6%,8%) scale(1.22)'},{}]],
 ratten:[3,[{},{transform:'translateY(-14%) rotate(-10deg)'},{transform:'translateY(12%) scale(1.3) rotate(8deg)'},{}],[{},{transform:'scale(1.06,.9)'},{transform:'translateY(12%) scale(1.35)'},{}]],
 keiler:[1,[{},{transform:'rotate(14deg) translateY(6%)'},{transform:'rotate(-20deg)'},{}],[{},{transform:'translate(-16%,-3%) scale(.92)'},{transform:'translate(14%,15%) scale(1.55)'},{}]],
 schlange:[2,[{},{transform:'translate(-8%,6%) rotate(-10deg)'},{transform:'translate(2%,22%) scale(1.7)'},{}],[{},{transform:'scale(1.03,.94)'},{transform:'scale(1.12)'},{}]],
 fledermaus:[3,[{},{transform:'scale(1,.94)'},{transform:'scale(1.12)'},{}],[{},{transform:'translateY(-14%) scale(.9)'},{transform:'translateY(16%) scale(1.5) rotate(-6deg)'},{}]],
 wurm:[1,[{},{transform:'rotate(-14deg) translateY(4%)'},{transform:'rotate(10deg) translateY(16%) scale(1.45)'},{}],[{},{},{transform:'scale(1.08)'},{}]],
 wurzel:[0,[{},{transform:'rotate(-22deg)'},{transform:'rotate(34deg) scale(1.2)'},{}],[{},{transform:'rotate(-5deg)'},{transform:'translateY(10%) rotate(7deg) scale(1.35)'},{}]],
 glocke:[2,[{},{transform:'rotate(-22deg)'},{transform:'rotate(24deg) scale(1.12)'},{transform:'rotate(-9deg)'},{}],[{},{},{transform:'translateY(6%) scale(1.18)'},{}]],
 braut:[2,[{},{transform:'translateY(-4%)'},{transform:'scale(1.12)'},{}],[{},{opacity:.35,transform:'translateY(-8%) scale(.95)'},{opacity:1,transform:'translateY(14%) scale(1.5)'},{}]],
 meiler:[2,[{},{transform:'scale(.8,.6)'},{transform:'scale(1.25,1.5)'},{}],[{},{transform:'scale(1.05,.9)'},{transform:'translateY(8%) scale(1.3,1.36)'},{}]],
 boss:[2,[{},{transform:'rotate(-26deg) translateY(-6%)'},{transform:'rotate(76deg) scale(1.2)'},{}],[{},{transform:'translateY(-5%) scale(.97)'},{transform:'translateY(9%) scale(1.3)'},{}]]};
// Alles leise vorladen, eins nach dem anderen, damit im Kampf nichts nachploppt
{const l=['brett','brett-schnitt','struktur','rahmen','joker','folie-g','folie-b','folie-s','rahmen-gold','lichtband','funkeln','rahmen-selten','rahmen-episch','rahmen-vermacht','eisen',...Object.keys(ENL).flatMap(k=>[k,...ENL[k].map((_,i)=>k+'-'+i)]),'ort-s','ort-r','ort-e','pack-holz','pack-lauf','pack-eisen','pack-blut','ab-d','ab-k','ni_k','ni_h','ni_r',...['pfote','nagel','kraehe','kerze','baum','muenze','stuhl','sand','spiegel','band','wuerfel','schaedel'].map(k=>'r-'+k)],halt=[];
 const los=()=>{const n=l.shift();if(!n)return;const i=new Image;halt.push(i);i.onload=i.onerror=los;i.src=gfxBild(n)};addEventListener('load',()=>{los();los();los()});window.gfxHalt=halt}
