// ===== Oberfläche der neuen Karten: Stufenmarke, passende Schrift, Erbe, Sammlung =====
const stufeMarke=st=>`<b class="stm stm-${st}">${STUFE[st].n}</b>`;
const stufenLeiste=()=>`<div class="stufen">${[1,2,3,4,7,5].map(stufeMarke).join('')}</div>`;
const wachZeile=c=>c.wach?'<li class="erbe wz"><span><b>Erwacht.</b> Beim nächsten Mal zerbricht sie wirklich.</span></li>':`<li class="erbe wz"><span><b>Schläft noch</b> und kerbt doppelt so schnell. Statt zu zerbrechen, erwacht sie: ${SPEC[c.id].wach.t}.</span></li>`;
const erbZeile=r=>`<li class="erbe"><span class="tal"><img src="${relUri(r)}" alt=""></span><span><b>Zerbricht sie im Kampf, erbst du: ${REL[r].n}.</b> ${REL[r].t}, den ganzen Lauf.</span></li>`;
// Schrift auf der Karte so weit verkleinern, dass nichts abgeschnitten wird (gemessen mit der echten Schrift, sobald sie da ist)
const wirkBreite=(()=>{const x=document.createElement('canvas').getContext('2d'),alt={};let bereit=0;
 const w=(f,t)=>{x.font=f;return x.measureText(t).width};
 return d=>{if(!bereit&&document.fonts?.check('900 27px "Grenze Gotisch"'))bereit=1;const k=d.g.join('|')+d.st+bereit;if(alt[k])return alt[k];
  const L=d.g[0].length,gr=L>5?21:L>3?23:27,platz=[88,88,85,81,81,75,80,78][d.st||0];
  const oben=w(`900 ${gr}px "Grenze Gotisch",serif`,d.g[0])+(d.g[1]?w('700 15px "Grenze Gotisch",serif',' '+d.g[1])+1:0),unten=d.g[2]?w('600 10.8px Grenze,serif',d.g[2]):0;
  const f=[Math.min(1,platz/oben),Math.min(1,platz/unten)].map(n=>Math.floor(n*100)/100);return alt[k]=`${f[0]};--wu:${f[1]}`}})();

// ===== Sammlung: Karten und Talismane getrennt, nach Stufe geordnet, nach Stufe und Art filterbar =====
const SAM={reiter:'k',st:0,art:'',liste:[]};
function sammlung(){
 const da=k=>unlocked(meta,k),K=POOL.map(k=>({c:{id:k,k:0,in:[]},d:SPEC[k],zu:!da('c:'+k)})),R=Object.keys(REL).filter(r=>!REL[r].erbe).map(r=>({r,zu:!da('r:'+r)})),n=l=>`${l.filter(e=>!e.zu).length}/${l.length}`,ka=SAM.reiter=='k';
 const reiter=`<div class="reiter" role="tablist">${[['k','Karten',K],['r','Talismane',R]].map(([i,t,l])=>`<button role="tab" aria-selected="${SAM.reiter==i}" data-a="collt" data-i="${i}">${t} <small>${n(l)}</small></button>`).join('')}</div>`;
 let h=`<h2>Sammlung</h2>${reiter}`;
 const zelle=(e,i)=>e.r?`<button class="cell" data-a="collg" data-i="${i}"><span class="${e.zu?'lock':''}">${tal(e.r)}</span>${e.zu?'Gesperrt':REL[e.r].n}</button>`:e.zu&&raetselhaft(e.c.id)?`<div class="cell">${raetselKarte(e.c.id,'button',`data-a="collg" data-i="${i}"`)}${e.d.geheim?`<em class="raet">${e.d.hinweis}</em>`:''}</div>`:`<div class="cell ${e.zu?'zu':''}">${card(e.c,'button',`data-a="collg" data-i="${i}"`).replace('<img ','<img loading="lazy" ')}<span>${e.zu?'':e.d.n}</span></div>`;
 if(!ka){SAM.liste=R;return h+`<div class="grid tals">${R.map(zelle).join('')}</div>`}
 h+=`<div class="filter">${REIHE.filter(s=>K.some(e=>e.d.st==s)).map(s=>`<button class="stm stm-${s} ${SAM.st&&SAM.st!=s?'blass':''}" data-a="collst" data-i="${s}" aria-pressed="${SAM.st==s}">${STUFE[s].n}</button>`).join('')}</div><div class="filter arten">${Object.keys(ART).map(a=>`<button class="mk mk-${a} ${SAM.art&&SAM.art!=a?'blass':''}" data-a="colla" data-i="${a}" aria-pressed="${SAM.art==a}">${ART[a]}</button>`).join('')}</div>`;
 SAM.liste=[];
 for(const s of REIHE){if(SAM.st&&SAM.st!=s)continue;const alle=K.filter(e=>e.d.st==s),l=alle.filter(e=>!SAM.art||e.d.a==SAM.art&&!(e.zu&&raetselhaft(e.c.id))).sort((a,b)=>a.zu-b.zu);if(!l.length)continue;
  h+=`<h3 class="sth sth-${s}">${STUFE[s].n}<small>${n(alle)}</small></h3>${s==6?'<p class="sthp">Nicht in Packs zu finden. Nur eine Tat im Lauf weckt sie.</p>':''}<div class="grid ${s==6?'geh':''}">${l.map(e=>zelle(e,SAM.liste.push(e)-1)).join('')}</div>`}
 return SAM.liste.length?h:h+'<p>Davon gibt es noch keine Karte.</p>'}

// ===== ??? : geheime und noch nie gesehene vermachte Karten =====
const raetselhaft=id=>SPEC[id]?.st>4;
const raetselKarte=(id,tag,x='')=>`<${tag} class="card back raetsel r-${SPEC[id].st}" ${x} aria-label="Unbekannte Karte. ${SPEC[id].hinweis||'Stufe '+STUFE[SPEC[id].st].n}"><b>???</b></${tag}>`;
function raetselGross(G,l){const e=GR.l[GR.i],d=SPEC[e.c.id];
 G.innerHTML=`<div class="gin"><div class="gk">${raetselKarte(e.c.id,'div')}</div><div class="gt"><h2>???</h2><p class="gu">${stufeMarke(d.st)}</p>${d.geheim?`<p class="raetsel-gross">„${d.hinweis}“</p><p class="gu">Schaffst du das in einem Lauf, gehört sie dir.</p>`:'<p class="raetsel-gross">Steckt ganz selten in Packs.</p><p class="gu">'+(d.wach?'Sie schläft. Statt zu zerbrechen, erwacht sie.':'Zerbricht sie im Kampf, erbst du etwas für den Rest des Laufs.')+'</p>'}<div class="gb">${l.length>1?'<button class="dark pf" data-a="gprev" aria-label="Vorige Karte">‹</button>':''}<button class="red" data-a="gzu">Schließen</button>${l.length>1?'<button class="dark pf" data-a="gnext" aria-label="Nächste Karte">›</button>':''}</div></div></div>`;G.hidden=false}
// Nach jedem Bildschirmwechsel: Hat der Lauf eine Tat vollbracht, wird die Karte freigeschaltet und groß enthüllt
function geheimDran(speichern,vorher){
 if(!S||S.tut)return;if(S.gold>=100)tatVoll(S,'teufel');
 while(S.tat?.length){const id=S.tat.shift();if(meta.geheim?.includes(id)||!POOL.includes(id))continue;
  (meta.geheim??=[]).push(id);const wo=S.scr=='end'?'ende':S.scr=='fight'&&S.f.hp>0?'hand':'deck',c=mk(id);if(wo=='ende')(meta.mit??=[]).push(id);else S.deck.push(c);if(wo=='hand'){S.f.hand.push(c.u);if(!vorher)fight()}
  speichern();return geheimZeigen(id,wo)}}
// wo: 'hand' mitten im Kampf, 'deck' zwischen den Kämpfen, 'ende' nach dem Lauf (dann im nächsten Startdeck)
function geheimZeigen(id,wo){
 const G=document.querySelector('#gross'),d=SPEC[id],still=matchMedia('(prefers-reduced-motion:reduce)').matches,F=['#b8ffd9','#f0e7d6','#4fae86'];GR=null;
 G.innerHTML=`<div class="enth"><img class="enth-licht" src="grafik/bilder/kranz-geheim.webp" alt=""><p class="enth-tat">${d.tat}.</p><div class="enth-k">${raetselKarte(id,'div')}</div><div class="enth-t"><h2>Etwas ist erwacht</h2><p>„${d.hinweis}“</p></div></div>`;
 G.hidden=false;const f=q=>G.querySelector(q),da=()=>!G.hidden&&f('.enth-k'),K=f('.enth-k'),A=(e,k,o)=>still?null:e.animate(k,{fill:'both',...o});
 const uhr=[];let fertig=0;const um=(ms,fn)=>uhr.push(setTimeout(()=>da()&&fn(),ms));
 sfx('beben',2);A(K,[{transform:'translateY(70vh) rotate(12deg)'},{transform:'none'}],{duration:620,easing:'cubic-bezier(.2,1.2,.4,1)'});
 um(700,()=>{sfx('packspannung');const k=[];for(let i=0;i<=34;i++){const a=1+i*i*.013,v=i%2?1:-1;k.push({transform:`translate(${v*a*.6}px,${-a*.4}px) rotate(${v*a*.4}deg) scale(${1+i*.005})`})}A(K,k,{duration:1700})});
 [900,1350,1750,2100].forEach((ms,i)=>um(ms,()=>{const[x,y,w]=mitte(K);sfx('kerbe');burst(x,y,8+i*6,{t:'glut',c:F,v:260+i*110,g:-160,s:11,l:.9})}));
 const auf=()=>{if(fertig||!da())return;fertig=1;uhr.forEach(clearTimeout);K.getAnimations().forEach(a=>a.cancel());
  K.innerHTML=`<div class="gk">${card({id,k:0,in:[]},'div')}</div>`;f('.enth').classList.add('da');f('.enth-t').innerHTML=`${stufeMarke(6)}<h2>${d.n}</h2><p class="enth-w">${d.t}</p><p>${{ende:'Im nächsten Lauf hast du sie von Anfang an dabei.',hand:'Sie liegt schon auf deiner Hand.',deck:'Sie liegt jetzt in deinem Deck.'}[wo]} Ab sofort steckt sie manchmal in Beutepacks.</p><button class="red" data-a="gehzu">Weiter</button>`;
  sfx('packknall',1);sfx('packlegende',1);const[x,y,w]=mitte(K);ring(x,y,w*1.5,F[0],.7);setTimeout(()=>ring(x,y,w*2.2,'#f0e7d6',.7),110);burst(x,y,70,{t:'glut',c:F,v:860,g:200,s:16,l:1.4});burst(x,y,24,{v:700,s:22,c:['#f0e7d6','#150c10'],l:1.1});
  A(K,[{transform:'scale(1.5) rotate(-5deg)'},{transform:'scale(.95)',offset:.55},{transform:'none'}],{duration:380,easing:'ease-out'});A(f('.enth-licht'),[{transform:'scale(.2)',opacity:0},{transform:'scale(1.1)',opacity:1,offset:.5},{transform:'none',opacity:.6}],{duration:620});A(f('.enth-t'),[{transform:'translateY(24px)',opacity:0},{transform:'none',opacity:1}],{duration:320,delay:200})};
 um(2450,auf);f('.enth').addEventListener('click',e=>{if(!fertig&&e.target.closest('.enth')){e.stopPropagation();auf()}});if(still)auf()}

// Eine Mythische erwacht mitten im Kampf: groß, das Eis springt (erwachenZeigen aus grafik/glanz.js), dann steht die neue Wirkung da
async function erwachen(id){
 const e=document.createElement('div'),still=matchMedia('(prefers-reduced-motion:reduce)').matches,warte=ms=>new Promise(r=>setTimeout(r,ms));e.className='erw';
 e.innerHTML=`<div class="erw-k">${card({id,k:2,in:[]},'div')}</div><h2>${SPEC[id].n}</h2><p>&nbsp;</p>`;document.body.append(e);
 let K=e.querySelector('.card');const ani=(k,o)=>still?0:e.querySelector('.erw-k').animate(k,{fill:'both',...o});
 sfx('beben',1);ani([{transform:'translateY(40vh) scale(.5)',opacity:0},{transform:'none',opacity:1}],{duration:380,easing:'cubic-bezier(.2,1.2,.4,1)'});await warte(700);
 ani([0,1,-1,2,-2,3,-3,4,-4,0].map(v=>({transform:`translateX(${v*1.6}px) rotate(${v*.5}deg)`})),{duration:520});sfx('packspannung');await warte(520);
 const[x,y,w]=mitte(K);sfx('packknall',1);ring(x,y,w*1.5,'#6ff0ff',.7);burst(x,y,50,{t:'glut',c:['#6ff0ff','#eafcff','#2a6fb0'],v:760,g:260,s:15,l:1.2});
 if(!still&&typeof erwachenZeigen=='function')await Promise.race([erwachenZeigen(K),warte(1800)]);
 // Danach die wache Fassung mit ihrer neuen Wirkung
 e.querySelector('.erw-k').innerHTML=card({id,k:0,wach:1,in:[]},'div');e.querySelector('h2').textContent=SPEC[id].n+' erwacht';e.querySelector('p').textContent=SPEC[id].wach.t;sfx('packlegende',1);
 ani([{transform:'scale(1.35)'},{transform:'none'}],{duration:260,easing:'ease-out'});await warte(1500);
 if(!still)await e.animate([{opacity:1},{opacity:0}],{duration:200,fill:'both'}).finished;e.remove()}
