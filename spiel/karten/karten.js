// ===== Karten: Aussehen, Beitrag im Zug, Großansicht =====
// Farbe je Art: [Fläche, hell, dunkel]
const KF={p:['#1f8a78','#a8e6d8','#0f4a41'],m:['#c1222f','#f6b9a8','#6d1019'],s:['#2c62a8','#b4d0f2','#15325a'],t:['#d4951f','#f7dc9a','#6e4a08']};
// Motive, die auf ihrer eigenen Farbe untergehen, bekommen Schwarz als Hauptfarbe
const spezUri=id=>ca('sp'+id,()=>{const d=SPEC[id],[f,h,dk]=KF[d.a],L=d.l;
 let s=`<rect x="-5" y="-5" width="110" height="150" fill="${L?K:f}"/>`;
 s+=rays(52,50,30,118,L?30:22,L?f:dk,L?.5:.36);
 s+=ci(52,50,37,L?f:K)+ci(52,50,33.5,L?h:B);
 s+=g('translate(22.5 20.5) scale(.59)',CA[id](K));
 return uri(100,140,s,B,1.2)});
const figurUri=(s,v)=>figUri(s,v);
const PIP={7:[26,64,102],8:[26,64,102],9:[22,49,76,103],10:[22,49,76,103]};
const blatt=(s,v)=>{let o='';
 if(v==14)return rays(56,72,30,46,30,SUIT[s].c,.5)+g('translate(24 40) scale(.64)',cut(SH[s],SUIT[s].c,9));
 for(const y of PIP[v])o+=sym(s,45,y,21,y>64)+sym(s,77,y,21,y>64);
 if(v<9)o+=sym(s,61,45,21);if(v==8)o+=sym(s,61,83,21,1);if(v==9)o+=sym(s,61,62.5,21);if(v==10)o+=sym(s,61,35.5,21)+sym(s,61,89.5,21,1);return o};
const cardUri=id=>{if(SPEC[id])return spezUri(id);const s=+id[0],v=+id.slice(1);return v>10&&v<14?figurUri(s,v):ca('c'+id,()=>uri(100,140,blatt(s,v),B,1.1))};
const rueckUri=()=>ca('rueck',()=>uri(100,140,figRueck(),R,1.1));
const CR='<svg class="riss" viewBox="0 0 50 70"><path d="M50 14L36 22L40 30L24 36L29 46L12 56L14 70M36 22L25 14L27 0M24 36L8 31L0 35" fill="none" stroke="#150c10" stroke-width="1.7"/></svg>';
const wirk=d=>`<span class="wk" style="--wz:${wirkBreite(d)}"><b${d.g[0].length>3?` class="lg${d.g[0].length>5?' xl':''}"`:''}>${d.g[0]}</b>${d.g[1]?` <i>${d.g[1]}</i>`:''}${d.g[2]?`<small>${d.g[2]}</small>`:''}</span>`;
// Eine Karte als HTML. tag button oder div, x = weitere Attribute
const card=(c,tag='button',x='')=>{const d=def(c),st=stage(c),sp=!!d.n;
 return`<${tag} class="card s${c.fest?'0 fest':st}${sp?` sp a-${d.a}`:' blatt'}${d.st?' st-'+d.st:''}${c.wach?' wach':''}${d.st==4?' leg':''}${d.w?' jo':''}${c.tot?' untot':''}${c.ed?' ed ed-'+c.ed:''}" style="--c:${SUIT[d.s].c}" ${x} aria-label="${nm(d)}${sp?', '+d.t:''}, ${c.tot?'untot':c.fest?'unzerbrechlich':c.k+' Kerben'}"><img src="${cardUri(c.id)}" alt="" draggable="false"><span class="ecke"><b>${RK(d.v)}</b>${d.w?'':`<em style="background-image:url(&quot;${suitUri(d.s)}&quot;)"></em>`}</span>${sp?wirk(d):`<span class="ecke u"><b>${RK(d.v)}</b>${d.v<11?'':`<em style="background-image:url(&quot;${suitUri(d.s)}&quot;)"></em>`}</span>`}<span class="kb">${'<i></i>'.repeat(Math.min(3,c.k))}</span>${st>1&&!c.fest?CR:''}${c.tot?`<i class="tt"></i><b class="tm5">+${UNTOT_M}<small>Multi</small></b>`:''}${d.st>1||c.ed?'<q><i></i></q>':''}</${tag}>`};
const rueck=(tag,x,q)=>`<${tag} class="card back g${q}" ${x} style="background-image:url(&quot;${rueckUri()}&quot;)" aria-label="Verdeckte Karte, antippen zum Umdrehen"></${tag}>`;
const tal=r=>`<span class="tal"><img src="${relUri(r)}" alt=""></span>`;

// ===== Kleine Marken für Wirkungen =====
const ico={b:'M50 5L90 18C92 58 78 82 50 96C22 82 8 58 10 18Z',h:SH[3],c:'M50 6A44 44 0 1 0 50.1 6ZM50 28L72 50L50 72L28 50Z',w:'M8 34L58 34L58 14L94 46L58 76L58 58L8 58Z',l:SH[3]};
const icon=k=>`<svg viewBox="0 0 100 100" aria-hidden="true"><path d="${ico[k]}" fill="currentColor" fill-rule="evenodd"/></svg>`;
const kerbchen=n=>n>1?`<i class="tst" aria-hidden="true">${'<s></s>'.repeat(n)}</i>`:'';
const talImg=(r,n)=>`<span class="tal tm tm-${n}"><img src="${relUri(r)}" alt="">${kerbchen(n)}</span>`;
const zahl=n=>String(Math.round(n*100)/100).replace('.',',');
const marke=(k,t,tt='')=>`<span class="mk mk-${k}"${tt?` title="${tt}"`:''}>${ico[k]?icon(k):''}${t}</span>`;
// Beitrag einer Karte: Schritte mit gleichem i zusammenfassen
function beitrag(q,cs,S){
 return cs.map((c,i)=>{const o={p:0,m:0,x:1,xz:0,b:0,h:0,c:0,w:0,l:0};
  q.steps.filter(s=>s.i===i).forEach(s=>{for(const k of['p','m','b','h','c','w','l'])o[k]+=s[k]||0;if(s.x){o.x*=s.x;o.xz=s.xz}if(s.vage)o.vage=1;if(s.t)o.t=s.t});
  if(c.id=='gold')o.c+=Math.min(25,Math.floor(Math.max(0,q.dmg-S.f.arm)/100));
  const k=kerbung(c,cs,S);o.bruch=k.bruch;o.neu=k.neu;o.wach=k.wach;return o})}
// Multi in einer Marke, Punkte in einer, dann der Rest.
const marken=o=>[(o.m||o.x>1||o.r&&!o.p)&&marke('m',[o.m||o.r&&!(o.x>1)?'+'+zahl(o.m||0):'',o.x>1?(o.vage?'×?':'×'+zahl(o.xz||o.x)):''].filter(Boolean).join(' '),'Multi'),(o.p||!(o.m||o.x>1||o.b||o.h||o.r||o.u))&&marke('p','+'+(o.p||0),'Punkte'),o.t&&marke('t',o.t),[o.b&&o.b<900&&marke('b',o.b,'Schutz'),o.h&&marke('h','+'+o.h,'Heilung'),o.c&&marke('c',(o.c<0?'−':'+')+Math.abs(o.c),'Münzen'),o.w&&marke('w','+'+o.w,'Tausch'),o.l&&marke('l','−'+o.l,'Leben')].filter(Boolean).join('')].filter(Boolean);
// Riss über einer gewählten Karte, die beim Ausspielen zerbricht
const BRUCH='<svg class="bruchlinie" viewBox="0 0 50 70"><path pathLength="1" d="M31 -2L25 9L33 18L22 29L30 39L19 50L26 59L20 72"/><path pathLength="1" d="M33 18L43 22L52 19M22 29L10 26L-2 32M30 39L41 46L52 45M19 50L9 54L-2 51"/></svg>';
const schicksal=o=>o.bruch?marke('z','bricht'):o.wach?marke('z','erwacht'):o.neu?marke('z','wird neu'):'';

// ===== Großansicht =====
const zeile=(k,t,x,haupt)=>`<li${haupt?' class="haupt"':''}>${marke(k,t)}<span>${x}</span></li>`;
const WERT=v=>v>98?'Zählt 11 Punkte':v>13?'Das Ass zählt 11 Punkte':v>10?`${RN[v]} zählt 10 Punkte`:`Zählt ${v} Punkte`;
function erklaer(c){
 const d=def(c),l=[],k=c.k;
 if(d.n)l.push(zeile(d.a,d.g[0]+(d.g[1]?' '+d.g[1]:''),d.t,1));
 if(!d.w){
  l.push(zeile('p','+'+PT(d.v),WERT(d.v)));
  l.push([zeile('p','+5','Pik macht mehr Schaden'),zeile('b','3','Kreuz schützt vor dem nächsten Angriff'),zeile('c','+1','Karo bringt eine Münze'),zeile('h','+2','Herz heilt dich')][d.s])}
 if(SPEC[c.id]?.erbe)l.push(erbZeile(SPEC[c.id].erbe));
 if(c.wm)l.push(zeile('m','+'+c.wm,'Schon gewachsen, das bleibt'));
 if(c.ed)l.push(zeile(c.ed=='g'?'p':'m',{g:'+20',b:'+4',s:'×1,4'}[c.ed],`Folie ${ED[c.ed][0]}: ${ED[c.ed][1]}`));
 if(c.pl)l.push(zeile('m','+'+4*c.pl,'Schon wiedergeboren, das bleibt'));
 if(SPEC[c.id]?.wach)l.push(wachZeile(c));
 if(c.tot)l.push(zeile('m','+'+UNTOT_M,'Untot: +'+UNTOT_M+' Multi, bekommt keine Kerben und zerbricht nie',1),zeile('l','−'+BISS,'Bleibt sie nach dem Angriff auf deiner Hand liegen, beißt sie dich'));
 else if(c.fest)l.push(zeile('p','+'+5*k,'Drei Kerben, die bleiben'),zeile('b','Fest','Unzerbrechlich. Bekommt keine Kerben, zerbricht nie. Kein Letzter Schlag'));
 else if(k>1&&schlaeft(c))l.push(zeile('z','×2','Beim nächsten Ausspielen: Multi ×2, dann erwacht sie'));
 else if(k&&schlaeft(c))l.push(zeile('p','+'+5*k,'Eine Kerbe'));
 else if(k==3)l.push(zeile('z','×2','Letzter Schlag: Multi ×2, dann zerbricht sie. Zwei solche Karten im selben Zug geben ×3, drei ×4'));
 else if(k)l.push(zeile('p','+'+5*k,`${k} ${k>1?'Kerben':'Kerbe'}. Beim 4. Mal schlägt sie doppelt zu und zerbricht`));
 return l.join('')}
const kerbLeiste=c=>c.fest||c.tot?'':`<div class="kl" role="img" aria-label="${c.k} von 4 Kerben">${[0,1,2,3].map(i=>`<i class="${i<c.k?'v':''}${i==3?' e':''}"></i>`).join('')}<span>${c.k?c.k+' von 4 Kerben':'Noch keine Kerbe'}</span></div>`;
let GR=null;
// l = Liste aus {c:Karte} oder {r:Talisman} (dazu optional zu:1 = gesperrt), i = Start,
// o = {knopf:(eintrag,i)=>Text oder '', tu:(eintrag,i)}
function gross(l,i=0,o={}){
 const G=document.querySelector('#gross'),e=l[i];GR={l,i,o};ton&&sfx('karte');if(e.c&&e.zu&&raetselhaft(e.c.id))return raetselGross(G,l);
 const T=e.zu?'Noch gesperrt':e.r?REL[e.r].n:nm(def(e.c)),d=e.c&&def(e.c);
 const unter=e.r?(e.zu?'':REL[e.r].erbe?'Geerbt, wirkt den ganzen Lauf':`Talisman${e.st?`, Stufe ${ROEM[e.st]}`:''}, wirkt den ganzen Lauf`):d.n?`${stufeMarke(d.st)}${e.zu?'':` ${ART[d.a]}${d.w?'':` · ${SUIT[d.s].n}${d.v>98?'':' '+(RN[d.v]||d.v)}`}`}`:'';
 const kn=e.zu?'':o.knopf?.(e,i)||'';
 G.innerHTML=`<div class="gin"><div class="gk ${e.zu?'lock':''}">${e.r?talImg(e.r,e.st||1):card(e.c,'div')}</div><div class="gt"><h2>${T}</h2>${unter?`<p class="gu">${unter}</p>`:''}${e.zu?'<p class="gu">Steckt in den Packs.</p>':e.r?TST[e.r]?`<ul class="stufen">${TST[e.r].map((t,i)=>`<li class="${i+1==(e.st||1)?'jetzt':''}"><b>${ROEM[i+1]}</b><span>${t[2]}</span></li>`).join('')}</ul>`:`<ul><li class="haupt"><span>${REL[e.r].t}</span></li></ul>`:`<ul>${erklaer(e.c)}</ul>${kerbLeiste(e.c)}`}<div class="gb">${l.length>1?'<button class="dark pf" data-a="gprev" aria-label="Vorige Karte">‹</button>':''}${kn?`<button class="red" data-a="gtu">${kn}</button>`:''}<button class="${kn?'dark':'red'}" data-a="gzu">${kn?'Zurück':'Schließen'}</button>${l.length>1?'<button class="dark pf" data-a="gnext" aria-label="Nächste Karte">›</button>':''}</div></div></div>`;
 G.hidden=false}
const grossZu=()=>{document.querySelector('#gross').hidden=true;GR=null};
const grossDreh=n=>{if(GR)gross(GR.l,(GR.i+n+GR.l.length)%GR.l.length,GR.o)};
