// ===== Packs aufreißen und aufdecken (Präfix pack) =====
// packOeffnen({ty, it, wahl, dann, noch, opfer})
//   ty     holz | eisen | blut | lauf
//   it     [{key:'c:rabe' | 'r:spiegel', neu, sp}]   sp = doppelte Karte, gibt so viele Späne
//   wahl   1 = nur eine behalten, dann(nummer). Sonst dann() beim Verlassen
//   noch   optional () => ({t:'Noch eins: 40 Späne', tu(){...}}) oder nichts
//   opfer  optional Karte: sie zerspringt zuerst, aus ihr kommt das Pack
// Ablauf: landen, in fünf Rucken aufreißen, Luft anhalten, Knall, Stapel kracht auf den Tisch, dann Karte für Karte groß.
// Die beste Karte kommt immer zuletzt. Ein Tipp geht weiter, ein Tipp während einer Bewegung spult vor.
// Nichts hier benutzt Filter oder animiert etwas anderes als transform und opacity, damit das iPad mitkommt.
var packOeffnen;
{
const B='packs/bilder/',FARBE=[0,[BONE,'#e9c58e'],['#dff1ff','#8fc4ee',BONE],['#ead4ff','#a765e6',BONE],['#ffe39a','#f0bd4d',HOT],['#ffb9a4','#ff3d2e','#8c0d16'],['#ffe39a','#f0bd4d',HOT],['#e4fcff','#6ff0ff','#1f7fd0']],NAMEN=['','Gewöhnlich','Selten','Episch','Legendär','Vermacht','Geheim','Mythisch'],RAHMEN={holz:.136,eisen:.157,blut:.158,lauf:.157};
const VOLK={holz:{c:['#a8202c','#d8c8b0',INK],t:'span',s:22},eisen:{c:['#a8b4c0','#ecb03e','#ffd678'],t:'span',s:13},blut:{c:[RED,'#ff8a5c','#ffd678'],t:'glut',s:15},lauf:{c:['#4a7042','#e2c896',BONE],t:'span',s:16}};
const talisman=o=>o.key[0]=='r',rar=o=>{if(typeof stufe=='function')return stufe(o.key)||1;const d=talisman(o)?0:SPEC[baseId(o.key.slice(2))];return talisman(o)?2:d?.st||(d?.l?4:o.key.includes('|')?2:1)},name=o=>o.c?nm(def(o.c)):REL[o.key.slice(2)].n;
const gesicht=(o,tag,x)=>talisman(o)?`<${tag} class="card talk" ${x} aria-label="${name(o)}"><img src="${relUri(o.key.slice(2))}" alt=""><span class="wk" style="font:600 calc(var(--cw)*.108)/1.1 Grenze,serif;min-height:38%">${REL[o.key.slice(2)].t}</span></${tag}>`:card(o.c,tag,x);
const bilder={};const lade=n=>bilder[n]||(bilder[n]=(()=>{const i=new Image;i.src=B+n+'.webp';lade.b=[...lade.b||[],i];return i.decode().catch(()=>0)})());
const bild=(n,k='',x='')=>`<img class="${k}" src="${B}${n}.webp" alt="" ${x}>`,brumm=ms=>{try{navigator.vibrate?.(ms)}catch{}};
// Mythisch hat die Nummer 7, steht im Rang aber zwischen Legendär und Vermacht
const HOEHE=[0,1,2,3,4,6,4.2,5],hoehe=o=>HOEHE[rar(o)],LEITER_LICHT=[1,2,3,4,7,5];
const RUCKE=5;
// Der Deckel hängt am Ende des Risses fest und klappt mit jedem Ruck weiter hoch. Er bleibt immer ein ganzes Stück
const WINKEL=[0,5,10,16,23,32],RAND={holz:[.05,.95],eisen:[.05,.95],blut:[.02,.98],lauf:[.04,.96]};
const klapp=k=>`rotate(${P.ri*WINKEL[k]}deg)`,licht=(k,m=1)=>k?`rotate(${-P.ri*(12-k*2.4)}deg) scale(${(.42+k*.106)*m},${(.3+k*.12)*m})`:'scale(.4,.05)';
let P=null; // das offene Pack

// ----- Zeit: ein Tipp während einer Bewegung spult vor. Ist das Pack weg, bleibt jeder alte Ablauf einfach stehen -----
const T=ms=>P?.eil?ms*.22:ms;
const warte=ms=>new Promise(r=>{const p=P,t=setTimeout(f,T(ms));function f(){clearTimeout(t);p?.offen.delete(f);if(P==p)r()}p?.offen.add(f)});
const nach=(ms,f)=>warte(ms).then(f);
const eile=()=>{if(!P||P.eil)return;P.eil=1;P.anis.forEach(a=>a.playbackRate=4.5);[...P.offen].forEach(f=>f())};
function ani(e,k,o){if(ohneBew||!e)return Promise.resolve();const a=e.animate(k,{fill:'both',...o,duration:T(o.duration),delay:T(o.delay||0)}),p=P;p?.anis.add(a);return a.finished.catch(()=>0).then(()=>{p?.anis.delete(a);if(!o.bleib&&!o.fill)a.cancel()})}
const q=s=>P.el.querySelector(s);
// Wartet auf den nächsten Tipp, bei "Alle zeigen" nur ms lang
const tippen=ms=>new Promise(r=>{const p=P;p.eil=0;const w=()=>{if(p.weiter!=w)return;p.weiter=null;delete p.el.dataset.wartet;if(P==p)r()};p.weiter=w;P.el.dataset.wartet=1;if(p.auto)setTimeout(w,ms)});
// Kamerastoß: die ganze Szene ruckt auf den Betrachter zu
const stoss=(s,ms=300)=>{if(ohneBew)return;const a=(s-1)*130;q('.pk-welt').animate([{transform:`scale(${s}) translate(${rn(-a,a)}px,${a*.8}px)`},{transform:`scale(${1+(s-1)*.45}) translate(${rn(-a,a)*.6}px,${-a*.5}px)`,offset:.3},{transform:`scale(${1+(s-1)*.15}) translate(${rn(-a,a)*.3}px,${a*.25}px)`,offset:.6},{transform:'none'}],{duration:ms,easing:'ease-out'})};
const blitz=(o,ms)=>{if(!ohneBew)q('.pk-blitz').animate([{opacity:o},{opacity:o*.75,offset:.18},{opacity:0}],{duration:ms,easing:'ease-out'})};
// Bruchstücke fliegen auf den Betrachter zu
function truemmer(x,y,n,weit=1){if(ohneBew)return;for(let i=0;i<n;i++){const e=document.createElement('img');e.src=`${B}stueck-${P.ty}-${i%3}.webp`;e.alt='';e.className='pk-stueck';P.el.append(e);const a=-1.57+(i/(n-1||1)-.5)*4.4+rn(-.2,.2),d=rn(.45,1)*Math.max(innerWidth,innerHeight)*.62*weit,r=rn(0,360),z=rn(1.1,3)*weit;
 ani(e,[{transform:`translate(${x}px,${y}px) rotate(${r}deg) scale(.4)`,opacity:1},{opacity:1,offset:.75},{transform:`translate(${x+Math.cos(a)*d}px,${y+Math.sin(a)*d+90}px) rotate(${r+rn(-420,420)}deg) scale(${z})`,opacity:0}],{duration:rn(520,860),easing:'cubic-bezier(.15,.6,.5,1)'}).then(()=>e.remove())}}
// Pack und große Karte kippen in 3D mit dem Finger und atmen im Stand
function wiege(){if(ohneBew)return;const p=P;let x=0,y=0;const f=n=>{if(P!=p||!p.el.isConnected)return;const e=p.kipp;if(e){const s=n/1000;x+=(p.fx+Math.sin(s*1.3)*.22-x)*.13;y+=(p.fy+Math.cos(s*1.05)*.16-y)*.13;e.style.transform=`perspective(900px) rotateX(${(-y*15).toFixed(2)}deg) rotateY(${(x*20).toFixed(2)}deg)`}requestAnimationFrame(f)};requestAnimationFrame(f)}
const kippe=e=>{if(P.kipp&&P.kipp!=e)P.kipp.style.transform='';P.kipp=e};
// Merkt sich, wo Teile liegen, ändert den Aufbau und lässt sie an ihren neuen Platz fliegen
function fliege(E,tu,o={}){const a=E.map(mitte);tu();return Promise.all(E.map((e,i)=>{const[x,y,w]=mitte(e),[X,Y,W]=a[i],h=o.hoch||0;return ani(e,[{transform:`translate(${X-x}px,${Y-y}px) scale(${W/w})`},...h?[{transform:`translate(${(X-x)*.45}px,${(Y-y)*.45-h}px) scale(${(W/w+1)/2*1.08}) rotate(${(i%2?-1:1)*5}deg)`,offset:.5}]:[],{transform:'none'}],{duration:o.ms||260,delay:(o.staffel||0)*i,easing:o.easing||'cubic-bezier(.4,0,.3,1)'})}))}

packOeffnen=async function(o){
 o.it.forEach(e=>{if(e.key[0]=='c'&&!e.c)e.c=mk(e.key.slice(2))});
 const best=o.it.map(rar).sort((a,b)=>HOEHE[b]-HOEHE[a])[0],leiter=LEITER_LICHT.slice(0,(LEITER_LICHT.indexOf(best)+1)||4),spSumme=o.it.reduce((a,e)=>a+(e.sp||0),0),app=document.querySelector('#app');
 // Schwache zuerst, bei gleicher Stufe Doppelte vor Neuen
 const folge=o.it.map((_,i)=>i).sort((a,b)=>hoehe(o.it[a])-hoehe(o.it[b])||(o.it[b].sp||0)-(o.it[a].sp||0));
 P={...o,best,leiter,folge,anis:new Set,offen:new Set,stufe:'landen',n:0,ri:1,fx:0,fy:0,fluege:[],doppelt:0,sp:(meta.sp||0)-spSumme};
 app.innerHTML=`<div class="open pk pk-${o.ty}" style="--fu:${(1-RAHMEN[o.ty]-.045)*100}%"><div class="pk-welt">${bild('tisch-'+o.ty,'pk-tisch')}
<div class="pk-kopf"><h2></h2><span class="pk-spaene" ${spSumme?'':'hidden'}>${bild('span')}<b>${P.sp}</b></span></div>
<div class="pk-buehne"><div class="pk-licht">${bild('schein-1','pk-schein')}<div class="pk-dreh">${bild('strahl-'+best)}</div></div>
<div class="pk-dunkel"></div><div class="pk-pack pk-hinter"></div><div class="pk-stapel"></div>
<button class="pk-pack pk-vorn" aria-label="Pack aufreißen"><span class="pk-kipp">
<span class="pk-faecher">${leiter.map(i=>bild('faecher-'+i)).join('')}</span>
<span class="pk-rein"><img src="${rueckUri()}" alt=""><img src="${rueckUri()}" alt=""><img src="${rueckUri()}" alt=""></span>
<span class="pk-zerr"><img class="pk-deckel" src="${B}pack-${o.ty}-o.webp" alt=""></span>${bild(`pack-${o.ty}-u`,'pk-u')}${bild('pack-'+o.ty,'pk-ganz')}<span class="pk-glanz">${bild(`pack-${o.ty}-h`)}</span></span></button>
<div class="pk-name"></div><div class="pk-ablage"></div><div class="pk-fan"></div></div>
<div class="pk-fuss"></div></div><div class="pk-blitz"></div></div>`;
 P.el=app.firstChild;const el=P.el,pack=q('.pk-vorn');
 el.addEventListener('click',klick);greif(el);masse();
 pack.style.visibility='hidden';
 // Gesichter schon jetzt fast unsichtbar zeichnen, dann stockt beim Umdrehen nichts
 q('.pk-stapel').innerHTML=folge.map(i=>`<div class="pk-k s${rar(o.it[i])}" data-i="${i}"><div class="pk-kipp">${rueck('div','',0)}<div class="pk-vor">${gesicht(o.it[i],'button',`data-pk="${i}"`)}</div></div></div>`).reverse().join('');
 await Promise.all([lade('pack-'+o.ty),lade('tisch-'+o.ty)]);[`pack-${o.ty}-o`,`pack-${o.ty}-u`,...leiter.flatMap(i=>['faecher-'+i,'schein-'+i]),...[...new Set(o.it.map(rar))].map(i=>'strahl-'+i),...[0,1,2].map(i=>`stueck-${o.ty}-${i}`),...best>3?['sonne-4a','sonne-4b','sprung-41','sprung-42','sprung-43']:[],...o.it.some(e=>rar(e)==5)?['sonne-5a','sonne-5b','sprung-52','sprung-53']:[],...o.it.some(e=>rar(e)==7)?['sonne-7a','sonne-7b','sprung-72','sprung-73','frost-1','frost-2','frost-3','schein-7']:[]].forEach(lade);if(P?.el!=el)return;
 wiege();
 if(o.opfer){titel('Dein Opfer');const h=document.createElement('div');h.className='pk-opfer';h.innerHTML=card(o.opfer,'div');q('.pk-buehne').append(h);const k=h.firstChild;
  ani(k,[{transform:'translateY(60vh) rotate(14deg)'},{transform:'none'}],{duration:340,easing:'cubic-bezier(.2,1.2,.4,1)'});sfx('packkarte');await warte(620);wackel(k,7,300);sfx('packkerbe');await warte(300);
  const[x,y,w]=mitte(k);shatter(k);stoss(1.03);ring(x,y,w*1.4,HOT,.5);burst(x,y,30,{t:'glut',c:[HOT,RED,BONE],v:420,g:-200,l:1});await warte(260);setTimeout(()=>h.remove(),900)}
 // Landen: fällt vom Betrachter auf den Tisch
 pack.style.visibility='';sfx('packwusch',.8);const fall=o.opfer?300:380;
 ani(pack,[{transform:o.opfer?'scale(.2) rotate(-60deg)':'translateY(-46vh) scale(2.1) rotate(-16deg)',opacity:o.opfer?1:0},{opacity:1,offset:.25},...o.opfer?[{transform:'translateY(-9vh) scale(1.5) rotate(5deg)',offset:.6}]:[],{transform:'none',opacity:1}],{duration:fall,easing:'cubic-bezier(.55,0,.95,.55)'});await warte(fall);
 const[x,y,w,h]=mitte(pack);sfx('packlanden');brumm(18);stoss(1.055,340);ani(pack,[{transform:'scale(1.13,.84) translateY(7%)'},{transform:'scale(.96,1.05) translateY(-3%)',offset:.4},{transform:'scale(1.02,.985)',offset:.7},{transform:'none'}],{duration:360,easing:'ease-out'});
 ring(x,y+h*.1,w*1.05,VOLK[o.ty].c[0],.5);for(const s of[-1,1])burst(x+s*w*.42,y+h*.4,13,{v:620,g:900,s:17,l:.7,a0:s<0?2.9:5.3,a1:s<0?4.1:6.5,c:[INK,VOLK[o.ty].c[0],VOLK[o.ty].c[1]]});
 await warte(300);titel('Reiß es auf');P.eil=0;P.stufe='zu';kippe(q('.pk-vorn .pk-kipp'));el.classList.add('bereit');ruettel()}
const titel=t=>{const h=q('.pk-kopf h2');if(h.textContent==t)return;h.textContent=t;if(!ohneBew&&t)h.animate([{transform:'scale(1.5)',opacity:0},{transform:'none',opacity:1}],{duration:150,easing:'ease-in'})};
const fuss=h=>{q('.pk-fuss').innerHTML=h};
// Solange es zu ist, rappelt etwas darin
async function ruettel(){const p=P;while(P==p&&p.stufe=='zu'){await new Promise(r=>setTimeout(r,1500));if(P!=p||p.stufe!='zu'||p.zieht||ohneBew)continue;const pack=q('.pk-vorn');for(const s of[5,8]){wackel(pack,s,260);sfx('packtipp',.6);await new Promise(r=>setTimeout(r,300));if(P!=p||p.stufe!='zu')break}}}

// ----- Aufreißen: fünf Rucke. Der Finger zieht sie einzeln, ein Tipp reißt sie im Lauf -----
function greif(el){let x0=0,y0=0;
 const finger=e=>{P.fx=Math.max(-1,Math.min(1,(e.clientX/innerWidth-.5)*2.2));P.fy=Math.max(-1,Math.min(1,(e.clientY/innerHeight-.5)*2))};
 el.addEventListener('pointerdown',e=>{if(!P)return;finger(e);if(P.stufe!='zu'||!e.target.closest('.pk-pack'))return;P.zieht=1;P.gezogen=0;sfx('packgriff');ani(q('.pk-vorn .pk-ganz'),[{transform:'none'},{transform:'scale(1.025,.975)',offset:.4},{transform:'none'}],{duration:180});x0=e.clientX;y0=e.clientY;P.ri=0;try{el.setPointerCapture(e.pointerId)}catch{}});
 el.addEventListener('pointermove',e=>{if(!P)return;finger(e);if(!P.zieht||P.stufe!='zu')return;const dx=e.clientX-x0;if(!P.n){if(Math.abs(dx)<8)return;P.ri=dx>0?1:-1;P.gezogen=1} // Richtung steht erst mit dem ersten Ruck fest
  const weg=dx*P.ri/(q('.pk-vorn').offsetWidth*.68);while(P.n<RUCKE&&weg>(P.n+.55)/RUCKE)ruck();if(P.n&&P.n<RUCKE)q('.pk-zerr').style.transform=`rotate(${P.ri*Math.max(0,Math.min(1,weg*RUCKE-P.n+.45))*3}deg)`;if(P.n>=RUCKE){P.zieht=0;knall()}});
 const los=e=>{if(!P)return;if(P.gezogen){P.los=performance.now();P.gezogen=0}if(e.pointerType!='mouse')P.fx=P.fy=0;if(P.zieht){P.zieht=0;if(P.stufe=='zu'&&P.ri)rest()}};el.addEventListener('pointerup',los);el.addEventListener('pointercancel',los)}
function ruck(){const k=++P.n,r=P.ri,p=k/RUCKE,pack=q('.pk-vorn'),D=q('.pk-deckel'),Z=q('.pk-zerr'),F=q('.pk-faecher');
 if(k==1){P.el.classList.add('reisst');D.style.transformOrigin=Z.style.transformOrigin=`${RAND[P.ty][r>0?1:0]*100}% ${RAHMEN[P.ty]*100}%`}
 Z.style.transform='';ani(D,[{transform:klapp(k-1)},{transform:`rotate(${r*(WINKEL[k]+5+k)}deg)`,offset:.45},{transform:klapp(k)}],{duration:150,easing:'ease-out',fill:'both'});if(ohneBew)D.style.transform=klapp(k);
 // Das Licht klettert mit jedem Ruck eine Stufe höher und bleibt bei der besten Karte stehen
 const stand=P.leiter[Math.min(k,P.leiter.length)-1];if(k>1&&k<=P.leiter.length)leuchte(k)
 ani(F,[{transform:licht(k-1)},{transform:licht(k,1.18),offset:.4},{transform:licht(k)}],{duration:170,easing:'ease-out',fill:'both'});if(ohneBew)F.style.transform=licht(k);
 q('.pk-schein').style.opacity=p*.8;sfx('packschnitt',p);brumm(6+k*4);stoss(1+k*.007,160);
 pack.animate([{transform:`translateX(${r*(3+k*1.6)}px) rotate(${r*(1.2+k*.75)}deg) scale(${1+k*.012})`},{transform:`translateX(${-r*k}px) rotate(${-r*k*.35}deg)`,offset:.45},{transform:'none'}],{duration:150,easing:'ease-out'});
 const[x,y,w,h]=mitte(pack),px=x+r*(p-.5-.5/RUCKE)*w,py=y+h*(RAHMEN[P.ty]-.5),V=VOLK[P.ty];
 burst(px,py,7+k*2,{t:V.t,c:V.c,v:420+k*70,s:V.s*.8,l:.7,a0:3.5,a1:5.9});burst(px,py,4+k*2,{t:'glut',c:FARBE[stand],v:380+k*50,g:260,s:11,l:.6,a0:3.5,a1:5.9});if(k>1)truemmer(px,py,k>3?2:1,.6)}
// Licht im Riss auf Stufe k der Leiter stellen
function leuchte(k){const F=q('.pk-faecher'),n=P.leiter[k-1];[...F.children].forEach((e,i)=>e.style.opacity=i==k-1?1:0);q('.pk-schein').src=`${B}schein-${n}.webp`;sfx('packstufe',k)}
async function rest(){if(P.stufe!='zu')return;P.stufe='reisst';P.ri||=1;for(const ms of[0,190,150,110,80].slice(P.n)){if(ms)await warte(ms);ruck()}await warte(100);knall()}
async function knall(){if(P.stufe=='auf')return;P.stufe='auf';titel('');const o=P,gold=o.best>3,pack=q('.pk-vorn'),F=q('.pk-faecher'),V=VOLK[o.ty],C=FARBE[o.best],lang=gold?400:260;
 await Promise.all([lade(`pack-${o.ty}-u`),lade('faecher-'+o.best)]);
 // Vermacht liegt noch eine Stufe über dem letzten Ruck: das Eisblau schlägt erst jetzt in Rot um
 if(o.leiter.length>RUCKE){await warte(160);leuchte(o.leiter.length);stoss(1.04,200);brumm(30)}
 // Luft anhalten: alles zieht sich zusammen, das Licht fällt in das Pack zurück
 ani(pack,[{transform:'none'},{transform:'scale(.86,.82) translateY(6%)'}],{duration:lang,easing:'cubic-bezier(.2,.8,.4,1)',bleib:1});
 ani(F,[{transform:licht(RUCKE)},{transform:'scale(.6,.1)'}],{duration:lang,easing:'cubic-bezier(.3,0,.2,1)',fill:'both'});ani(q('.pk-schein'),[{opacity:.8,transform:'none'},{opacity:.25,transform:'scale(.35)'}],{duration:lang,fill:'both'});await warte(lang+(gold?70:20));
 // Knall
 const[x,y,w,h]=mitte(pack),my=y+h*(RAHMEN[o.ty]-.5);pack.getAnimations().forEach(a=>a.cancel());kippe(null);o.el.classList.add('offen');q('.pk-hinter').append(F);
 blitz(gold?1:.85,gold?420:280);sfx('packknall',gold?1:.8);brumm(gold?[40,30,70]:35);stoss(gold?1.13:1.085,gold?560:420);
 const D=document.createElement('img');D.src=`${B}pack-${o.ty}-o.webp`;D.alt='';D.className='pk-wegflug';D.style.transformOrigin=q('.pk-deckel').style.transformOrigin;pack.append(D);
 ani(D,[{transform:klapp(RUCKE),opacity:1},{opacity:1,offset:.6},{transform:`translate(${o.ri*34}%,-52%) rotate(${o.ri*64}deg) scale(3.1)`,opacity:0}],{duration:430,easing:'cubic-bezier(.2,.5,.6,1)',fill:'both'});
 truemmer(x,my,gold?16:12);ring(x,my,w*1.5,C[1],.6);stern(x,my,w*(gold?1.5:1.05),C[0],.32,17);burst(x,my,30,{t:V.t,c:V.c,v:980,s:V.s*1.2,l:1.1});burst(x,my,16+o.best*12,{t:'glut',c:C,v:820,g:160,s:15,l:1.2,a0:3.3,a1:6.1});
 ani(F,[{transform:'scale(.6,.1)',opacity:1},{transform:'scale(1.5,1.75)',offset:.22,opacity:1},{transform:'scale(1.15,1.2)',offset:.6,opacity:.9},{transform:'scale(1.1,1)',opacity:0}],{duration:1050,easing:'ease-out',fill:'both'});
 const L=q('.pk-licht');L.classList.add('an');ani(q('.pk-schein'),[{opacity:1,transform:'scale(1.25)'},{opacity:.8,transform:'none'}],{duration:500,fill:'both'});ani(q('.pk-dreh img'),[{transform:'scale(.1)'},{transform:'scale(1.12)',offset:.4},{transform:'none'}],{duration:620,easing:'ease-out'});
 ani(pack,[{transform:'scale(1.2,.72) translateY(16%)'},{transform:'scale(.95,1.06)',offset:.5},{transform:'none'}],{duration:320,easing:'ease-out'});await warte(gold?240:170);
 // Der Stapel steigt aus der Öffnung, hängt kurz in der Luft und kracht auf den Tisch
 const S=q('.pk-stapel');S.classList.add('da');const[a,b,cw]=mitte(S),k=w*.8/cw,top=my-h*.42;sfx('packblatt');
 await ani(S,[{transform:`translate(${x-a}px,${my+h*.3-b}px) scale(${k})`},{transform:`translate(${x-a}px,${top-b}px) scale(${k*1.08}) rotate(-3deg)`}],{duration:300,easing:'cubic-bezier(.15,.75,.3,1)',bleib:1});if(ohneBew)await warte(200);
 ani(pack,[{transform:'none'},{transform:'translateY(-3%) scale(1.03)',offset:.2},{transform:'translateY(115vh) rotate(9deg)'}],{duration:480,easing:'ease-in',fill:'both'}).then(()=>pack.remove());
 await ani(S,[{transform:`translate(${x-a}px,${top-b}px) scale(${k*1.08}) rotate(-3deg)`},{transform:`translate(${(x-a)*.5}px,${(top-b)*.8}px) scale(1.32) rotate(4deg)`}],{duration:230,easing:'cubic-bezier(.2,.6,.4,1)',bleib:1});
 await ani(S,[{transform:`translate(${(x-a)*.5}px,${(top-b)*.8}px) scale(1.32) rotate(4deg)`},{transform:'none'}],{duration:130,easing:'cubic-bezier(.6,0,1,.6)'});
 S.getAnimations().forEach(e=>e.cancel());const[sx,sy,sw,sh]=mitte(S);sfx('packstapel');brumm(22);stoss(1.05,320);ring(sx,sy,sw*1.15,BONE,.45);burst(sx,sy+sh*.42,20,{v:640,g:800,s:15,l:.6,a0:3.1,a1:6.3,c:[INK,V.c[0],BONE]});
 [...S.children].forEach((e,i,L)=>ani(e,[{transform:`rotate(${(i-(L.length-1)/2)*7}deg) translateX(${(i-(L.length-1)/2)*10}px)`},{transform:'none'}],{duration:260,easing:'cubic-bezier(.2,1.4,.4,1)'}));
 L.classList.add('ruhig');o.el.classList.remove('bereit','reisst');await warte(180);q('.pk-hinter')?.remove();o.stufe='karten';ablauf()}

// ----- Größen: große Karte, Ablage, Raster am Ende -----
function masse(){if(!P?.el?.isConnected)return;const b=q('.pk-buehne'),W=b.clientWidth,H=b.clientHeight,quer=innerHeight<560,st=P.el.style;
 const kl=quer?Math.min(62,H*.3):Math.min(92,W*.15,H*.13),g=Math.floor(quer?(H-16)/1.42:Math.min(W*.66,370,(H-kl*1.42-112)/1.42));P.el.classList.toggle('quer',quer);
 st.setProperty('--gw',g+'px');st.setProperty('--kl',Math.floor(kl)+'px');st.setProperty('--gy',Math.round(quer?H/2:(H-kl*1.42-92)/2)+'px');
 const f=q('.pk-fan'),n=f.children.length;if(!n)return;const w=W-20,h=H-8;let best=[0,1];
 for(let s=1;s<=n;s++){const z=Math.ceil(n/s),cw=Math.min((w-18*(s-1))/s,((h-14*(z-1))/z-52)/1.42,260);if(cw>best[0]+1)best=[cw,s]}
 f.style.setProperty('--cw',Math.floor(best[0])+'px');f.style.width=best[0]*best[1]+18*(best[1]-1)+4+'px'}
addEventListener('resize',masse);

// ----- Tippen -----
function klick(e){if(!P||performance.now()-P.los<120)return; // das Loslassen nach dem Ziehen ist kein Tipp
 const k=e.target.closest('[data-pk]')?.dataset.pk;
 if(P.stufe=='zu'){P.ri=1;rest();return}
 if(k=='alle'){P.auto=1;e.target.closest('button').style.visibility='hidden';P.weiter?P.weiter():0;return}
 if(P.stufe!='fertig')return P.weiter?P.weiter():eile();
 if(k=='weiter'){const o=P;P=null;sfx('packnimm');return o.dann()}if(k=='noch'){const n=P.noch();P=null;return n.tu()}
 if(k!=null)zeig(+k)}
function zeig(i){const l=P.it.map((e,j)=>({j,r:talisman(e)?e.key.slice(2):0,c:e.c,weg:e.sp&&!P.wahl})).filter(e=>!e.weg);
 gross(l,l.findIndex(e=>e.j==i),P.wahl?{knopf:()=>'Diese behalten',tu:e=>behalte(e.j)}:{})}

// ----- Karte für Karte, die beste zuletzt -----
async function ablauf(){const p=P,F=p.folge;let vor=null,frei=0;fuss(F.length>1?'<button class="dark" data-pk="alle">Alle zeigen</button>':'');
 for(let n=0;n<F.length;n++){const o=p.it[F[n]],k=q(`.pk-k[data-i="${F[n]}"]`),r=rar(o);
  if(!vor){titel(n?`Noch ${F.length-n}`:'Tipp zum Umdrehen');k.classList.add('dran');if(!frei)await tippen(n?160:60)}else{await tippen(vor.r>1?700:330);ablegen(vor.k)}
  frei=0;k.classList.remove('dran');titel(n+1<F.length?`Noch ${F.length-n-1}`:'');
  if(r>3)await legende(o,k,r);else await (r>1?selten:normal)(o,k,r>1?r:n);
  if(o.sp&&!p.wahl){await zerspringe(o,k);vor=null}else if(r>3){vor=null;frei=1}else vor={k,r}}
 q('.pk-fuss').innerHTML='';if(vor)await tippen(vor.r>1?800:450);await Promise.all(p.fluege);fertig(vor)}
const schild=o=>{const e=q('.pk-name'),r=rar(o);e.innerHTML=`<b>${name(o)}</b><span>${r>1?`<i class="pk-st s${r}">${NAMEN[r]}</i>`:''}${o.neu&&!P.wahl?'<i class="pk-st neu">Neu!</i>':''}</span>`;ani(e,[{transform:'translateY(-14px) scale(1.25)',opacity:0},{transform:'none',opacity:1}],{duration:150,easing:'ease-in',fill:'both'})};
const schildWeg=()=>{const e=q('.pk-name');e.getAnimations().forEach(a=>a.cancel());e.innerHTML=''};
// Halbe Drehungen in 3D. Rückseite und Gesicht tauschen, wenn die Karte auf der Kante steht
async function wirbel(k,halbe,ms,hoch){const K=k.firstElementChild,hint=K.firstElementChild,vorn=K.lastElementChild,D=(w,z,y=hoch)=>({transform:`perspective(1000px) translateY(${y}px) scale(${z}) rotateY(${w}deg)`});kippe(null);
 for(let h=0;h<halbe;h++){const letzt=h==halbe-1,t=ms*(halbe>1?.6+.8*h/(halbe-1):1);await ani(k,[D(0,h?1.2:1.06,h?hoch:hoch*.4),D(90,1.2)],{duration:t*.45,easing:h?'linear':'ease-in',bleib:letzt});
  const gesicht=h%2==0;hint.style.visibility=gesicht?'hidden':'';vorn.classList.toggle('auf',gesicht);if(gesicht&&letzt)k.style.setProperty('--dl','-0.5s');
  await ani(k,[D(-90,1.2),D(0,1.22)],{duration:t*.45,easing:letzt?'ease-out':'linear',bleib:letzt})}
 // Aufschlag
 await ani(k,[D(0,1.22),D(0,1,0)],{duration:95,easing:'cubic-bezier(.6,0,1,.7)'});k.getAnimations().forEach(a=>a.cancel());ani(k,[{transform:'scale(1.05,.95)'},{transform:'scale(.985,1.015)',offset:.45},{transform:'none'}],{duration:200,easing:'ease-out'});kippe(K)}
async function normal(o,k,n){ani(k,[{transform:'none'},{transform:'translateY(8px) scale(.95) rotate(-1.5deg)'}],{duration:90});await warte(90);sfx('packdreh');await wirbel(k,1,300,-26);
 const[x,y,w,h]=mitte(k);sfx('packnote',n);sfx('packstempel',.55);brumm(8);stoss(1.018,220);burst(x,y+h*.46,12,{v:430,g:700,s:12,l:.5,a0:3.1,a1:6.3});schild(o)}
// Selten (r 2) und episch (r 3): Zittern, das Licht wächst, dann ein Wirbel. Episch länger, dunkler und wilder
async function selten(o,k,r){const[x,y,w]=mitte(k),L=q('.pk-licht'),F=FARBE[r],ep=r>2,N=ep?5:3,ms=N*140;q('.pk-dreh img').src=`${B}strahl-${r}.webp`;q('.pk-schein').src=`${B}schein-${r}.webp`;
 if(ep){ani(q('.pk-dunkel'),[{opacity:0},{opacity:.8}],{duration:260,fill:'both'})}
 ani(L,[{opacity:.3},{opacity:1}],{duration:ms,fill:'both'});const kf=[{transform:'none'}],z=N*4+1;for(let i=1;i<=z;i++){const a=i*.55,v=i%2?1:-1;kf.push({transform:`translate(${v*a}px,${-i*1.5}px) rotate(${v*a*.55}deg) scale(${1+i*.009})`})}ani(k,kf,{duration:ms,bleib:1});
 for(let i=0;i<N;i++){burst(x+rn(-w*.4,w*.4),y+w*.6,3+i*2,{t:'glut',c:F,v:240+i*50,g:-260,s:9+i,l:.7});if(ep)stoss(1+i*.005,130);await warte(140)}
 k.getAnimations().forEach(a=>a.cancel());sfx('packwusch',.9);await wirbel(k,ep?5:3,ep?200:230,ep?-60:-46);
 sfx('packselten',ep);sfx('packstempel',ep?1.2:.9);if(ep)sfx('packknall',.55);brumm(ep?35:20);blitz(ep?.5:.28,ep?280:200);stoss(ep?1.085:1.05,ep?440:340);ring(x,y,w*1.25,F[1],.55);nach(90,()=>ring(x,y,w*1.6,F[0],.5));if(ep)nach(190,()=>ring(x,y,w*2.1,F[1],.6));stern(x,y,w*(ep?1.6:1.25),F[0],.3,17);burst(x,y,ep?60:36,{t:'glut',c:F,v:ep?860:640,g:220,s:14,l:1.1});burst(x,y,ep?22:12,{v:640,s:19,l:.7});
 ani(q('.pk-dreh img'),[{transform:'scale(.2)'},{transform:'scale(1.15)',offset:.35},{transform:'none'}],{duration:460,easing:'ease-out'});schild(o);nach(ep?900:700,()=>{ani(L,[{opacity:1},{opacity:.42}],{duration:400,fill:'both'});if(ep)ani(q('.pk-dunkel'),[{opacity:.8},{opacity:0}],{duration:400,fill:'both'})})}
// Aufgedeckte Karte wandert klein in die Ablage
function ablegen(k,von){schildWeg();const c=k.querySelector('.pk-vor>.card'),A=q('.pk-ablage'),alt=[...A.children];kippe(null);sfx('packkarte');const s=document.createElement('div');s.className='pk-slot';
 const vor=alt.map(mitte);const[X,Y,W]=von||mitte(c);A.append(s);s.append(c);k.remove();alt.forEach((e,i)=>{const d=vor[i][0]-mitte(e)[0];if(d)ani(e,[{transform:`translateX(${d}px)`},{transform:'none'}],{duration:180,easing:'ease-out'})});
 const[x,y,w]=mitte(c);return ani(c,[{transform:`translate(${X-x}px,${Y-y}px) scale(${W/w})`},{transform:`translate(${(X-x)*.35}px,${(Y-y)*.3}px) scale(${1+(W/w-1)*.3}) rotate(7deg)`,offset:.6},{transform:'none'}],{duration:240,easing:'ease-in'}).then(()=>sfx('packtipp',1.4))}
function fertig(letzte){const p=P;p.eil=0;schildWeg();q('.pk-licht').classList.add('aus');const da=p.it.map((e,i)=>i).filter(i=>p.wahl||!p.it[i].sp),dop=p.it.length-da.length,summe=p.it.reduce((a,e)=>a+(p.wahl?0:e.sp||0),0),fan=q('.pk-fan');kippe(null);
 const C=da.map(i=>q(`.card[data-pk="${i}"]`));P.stufe='fertig';
 fliege(C,()=>{fan.innerHTML=da.map(()=>'<div class="pk-platz"><small></small></div>').join('')||`<p class="pk-leer">Alles doppelt</p>`;masse();C.forEach((c,j)=>fan.children[j].prepend(c));q('.pk-ablage').remove();q('.pk-stapel').remove()},{ms:380,staffel:55,hoch:40,easing:'cubic-bezier(.3,0,.2,1)'});
 da.forEach((i,j)=>{const o=p.it[i],s=fan.children[j].querySelector(':scope>small');s.innerHTML=`<b>${name(o)}</b>${p.wahl?'':'<span class="neu1">Neu!</span>'}`;ani(s,[{opacity:0},{opacity:1}],{duration:160,delay:380+j*55});nach(330+j*55,()=>sfx('packnote',j*2))});
 if(p.wahl){titel('Eine darfst du behalten');fuss('<p>Tipp sie an. Sie kommt für diesen Lauf in dein Deck.</p>');nach(500+da.length*55,()=>p.el.classList.add('waehl'));return}
 const n=p.noch?.();titel('Dein Fund');fuss(`${da.length?'<p class="pk-frei">Für immer freigeschaltet. Ab jetzt in deinen Läufen zu finden.</p>':''}${dop?`<p class="pk-summe">${dop} Doppelte: +${summe} Späne</p>`:''}${n?`<button class="red" data-pk="noch">${n.t}</button>`:''}<button class="${n?'dark':'red'}" data-pk="weiter">Weiter</button>`)}

// ----- Legendär: alles wird dunkel, drei Herzschläge, die Rückseite reißt auf und zerspringt -----
// Mythisch (r 7) beginnt genauso, dann friert das Gold ein und zerspringt als Eis
// Vermacht (r 5) täuscht zuerst eine Legendäre an: unter der goldenen Rückseite steckt eine zweite, schwarze
async function legende(o,k,r){const p=P,verm=r==5,myth=r==7,erbe=verm&&o.c&&REL[def(o.c).erbe],[x,y,w]=mitte(k.querySelector('.back'));P.eil=0;schildWeg();kippe(null);p.el.classList.add('finster');
 const A=document.createElement('div');A.className='pk-auftritt s'+r;A.innerHTML=`<div class="pk-nacht"></div><div class="pk-al">${bild('schein-4','pk-schein')}<div class="pk-dreh ru">${bild(`sonne-${r}b`)}</div><div class="pk-dreh">${bild(`sonne-${r}a`)}</div></div><div class="pk-ab"><p class="pk-leg">${o.c&&SPEC[o.c.id]?.geheim?"Geheim":NAMEN[r]}</p><div class="pk-ak"><div class="pk-kipp">${rueck('div','',0)}<div class="pk-vor"></div><div class="pk-spr">${['sprung-41','sprung-42','sprung-43',...verm?['sprung-52','sprung-53']:myth?['frost-1','frost-2','frost-3','sprung-72','sprung-73']:[]].map(n=>bild(n)).join('')}</div></div></div><div class="pk-at"><h2 style="--len:${name(o).length}">${name(o)}</h2><p>${o.c?def(o.c).t:REL[o.key.slice(2)].t}</p>${erbe?`<div class="pk-erbe"><img src="${relUri(def(o.c).erbe)}" alt=""><p><b>Zerbricht sie, erbst du: ${erbe.n}</b>${erbe.t}</p></div>`:myth?'<div class="pk-erbe pk-schlaf"><p><b>Schläft noch.</b>Statt zu zerbrechen, erwacht sie.</p></div>':''}</div></div>`;
 q('.pk-welt').append(A);const f=s=>A.querySelector(s),K=f('.pk-ak'),kp=K.firstElementChild,back=kp.firstElementChild,spr=[...f('.pk-spr').children],vor=f('.pk-vor'),karte=k.querySelector('.pk-vor>.card'),schein=f('.pk-schein');
 vor.append(karte);const[X,Y,W]=mitte(back);k.style.visibility='hidden';
 let C=FARBE[4];const glut=(n,v)=>burst(X+rn(-W*.5,W*.5),Y+W*.7,n,{t:'glut',c:C,v,g:-240,s:11,l:1.1,a0:3.9,a1:5.5}),RUHE='translateY(-10px) scale(1.03)';
 const schlag=(i,e)=>{const s=1+i*.45;sfx('packherz',i);brumm(14+i*12);stoss(1+.012*s,240);if(!ohneBew)K.animate([{transform:RUHE},{transform:`translateY(-14px) scale(${1.03+.055*s}) rotate(${(i%2?-1:1)*1.6*s}deg)`,offset:.22},{transform:RUHE}],{duration:260,easing:'ease-out'});
  ani(e,[{opacity:0},{opacity:1,offset:.15},{opacity:.85}],{duration:300,fill:'both'});const g=Math.min(i,2);ani(schein,[{opacity:g*.25,transform:`scale(${.35+g*.2})`},{opacity:.4+g*.25,transform:`scale(${.65+g*.22})`,offset:.2},{opacity:.25+g*.25,transform:`scale(${.55+g*.2})`}],{duration:320,fill:'both'});ring(X,Y,W*(.8+i*.22),C[i>1?2:1],.45);glut(7+i*6,260+i*110);burst(X,Y,5+i*5,{c:[INK,C[0],C[1]],v:420+i*120,s:12,l:.6})};
 // Zittern bis zum Bruch, davor ein Atemzug Stille
 const zittern=async(n,st)=>{const kf=[];for(let j=0;j<=n*7;j++){const a=(2+j*.42)*st,v=j%2?1:-1;kf.push({transform:`translate(${v*a*.8}px,${rn(-a,a)*.6-10}px) rotate(${v*a*.4}deg) scale(${1.03+j*.006})`})}ani(K,kf,{duration:n*140,bleib:1});for(let i=0;i<n;i++){glut(8+i*3,380+i*90);await warte(140)}ani(K,[{transform:'scale(1.02)'},{transform:'scale(.9)'}],{duration:90,fill:'both'});await warte(130)};
 // Die Scherben der Rückseite fliegen auf den Betrachter zu
 const scherben=(k2,weit)=>{if(!ohneBew)gfxScherben(11).forEach(({p:v,a})=>{const e=document.createElement('div');e.className='pk-scherbe'+k2;e.style.clipPath=`polygon(${v.map(c=>c[0].toFixed(1)+'% '+c[1].toFixed(1)+'%').join(',')})`;e.innerHTML=rueck('div','',0);K.append(e);const d=rn(.9,1.7)*W*weit;
  ani(e,[{transform:'none',opacity:1},{opacity:1,offset:.6},{transform:`translate(${Math.cos(a)*d}px,${Math.sin(a)*d}px) rotate(${rn(-130,130)}deg) scale(${rn(1.8,3)})`,opacity:0}],{duration:rn(480,700),easing:'cubic-bezier(.15,.55,.5,1)',fill:'both'}).then(()=>e.remove())})};
 ani(f('.pk-nacht'),[{opacity:0},{opacity:1}],{duration:320,fill:'both'});
 await ani(K,[{transform:`translate(${x-X}px,${y-Y}px) scale(${w/W})`},{transform:RUHE}],{duration:480,easing:'cubic-bezier(.4,0,.3,1)',fill:'both'});if(ohneBew)await warte(300);await warte(120);
 // Die Spannung im Ton hat ihre Spitze nach 1,13 s, genau dann bricht die Karte
 for(let i=0;i<3;i++){if(i==1)sfx('packspannung');schlag(i,spr[i]);await warte([500,400,60][i])}
 await zittern(4,1);K.getAnimations().forEach(a=>a.cancel());
 if(verm){p.eil=0;spr.slice(0,3).forEach(e=>e.remove());scherben('',.8);K.classList.add('rot');C=FARBE[5];blitz(.5,240);sfx('packknall',.6);stoss(1.06,320);burst(X,Y,40,{t:'glut',c:FARBE[4],v:700,g:300,s:15,l:1});ani(schein,[{opacity:.6},{opacity:0}],{duration:240,fill:'both'});ani(K,[{transform:'scale(1.15)'},{transform:RUHE}],{duration:260,easing:'ease-out',fill:'both'});
  // Totenstille. Dann schlägt es noch einmal, in Rot
  await warte(1050);schein.src=B+'schein-5.webp';schlag(2,spr[3]);await warte(620);sfx('packspannung');schlag(3,spr[4]);await warte(180);await zittern(6,1.35);K.getAnimations().forEach(a=>a.cancel())}
 if(myth){p.eil=0;C=FARBE[7];p.el.classList.add('kalt');const frost=spr.slice(3,6),[e1,e2]=spr.slice(6),rand=n=>{for(let i=0;i<n;i++){const l=i%2?1:-1;burst(X+l*W*.5,Y+rn(-W*.7,W*.7),2,{c:C,v:170,g:240,s:12,l:.8,a0:l>0?-.8:2.3,a1:l>0?.8:3.9})}};
  // Die Glut stockt, Eisblumen wachsen in drei Schüben über das Gold
  K.style.transform=RUHE;sfx('packfrost');nach(260,()=>{schein.src=B+'schein-7.webp'});ani(schein,[{opacity:.6,transform:'scale(.7)'},{opacity:.05,transform:'scale(.5)',offset:.4},{opacity:.55,transform:'scale(.8)'}],{duration:900,fill:'both'});
  for(let i=0;i<3;i++){ani(frost[i],[{opacity:0},{opacity:1}],{duration:190,fill:'both'});if(ohneBew)frost[i].style.opacity=1;rand(5+i*3);stoss(1.008+i*.006,160);brumm(8+i*6);await warte([300,300,200][i]);ani(spr[i],[{opacity:.85},{opacity:0}],{duration:160,fill:'both'})}
  // Ganz still. Dann zwei Sprünge im Eis
  K.classList.add('eis');await warte(620);
  for(const[e,ms]of[[e1,330],[e2,190]]){sfx('packkerbe');brumm(20);stoss(1.025,170);ani(e,[{opacity:0},{opacity:1}],{duration:60,fill:'both'});if(!ohneBew)K.animate([{transform:RUHE+` rotate(${rn(-2.5,2.5)}deg)`},{transform:RUHE}],{duration:130});burst(X,Y,12,{c:C,v:380,g:500,s:13,l:.6});await warte(ms)}
  K.style.transform='';K.getAnimations().forEach(a=>a.cancel())}
 // Bruch: die Karte schlägt ein
 const g=verm?1.35:myth?1.18:1;p.eil=0;f('.pk-spr').remove();back.style.visibility='hidden';K.style.setProperty('--dl','-0.5s');vor.classList.add('auf');A.classList.add('da');scherben(verm?' rot':myth?' eis':'',g);
 blitz(1,460*g);sfx('packknall',1);sfx('packlegende',verm);if(myth)sfx('packeis');brumm([60,40,110*g]);stoss(1+.16*g,640*g);
 stern(X,Y,W*2*g,C[0],.42,21);ring(X,Y,W*1.6,C[1],.7);nach(110,()=>ring(X,Y,W*2.3,C[2],.7));nach(230,()=>ring(X,Y,W*3,C[0],.8));if(verm||myth)nach(380,()=>ring(X,Y,W*3.8,C[1],.9));burst(X,Y,80*g,{t:'glut',c:C,v:1050*g,g:240,s:19,l:1.5});burst(X,Y,26*g,{v:900*g,s:26,c:[BONE,INK,C[1]],l:1.1});
 f('.pk-dreh:not(.ru) img').style.opacity=.95;f('.ru img').style.opacity=.85;ani(schein,[{opacity:1,transform:'scale(1.6)'},{opacity:.9,transform:'scale(1.15)'}],{duration:600,fill:'both'});for(const e of A.querySelectorAll('.pk-dreh img'))ani(e,[{transform:'scale(.05)'},{transform:'scale(1.15)',offset:.45},{transform:'none'}],{duration:640,easing:'ease-out'});
 ani(K,[{transform:'scale(.7)'},{transform:`scale(${1.75*g}) rotate(-7deg)`,offset:.42,easing:'cubic-bezier(.6,0,1,.6)'},{transform:'none',offset:.72},{transform:'scale(1.04,.96)',offset:.8},{transform:'none'}],{duration:560,easing:'cubic-bezier(.1,.7,.4,1)'});
 nach(400,()=>{sfx('packstempel',1.2);stoss(1+.05*g,300);burst(X,Y+W*.7,24*g,{v:760,g:700,s:18,l:.8,a0:3.1,a1:6.3,c:[INK,C[0],C[1]]})});
 await new Promise(r=>setTimeout(r,640));if(P!=p)return;kippe(kp);
 const st=(e,s,x=1)=>{ani(e,[{transform:`scale(${s}) rotate(-5deg)`,opacity:0},{opacity:1,offset:.5},{transform:'none',opacity:1}],{duration:150,easing:'cubic-bezier(.6,0,1,.6)',fill:'both'});nach(140,()=>{sfx('packstempel',x);stoss(1+.022*x*g,220)})};
 st(f('.pk-leg'),2.6,.8);await warte(230);st(f('.pk-at'),2.2,1.2);
 (async()=>{while(P==p&&A.isConnected&&!ohneBew){myth?burst(rn(0,innerWidth),-10,2,{t:'glut',c:C,v:190,g:50,s:11,l:3.6,a0:1.2,a1:1.95}):burst(rn(0,innerWidth),innerHeight+10,verm?3:2,{t:'glut',c:C,v:420,g:-260,s:12,l:2.2,a0:4.3,a1:5.1});await new Promise(r=>setTimeout(r,120))}})();
 // Kurz stehen lassen, dann geht ein Tipp weiter
 p.weiter=()=>{};await new Promise(r=>setTimeout(r,450));if(P!=p)return;await tippen(1600*g);
 const dop=o.sp&&!p.wahl,von=mitte(karte);kippe(null);for(const e of dop?['.pk-leg','.pk-at']:['.pk-nacht','.pk-al','.pk-leg','.pk-at'])ani(f(e),[{opacity:1},{opacity:0}],{duration:240,fill:'both'});
 if(dop){k.zeig=K;k.fort=()=>{ani(A,[{opacity:1},{opacity:0}],{duration:300,fill:'both'}).then(()=>A.remove());p.el.classList.remove('finster')};return}
 k.querySelector('.pk-vor').append(karte);p.el.classList.remove('finster');await ablegen(k,von);A.remove()}

// ----- Doppelte: Stempel drauf, zerspringt, die Späne fliegen in den Vorrat -----
async function zerspringe(o,k){const p=P,n=(k.zeig||k).querySelector('.pk-vor>.card'),viel=o.sp>30,z=q('.pk-spaene'),zahl=z.querySelector('b');await warte(viel?200:360);
 const[x,y,w]=mitte(n),st=document.createElement('strong');st.className='pk-stempel';st.textContent='Doppelt';n.parentNode.append(st);ani(st,[{transform:'scale(2.6) rotate(6deg)',opacity:0},{transform:'rotate(-13deg)',opacity:1}],{duration:130,easing:'cubic-bezier(.6,0,1,.6)',fill:'both'});await warte(130);
 sfx('packstempel',.9);stoss(1.02,200);brumm(12);await warte(viel?420:300);st.remove();kippe(null);wackel(n,viel?12:7,200);sfx('packkerbe');await warte(190);schildWeg();const folge=p.doppelt++;n.style.margin=0;shatter(n);stoss(viel?1.08:1.035,300);brumm(viel?50:16);
 burst(x,y,viel?46:22,{c:['#e9c58e','#b0743e',INK],v:viel?760:560,s:viel?20:16,l:.9});if(viel){sfx('packbruch',1);ring(x,y,w*1.5,HOT,.6);burst(x,y,40,{t:'glut',c:FARBE[Math.max(rar(o),4)],v:640,l:1.1})}
 const plus=document.createElement('strong');plus.className='pk-plus';plus.innerHTML=`+${o.sp}<em>Späne</em>`;plus.style.cssText=`left:${x}px;top:${y}px`;p.el.append(plus);ani(plus,[{transform:'translate(-50%,-50%) scale(.3)',opacity:0},{transform:'translate(-50%,-50%) scale(1.25)',opacity:1,offset:.18},{transform:'translate(-50%,-50%)',opacity:1,offset:.65},{transform:'translate(-50%,-130%)',opacity:0}],{duration:viel?1300:800}).then(()=>plus.remove());if(ohneBew)setTimeout(()=>plus.remove(),700);
 setTimeout(()=>k.remove(),800);k.style.pointerEvents='none';await warte(viel?380:200);if(k.fort)nach(500,k.fort);
 const[a,b]=mitte(z.querySelector('img')),m=viel?20:Math.min(o.sp,12);let da=0;
 p.fluege.push(new Promise(fin=>{if(ohneBew){p.sp+=o.sp;zahl.textContent=p.sp;return fin()}const start=p.sp;p.sp+=o.sp;
  for(let j=0;j<m;j++){const s=document.createElement('img');s.src=B+'span.webp';s.className='pk-flug';s.alt='';p.el.append(s);const u=rn(-w*.6,w*.6),v=rn(-w*.8,w*.3),r=rn(0,360),g=rn(.9,1.5);
   ani(s,[{transform:`translate(${x}px,${y}px) rotate(${r}deg) scale(.3)`,easing:'cubic-bezier(.1,.7,.4,1)'},{transform:`translate(${x+u}px,${y+v}px) rotate(${r+200}deg) scale(${g*1.4})`,offset:.42,easing:'cubic-bezier(.6,0,.9,.6)'},{transform:`translate(${a}px,${b}px) rotate(${r+560}deg) scale(${g*.8})`}],{duration:560+j*(viel?32:46)}).then(()=>{s.remove();da++;if(P!=p)return;
    zahl.textContent=Math.round(start+o.sp*da/m);if(da%2==1)sfx('packspaene',folge+da/m);if(!z.getAnimations().length)z.animate([{transform:'scale(1.3) rotate(-3deg)'},{transform:'none'}],{duration:130});if(da==m){burst(a,b,viel?16:6,{c:['#e9c58e',BONE],v:260,s:9,l:.5});fin()}})}}));
 await warte(viel?700:240)}

// ----- Eine behalten: sie fliegt ins Deck, die anderen fallen weg -----
async function behalte(j){const o=P,F=[...q('.pk-fan').children],n=F[j].querySelector('.card');if(P.stufe=='nimmt')return;P.stufe='nimmt';P.eil=0;P.el.classList.remove('waehl');titel('');fuss('');
 F.forEach((d,i)=>{if(i!=j)ani(d,[{transform:'none',opacity:1},{transform:`translateY(-12px) rotate(${rn(-4,4)}deg)`,opacity:1,offset:.25},{transform:`translateY(70vh) rotate(${rn(-40,40)}deg)`,opacity:0}],{duration:rn(420,560),easing:'ease-in',fill:'forwards'});else d.querySelector(':scope>small').style.opacity=0});
 const[x,y,w]=mitte(n),b=q('.pk-buehne').getBoundingClientRect(),X=b.left+b.width/2-x,Y=b.top+b.height/2-y;F[j].style.zIndex=3;
 sfx('packnimm');ani(n,[{transform:'none'},{transform:`translate(${X}px,${Y}px) scale(1.22)`}],{duration:340,easing:'cubic-bezier(.3,1.3,.4,1)',fill:'forwards'});await warte(340);
 stern(x+X,y+Y,w*1.1,BONE,.28,13);ring(x+X,y+Y,w*1.25,'#ffd678',.5);burst(x+X,y+Y,22,{t:'glut',c:FARBE[4],v:430,l:.8});await warte(300);
 ani(n,[{transform:`translate(${X}px,${Y}px) scale(1.22)`},{transform:`translate(${X+innerWidth*.36}px,${Y-innerHeight*.62}px) scale(.25) rotate(28deg)`}],{duration:300,easing:'ease-in',fill:'forwards'});sfx('packkarte');await warte(290);if(P!=o)return;P=null;o.dann(j)}
}
