// ===== Regeln (ohne Oberfläche) =====
const SUIT=[{n:'Pik',c:'#150c10',t:'+5 Punkte'},{n:'Kreuz',c:'#150c10',t:'3 Schutz'},{n:'Karo',c:'#b81f2c',t:'+1 Münze'},{n:'Herz',c:'#b81f2c',t:'heilt 2'}];
const RN={11:'Bube',12:'Dame',13:'König',14:'Ass'},RK=v=>v>14?'★':v>10?RN[v][0]:v,PT=v=>v>13?11:Math.min(v,10);
const COMBO={einzel:['Höchste Karte',5,1,'irgendwas','A'],paar:['Paar',10,2,'2 gleiche','K K'],zwei:['Zwei Paare',20,3,'2 + 2 gleiche','K K 9 9'],drill:['Drilling',30,3,'3 gleiche','D D D'],folge:['Straße',35,4,'5 in Reihe','7 8 9 10 B'],sippe:['Flush',40,4,'5 mal gleiche Farbe','♥ ♥ ♥ ♥ ♥'],full:['Full House',45,5,'3 + 2 gleiche','A A A 8 8'],vier:['Vierling',60,7,'4 gleiche','B B B B'],blut:['Straight Flush',100,9,'Straße in einer Farbe','♠ 7 8 9 10 B']};
// a = Art (p Punkte, m Multi, s Schutz/Heilung, t Trick), g = [groß, Einheit, Bedingung] auf der Karte, t = Erklärung
const ART={p:'Punkte',m:'Multi',s:'Schutz und Heilung',t:'Trick'};
const SPEC={
 rabe:{n:'Rabe',s:0,v:7,a:'p',g:['+3','Punkte','je Ablage'],t:'+3 Punkte für jede Karte im Ablagestapel'},
 graeber:{n:'Totengräber',s:1,v:8,a:'m',g:['+2','Multi','je Bruch'],t:'+2 Multi für jede Karte, die dir schon zerbrochen ist'},
 kohle:{n:'Kohlebecken',s:2,v:9,a:'m',g:['+4','Multi',''],t:'+4 Multi'},
 eule:{n:'Eule',s:3,v:10,a:'t',g:['+1','Tausch',''],t:'Du darfst in diesem Kampf einmal mehr tauschen'},
 wolf:{n:'Wolf',s:0,v:11,a:'p',g:['+30','Punkte','Gegner unter ½'],t:'+30 Punkte, wenn der Gegner weniger als die Hälfte seines Lebens hat'},
 sarg:{n:'Sargdeckel',s:1,v:9,a:'s',g:['×2','Schutz',''],t:'Verdoppelt den Schutz dieses Zugs'},
 hexe:{n:'Hexe',s:2,v:12,u:1,a:'t',g:['Jede','Farbe',''],t:'Zählt als jede Farbe, zum Beispiel für einen Flush'},
 doppel:{n:'Doppelgänger',s:3,v:11,u:1,a:'t',g:['Kopie','','Wert davor'],t:'Übernimmt den Wert der Karte, die du davor gewählt hast'},
 blutmond:{n:'Blutmond',s:3,v:9,u:1,a:'s',g:['+8','Leben',''],t:'Heilt 8 Leben zusätzlich'},
 drache:{n:'Drache',s:2,v:14,u:1,a:'m',g:['+4','Multi','je Kerbe'],t:'+4 Multi für jede Kerbe auf dieser Karte'},
 scheiter:{n:'Scheiterhaufen',s:2,v:10,u:1,a:'m',g:['×2','Multi','2 Kerben'],t:'Multi ×2, bekommt dafür zwei Kerben statt einer'},
 koenig:{n:'Knochenkönig',s:1,v:13,u:1,a:'p',g:['Schutz','','= Punkte'],t:'Der Schutz dieses Zugs zählt auch als Punkte'},
 uhr:{n:'Uhrmacher',s:3,v:8,u:1,a:'t',g:['0','Kerben','für alle'],t:'In diesem Zug bekommt keine Karte eine Kerbe'},
 galgen:{n:'Galgenvogel',s:0,v:8,u:1,a:'m',g:['×10','Multi','ganz allein'],t:'Multi ×10, wenn du nur diese eine Karte spielst'},
 henker:{n:'Henker',s:0,v:12,u:1,a:'m',g:['×2','Multi','Gegner unter ½'],t:'Multi ×2, wenn der Gegner weniger als die Hälfte seines Lebens hat'},
 tod:{n:'Tod',s:1,v:14,u:1,a:'m',g:['×4','Multi','zerbricht'],t:'Multi ×4, zerbricht aber sofort'},
 blitz:{n:'Blitzschlag',s:0,v:10,l:1,a:'m',g:['×1–5','Multi','Glück'],t:'Multi ×1 bis ×5, reines Glück'},
 narr:{n:'Der Narr',s:3,v:11,l:1,a:'t',g:['Echo','','Karte davor'],t:'Wiederholt alles, was die Karte davor gebracht hat'},
 gold:{n:'Goldhirsch',s:2,v:13,l:1,a:'t',g:['+1','Münze','je 100 Schaden'],t:'1 Münze für je 100 Schaden, höchstens 25'},
 phoenix:{n:'Phönix',s:3,v:14,l:1,a:'m',g:['+4','Multi','statt Bruch'],t:'Zerbricht nie: Sie wird wieder neu und hat für immer +4 Multi mehr'},
 sonne:{n:'Schwarze Sonne',s:0,v:14,l:1,a:'m',g:['×3','Multi','−5 Leben'],t:'Multi ×3, kostet dich 5 Leben'},
 weber:{n:'Schicksalsweberin',s:3,v:12,l:1,u:1,a:'t',g:['Heil','','andere Karten'],t:'Nimmt allen anderen Karten im Zug ihre Kerben ab'},
 eibe:{n:'Weltenbaum',s:1,v:13,l:1,u:1,a:'m',g:['+2','Multi','je Kerbe im Zug'],t:'+2 Multi für jede Kerbe auf allen Karten im Zug'},
 fresser:{n:'Weltenwolf',s:0,v:13,l:1,u:1,a:'m',g:['×2','Multi','je Opfer'],t:'Zerbricht alle anderen Karten im Zug, jede davon gibt Multi ×2'},
 joker:{n:'Joker',s:0,v:99,l:1,w:1,a:'m',g:['+4','Multi','jede Karte'],t:'Ist jede Karte, die du gerade brauchst. Dazu +4 Multi'}};
const POOL=Object.keys(SPEC).filter(k=>!SPEC[k].w);
const ED={g:['Grünspan','+20 Punkte'],b:['Blutdruck','+4 Multi'],s:['Silberstich','Multi ×1,4']};
const REL={
 pfote:{n:'Hasenpfote',t:'Paar und Zwei Paare: +4 Multi'},
 nagel:{n:'Sargnagel',t:'Dein erster Zug im Kampf: Multi ×2'},
 kraehe:{n:'Krähenfuß',t:'Jedes Pik gibt +1 Multi'},
 kerze:{n:'Totenkerze',t:'Jedes Herz gibt +8 Punkte'},
 baum:{n:'Alte Wurzel',t:'Jede Kerbe gibt +1 Multi'},
 muenze:{n:'Fährgeld',t:'+10 Münzen nach jedem Kampf'},
 stuhl:{n:'Leerer Stuhl',t:'Höchstens 3 Karten im Zug: +4 Multi'},
 sand:{n:'Sanduhr',t:'+2 Tausche pro Kampf'},
 spiegel:{n:'Scherbenspiegel',u:1,t:'Straßen brauchen nur 4 Karten'},
 band:{n:'Rotes Band',u:1,t:'Flushs brauchen nur 4 Karten'},
 wuerfel:{n:'Knochenwürfel',u:1,t:'+0 bis +10 Multi, jedes Mal neu'},
 schaedel:{n:'Ahnenschädel',u:1,t:'+1 Multi je zerbrochene Karte, immer'}};
// ===== Talismane in drei Stufen, gelten für den Lauf (S.rl). Stufe 3 kann meist etwas Neues, nicht nur mehr =====
// Kennung: je Stufe [Wirkung groß, Bedingung, ganzer Satz]. Geerbte Talismane (erb_*) haben keine Stufen
const TST={
 pfote:[['+4 Multi','bei Paar und Zwei Paaren','Paar und Zwei Paare: +4 Multi'],['+7 Multi','bei Paar und Zwei Paaren','Paar und Zwei Paare: +7 Multi'],['+10 Multi','auch beim Drilling','Paar, Zwei Paare und Drilling: +10 Multi']],
 nagel:[['×2 Multi','im ersten Zug jedes Kampfs','Dein erster Zug im Kampf: Multi ×2'],['×2,5 Multi','im ersten Zug jedes Kampfs','Dein erster Zug im Kampf: Multi ×2,5'],['×2,5 Multi','in den ersten zwei Zügen','Deine ersten zwei Züge im Kampf: Multi ×2,5']],
 kraehe:[['+1 Multi','je Pik','Jedes Pik gibt +1 Multi'],['+2 Multi','je Pik','Jedes Pik gibt +2 Multi'],['+2 Multi','je Pik und je Kreuz','Jedes Pik und jedes Kreuz gibt +2 Multi']],
 kerze:[['+8 Punkte','je Herz','Jedes Herz gibt +8 Punkte'],['+16 Punkte','je Herz','Jedes Herz gibt +16 Punkte'],['+16 Punkte','je Herz und je Karo','Jedes Herz und jedes Karo gibt +16 Punkte']],
 baum:[['+1 Multi','je Kerbe','Jede Kerbe gibt +1 Multi'],['+1 Multi','und +5 Punkte je Kerbe','Jede Kerbe gibt +1 Multi und +5 Punkte'],['+2 Multi','und +5 Punkte je Kerbe','Jede Kerbe gibt +2 Multi und +5 Punkte']],
 muenze:[['+10 Münzen','nach jedem Kampf','+10 Münzen nach jedem Kampf'],['+16 Münzen','nach jedem Kampf','+16 Münzen nach jedem Kampf'],['+22 Münzen','und 5 Leben nach jedem Kampf','+22 Münzen und 5 Leben nach jedem Kampf']],
 stuhl:[['+4 Multi','bei höchstens 3 Karten','Höchstens 3 Karten im Zug: +4 Multi'],['+7 Multi','bei höchstens 3 Karten','Höchstens 3 Karten im Zug: +7 Multi'],['+9 Multi','bei höchstens 4 Karten','Höchstens 4 Karten im Zug: +9 Multi']],
 sand:[['+2 Tausche','in jedem Kampf','+2 Tausche pro Kampf'],['+3 Tausche','in jedem Kampf','+3 Tausche pro Kampf'],['+4 Tausche','und 2 Karten mehr im ersten Zug','+4 Tausche pro Kampf, im ersten Zug 2 Karten mehr auf der Hand']],
 spiegel:[['4 statt 5','Karten für eine Straße','Straßen brauchen nur 4 Karten'],['+30 Punkte','bei Straßen, 4 Karten reichen','Straßen brauchen nur 4 Karten und geben +30 Punkte'],['Mit Lücke','Straßen: 4 Karten, +30 Punkte, ein Wert darf fehlen','Straßen brauchen nur 4 Karten, geben +30 Punkte, und ein Wert darf dazwischen fehlen']],
 band:[['4 statt 5','Karten für einen Flush','Flushs brauchen nur 4 Karten'],['+5 Multi','bei Flushs, 4 Karten reichen','Flushs brauchen nur 4 Karten und geben +5 Multi'],['3 statt 5','Karten für einen Flush, dazu +5 Multi','Flushs brauchen nur 3 Karten und geben +5 Multi']],
 wuerfel:[['+0 bis +10','Multi, jedes Mal neu','+0 bis +10 Multi, jedes Mal neu'],['+4 bis +12','Multi, jedes Mal neu','+4 bis +12 Multi, jedes Mal neu'],['+8 bis +16','Multi, jedes Mal neu','+8 bis +16 Multi, jedes Mal neu']],
 schaedel:[['+1 Multi','je zerbrochene Karte','+1 Multi je zerbrochene Karte, immer'],['+1 Multi','und +5 Punkte je zerbrochene Karte','+1 Multi und +5 Punkte je zerbrochene Karte, immer'],['+2 Multi','und +5 Punkte je zerbrochene Karte','+2 Multi und +5 Punkte je zerbrochene Karte, immer']]};
const ROEM=['','I','II','III'],TPREIS=[0,30,50]; // Preis beim Händler: auf Stufe II, auf Stufe III
// Stufe eines Talismans im Lauf, 0 = nicht dabei. Alte Spielstände ohne S.rl gelten als Stufe 1
const tst=(S,r)=>S.rel.includes(r)?S.rl?.[r]||1:0;
const relT=(r,n=1)=>TST[r]?TST[r][n-1][2]:REL[r].t;
const steigbar=S=>S.rel.filter(r=>TST[r]&&tst(S,r)<3);
const steigern=(S,r)=>{(S.rl??={})[r]=Math.min(3,tst(S,r)+1);return S.rl[r]};
const faehrgeld=S=>[0,10,16,22][tst(S,'muenze')];
const UNLOCK=['c:hexe','r:spiegel','c:doppel','c:blutmond','r:band','c:drache','c:scheiter','r:wuerfel','c:koenig','c:uhr','r:schaedel','c:galgen','c:henker','c:tod','c:weber','c:eibe','c:fresser'],STEP=40;
const FOE={
 kraehe:{n:'Galgenkrähe',h:.9,mv:[['a',7],['a',7],['a',11]]},
 wolf:{n:'Grauwolf',h:1,mv:[['a',6],['a',13],['a',8]]},
 scheuche:{n:'Vogelscheuche',h:1,q:'Paare richten nur halben Schaden an',mv:[['a',9],['d',.12],['a',12]]},
 licht:{n:'Irrlicht',h:.95,q:'Rote Karten geben keine Punkte',mv:[['a',8],['k',1],['a',12]]},
 kroete:{n:'Moorkröte',h:1.05,q:'Heilt sich jede dritte Runde',mv:[['a',8],['a',11],['h',.15]]},
 spinne:{n:'Die Spinnerin',h:1,q:'Webt jede Runde eine deiner Karten fest',mv:[['a',7],['a',10],['k',1]]},
 pest:{n:'Pestdoktor',h:.95,q:'Herz heilt dich hier nicht',mv:[['a',8],['k',2],['a',13]]},
 ratten:{n:'Rattenkönig',h:.95,q:'Klaut dir Münzen, wenn er trifft',mv:[['a',6],['a',6],['a',9]]},
 keiler:{n:'Keiler',h:1,q:'Wird jede Runde stärker',plus:3,mv:[['a',5]]},
 schlange:{n:'Kreuzotter',h:.95,q:'Ohne Schutz trifft sie dich doppelt',mv:[['a',6],['a',7],['a',8]]},
 fledermaus:{n:'Blutsauger',h:.95,q:'Trifft er dich, heilt er sich',mv:[['a',7],['a',9],['a',11]]},
 wurm:{n:'Grabwurm',h:1.05,q:'Frisst jede zweite Runde eine Handkarte',mv:[['a',8],['a',10]]},
 wurzel:{n:'Wurzelmann',h:.95,q:f=>`Treffer unter ${rinde(f)} prallen ab`,mv:[['a',8],['a',11],['a',9]]},
 glocke:{n:'Totenglocke',h:1,q:'Jeder dritte Schlag ist gewaltig',mv:[['a',4],['a',5],['a',21]]},
 braut:{n:'Galgenbraut',h:1.4,q:'Dieselbe Kombi zweimal nacheinander zählt nur halb',mv:[['a',11],['a',16],['h',.07]]},
 meiler:{n:'Glutmeiler',h:1.45,q:'Fünf Karten auf einmal kosten dich 5 Leben',mv:[['a',9],['a',14],['k',2]]},
 hirsch:{n:'Knochenhirsch',h:1.45,q:'Dein erster Zug richtet nur halben Schaden an',mv:[['a',10],['a',18],['h',.08]]},
 ritter:{n:'Hohler Ritter',h:1.45,q:'Panzert sich gegen den nächsten Treffer',mv:[['d',.16],['a',15],['a',11]]},
 boss:{n:'Der Holzfäller',h:1,q:'Schlägt mit deinen zerbrochenen Karten zu',mv:[['a',9]]}};
const rinde=f=>Math.round(f.max*.15/10)*10,foeText=f=>{const q=FOE[f.e].q;return typeof q=='function'?q(f):q||''};
const ROWHP=[700,1250,1900,2900,0,4600,0,21000];
const rnd=n=>Math.floor(Math.random()*n),pickR=a=>a[rnd(a.length)],shuf=a=>{for(let i=a.length;i>1;){const j=rnd(i--);[a[i],a[j]]=[a[j],a[i]]}return a};
const def=c=>c.wach&&SPEC[c.id]?.wach||SPEC[c.id]||{s:+c.id[0],v:+c.id.slice(1),n:'',t:SUIT[+c.id[0]].t},nm=d=>d.n||SUIT[d.s].n+' '+(RN[d.v]||d.v),VOLL=4;
const stage=c=>Math.min(3,c.k);
const unlocked=(meta,key)=>{if(SPEC[key.slice(2)]?.geheim)return!!meta.geheim?.includes(key.slice(2));const i=UNLOCK.indexOf(key);return i<0||meta.own.includes(key)};
let uid=1;const mk=x=>{const[id,ed]=x.split('|');return{u:uid++,id,ed,k:0,in:[]}};

function newRun(st){
 uid=1;const deck=[];for(let s=0;s<4;s++)for(let v=7;v<15;v++)deck.push(mk(s+(''+v).padStart(2,'0')));
 const T=[['k','k'],['k','e'],['s','k'],['k','x'],['r','s'],['k','e'],['r','s'],['b']];
 let weg=[];const neu=a=>{const b=a.filter(x=>!weg.includes(x)),f=pickR(b.length?b:a);weg.push(f);return f}; // kein Gegner doppelt im Lauf
 const map=T.map((r,i)=>shuf(r.slice()).map(t=>{let f=null;
  if(t=='k')f=neu(i<1?['kraehe','wolf','ratten','keiler']:['wolf','scheuche','licht','kroete','spinne','pest','ratten','keiler','schlange','fledermaus','wurm','wurzel','glocke']);
  if(t=='x')f=neu(['ritter','hirsch','braut','meiler']);if(t=='b')f='boss';return{t,f}}));
 return{ver:2,scr:'start',st,hp:60,max:60,gold:20,deck,rel:[],lv:{},spl:[0,0,0,0],broken:0,map,row:-1,col:0,path:[],best:0,wins:0}}

function values(cs){const o=[];cs.forEach((c,i)=>o.push(c.id=='doppel'&&i?o[i-1]:def(c).v));return o}
// Joker probiert alle Werte durch und nimmt den besten
function detect(cs,S){
 const v1=values(cs),v0=v1.filter(x=>x<99),j=v1.length-v0.length;if(!j)return detectV(cs,S,v0);
 let best='einzel';const wert=k=>{const[p,m]=comboBase(k,S);return p*m};
 const go=(n,a)=>{if(!n){const k=detectV(cs,S,a);if(wert(k)>wert(best))best=k;return}for(let x=7;x<15;x++)go(n-1,[...a,x])};
 go(Math.min(j,3),v0);return best}
function detectV(cs,S,v){
 const cnt={},have={einzel:1};v.forEach(x=>cnt[x]=(cnt[x]||0)+1);const m=Object.values(cnt).sort((a,b)=>b-a);
 if(m[0]>1)have.paar=1;if(m[1]>1)have.zwei=1;if(m[0]>2)have.drill=1;if(m[0]>2&&m[1]>1)have.full=1;if(m[0]>3)have.vier=1;
 const bl=tst(S,'band'),sp=tst(S,'spiegel'),fs=bl>2?3:bl?4:5,sn=sp?4:5,fn=Math.max(...[0,1,2,3].map(s=>cs.filter(c=>c.id=='hexe'||c.id=='joker'||def(c).s==s).length)),fl=fn>=fs;
 const u=Object.keys(cnt).map(Number).sort((a,b)=>a-b);let run=1,mx=1;for(let i=1;i<u.length;i++){run=u[i]==u[i-1]+1?run+1:1;mx=Math.max(mx,run)}
 if(sp>2&&u.some(a=>u.filter(x=>x>=a&&x<a+5).length>3))mx=Math.max(mx,4);
 if(fl)have.sippe=1;if(mx>=sn)have.folge=1;if(fl&&fn>3&&mx>=sn)have.blut=1;
 let b='einzel';for(const k in have){const f=x=>(COMBO[x][1]+10*(S.lv[x]||0))*(COMBO[x][2]+(S.lv[x]||0));if(f(k)>f(b))b=k}return b}
const comboBase=(k,S)=>[COMBO[k][1]+10*(S.lv[k]||0),COMBO[k][2]+(S.lv[k]||0)];

// vor = Vorschau: Zufall wird durch den Mittelwert ersetzt und in vage gemeldet.
// Jeder Schritt gehört zu Karte i oder Talisman r und trägt p Punkte, m Multi, x Faktor, b Schutz, h Heilung, c Münzen, w Tausch, l Leben weg.
function score(cs,S,vor){
 const f=S.f,k=detect(cs,S),has=r=>S.rel.includes(r),v=values(cs);
 let reif=0;let[P,M]=comboBase(k,S),bl=f.rest||0,heal=0,self=0,swaps=0,coin=0,vage=false;const steps=[];
 const half=f.hp<f.max/2,step=o=>{P+=o.p||0;M+=o.m||0;if(o.x)M*=o.x;M=Math.round(M*10)/10;steps.push({...o,P,M})};
 const q={cs,S,f,k,v,half,steps,vor,rest:f.hand.filter(u=>!cs.some(c=>c.u==u)).map(u=>byU(S,u)).filter(Boolean),vage:()=>{vage=true}};
 cs.forEach((c,i)=>{const d=def(c),o={i,p:f.e=='licht'&&d.s>1||f.e=='ahnfrau'&&!c.k&&!c.tot?0:PT(v[i]),m:4*(c.pl||0),b:0,h:0,c:0,w:0,l:0};let x=1;
  if(d.w)o.m+=4;else{if(d.s==0)o.p+=5;if(d.s==1)o.b+=3;if(d.s==2)o.c++;if(d.s==3&&f.e!='pest')o.h+=2}
  o.p+=5*c.k;const bm=tst(S,'baum');if(bm){o.m+=(bm>2?2:1)*c.k;if(bm>1)o.p+=5*c.k}
  // Letzter Schlag zählt hoch: die erste reife Karte ×2, mit der zweiten ×3 und so weiter. zeig = Faktor, der auf der Karte steht
  let zeig=1;if(c.k>=VOLL-(schlaeft(c)?2:1)&&!c.fest){x*=(reif+2)/(reif+1);reif++;zeig=(reif+1)/x}
  const kr=tst(S,'kraehe'),kz=tst(S,'kerze');if(kr&&!d.w&&(d.s==0||kr>2&&d.s==1))o.m+=kr>1?2:1;if(kz&&!d.w&&(d.s==3||kz>2&&d.s==2))o.p+=kz>1?16:8;
  if(c.ed=='g')o.p+=20;if(c.ed=='b')o.m+=4;if(c.ed=='s')x*=1.4;
  switch(c.id){
   case'blitz':x*=vor?3:1+rnd(5);vage=true;if(vor)o.vage=1;break;
   case'narr':if(i&&steps[i-1]){const q=steps[i-1];o.p+=q.p||0;o.m+=q.m||0;x*=q.x||1}break;
   case'sonne':x*=3;o.l+=5;break;
   case'eibe':o.m+=2*cs.reduce((a,b)=>a+b.k,0);break;
   case'fresser':x*=2**(cs.length-1);break;
   case'rabe':o.p+=3*f.disc.length;break;
   case'graeber':o.m+=2*S.broken;break;
   case'kohle':o.m+=4;break;
   case'eule':o.w++;break;
   case'wolf':if(half)o.p+=30;break;
   case'blutmond':if(f.e!='pest')o.h+=8;break;
   case'drache':o.m+=4*c.k;break;
   case'scheiter':x*=2;break;
   case'galgen':if(cs.length==1)x*=10;break;
   case'henker':if(half)x*=2;break;
   case'tod':x*=4;break;
   default:x*=wirkZug(o,{...q,c,i})}
  bl+=o.b;heal+=o.h;coin+=o.c;swaps+=o.w;self+=o.l;
  if(x>1){o.x=x;o.xz=Math.round(x*zeig*100)/100}step(o)});
 wirkHand(q,o=>{bl+=o.b;heal+=o.h;step(o)});
 const si=cs.findIndex(c=>c.id=='sarg');if(si>=0){steps[si].b+=bl;bl*=2}
 const ki=cs.findIndex(c=>c.id=='koenig');if(ki>=0&&bl)step({i:ki,p:bl});
 const pf=tst(S,'pfote');if(pf&&(k=='paar'||k=='zwei'||pf>2&&k=='drill'))step({r:'pfote',m:[0,4,7,10][pf]});
 if(tst(S,'spiegel')>1&&(k=='folge'||k=='blut'))step({r:'spiegel',p:30});
 if(tst(S,'band')>1&&(k=='sippe'||k=='blut'))step({r:'band',m:5});
 const st=tst(S,'stuhl');if(st&&cs.length<(st>2?5:4))step({r:'stuhl',m:[0,4,7,9][st]});
 if(has('schaedel')&&S.broken){const n=tst(S,'schaedel');step({r:'schaedel',m:(n>2?2:1)*S.broken,...(n>1?{p:5*S.broken}:{})})}
 if(has('wuerfel')){vage=true;const n=tst(S,'wuerfel'),a=[0,0,4,8][n],z=n>1?8:10;step({r:'wuerfel',m:vor?a+z/2:a+rnd(z+1),vage:vor?1:0})}
 const na=tst(S,'nagel');if(na&&f.turn<(na>2?2:1))step({r:'nagel',x:na>1?2.5:2});
 wirkEnde(q,step);
 const keule=cs.some(c=>c.id=='keule');let dmg=Math.round(P*M)+nachhall(cs,f),halb=f.e=='speier'&&cs.length<4||f.e=='scheuche'&&(k=='paar'||k=='zwei')||f.e=='hirsch'&&f.turn==0||f.e=='braut'&&cs.length>0&&k==f.lk;if(keule)halb=false;if(halb)dmg=Math.round(dmg/2);
 const prall=!keule&&f.e=='wurzel'&&dmg<rinde(f);if(prall)dmg=0;
 if(f.e=='meiler'&&cs.length>4)self+=5;
 return{k,P,M,dmg,bl,heal,self,swaps,coin,steps,vage,halb,prall}}

const hpMul=S=>1+.3*(S.st-1);
function startFight(S,n,row){
 const e=FOE[n.f],h=Math.round((n.f=='boss'?ROWHP[7]:ROWHP[row]*e.h)*hpMul(S)/10)*10;
 S.f={e:n.f,t:n.t,hp:h,max:h,arm:0,turn:0,bl:0,swaps:3+[0,2,3,4][tst(S,'sand')],mehr:tst(S,'sand')>2?2:0,hand:[],draw:shuf(S.deck.map(c=>c.u)),disc:[]};S.scr='fight';fill(S)}
function fill(S){
 const f=S.f;while(f.hand.length<8+(f.mehr||0)){if(!f.draw.length){if(!f.disc.length)break;f.draw=shuf(f.disc);f.disc=[]}f.hand.push(f.draw.pop())}
 if(!f.hand.includes(f.web))f.web=0;if(f.e=='spinne'&&f.wt!=f.turn&&f.hand.length>5){f.wt=f.turn;f.web=pickR(f.hand)}}
const PACK={holz:{n:'Holzpack',p:40,c:3,t:'3 Karten, mindestens eine neu'},eisen:{n:'Eisenpack',p:100,c:5,t:'5 Karten, mindestens zwei neu'},blut:{n:'Blutpack',p:180,c:4,t:'4 Karten, eine davon sicher legendär'}};
// Doppelte Karten zerspringen zu Spänen, seltene geben mehr. Nichts davon macht künftige Läufe stärker.
const SPAENE=k=>[0,5,8,16,40,100,100,60][SPEC[k]?.st||1];
function rollPack(meta,ty){
 const P=PACK[ty],out=[],isL=k=>k[0]=='c'&&SPEC[k.slice(2)].l;
 for(let i=0;i<P.c;i++){
  const lock=UNLOCK.filter(k=>!meta.own.includes(k)),leg=ty=='blut'&&i==P.c-1;let key;
  if(leg){const l=lock.filter(isL);key=l.length?pickR(l):'c:'+pickR(POOL.filter(k=>SPEC[k].l))}
  else{const n=lock.filter(k=>!isL(k)||Math.random()<.35),force=i<(ty=='eisen'?2:1);
   if(lock.length&&(force||Math.random()<.3))key=pickR(n.length?n:lock);
   else{const ok=POOL.filter(k=>unlocked(meta,'c:'+k)&&!out.some(o=>o.key=='c:'+k)&&(!SPEC[k].l||Math.random()<.25));key='c:'+pickR(ok)}}
  const o={key};
  if(lock.includes(key)){o.neu=1;meta.own.push(key)}
  else meta.sp+=o.sp=SPAENE(key.slice(2))
  out.push(o)}
 return ty=='blut'?out:shuf(out)}
function tutRun(){
 const S=newRun(1);S.tut=1;S.scr='fight';S.f={e:'kraehe',t:'k',hp:600,max:600,arm:0,turn:0,bl:0,swaps:3,hand:[],draw:[],disc:[]};
 const u=x=>S.deck.find(c=>c.id==x).u;
 S.f.hand=['013','213','307','109','014','010','008','012'].map(u);S.f.draw=['107','208','311','110','312','007','111','209'].map(u);
 byU(S,u('014')).k=3;byU(S,u('010')).k=1;return S}
const byU=(S,u)=>S.deck.find(c=>c.u==u);
// ===== Die Hälfte des Holzfällers: alle Karten, die in diesem Gebiet zerbrochen sind (S.grave) =====
const HIEB={einzel:6,paar:10,zwei:13,drill:16,folge:20,sippe:20,full:24,vier:30,blut:40};
// Beste Kombi aus beliebig vielen Karten-IDs. Joker sind jede Karte, die Hexe ist jede Farbe
function besteKombi(ids){
 if(!ids.length)return'';const j=ids.filter(x=>x=='joker').length,r=ids.filter(x=>x!='joker').map(id=>({x:id=='hexe',...def({id})})),n=[...Array(15)].map((_,v)=>r.filter(d=>d.v==v).length),m=n.slice().sort((a,b)=>b-a);
 const reihe=q=>[7,8,9,10].some(a=>[0,1,2,3,4].filter(i=>!q.some(d=>d.v==a+i)).length<=j),farbe=[0,1,2,3].map(s=>r.filter(d=>d.x||d.s==s));
 if(ids.length>4&&farbe.some(q=>reihe(q)))return'blut';if(m[0]+j>3)return'vier';
 if(ids.length>4&&Math.max(0,3-m[0])+Math.max(0,2-m[1])<=j)return'full';if(farbe.some(q=>q.length+j>4))return'sippe';if(ids.length>4&&reihe(r))return'folge';
 if(m[0]+j>2)return'drill';if(ids.length>3&&m[0]>1&&m[1]>1)return'zwei';return m[0]+j>1?'paar':'einzel'}
// Die wenigsten Karten, die diese Kombi schon ergeben
function kombiKarten(ids,k){
 const n=ids.length;let b=ids.slice(0,5);if(!k)return[];if(k=='einzel')return[ids.slice().sort((a,b)=>def({id:b}).v-def({id:a}).v)[0]];
 for(let m=1,g=6;m<1<<n;m++){const a=ids.filter((_,i)=>m>>i&1);if(a.length<g&&besteKombi(a)==k){g=a.length;b=a}}return b}
// Einmal je Zug zieht er 8 seiner Karten und spielt die beste Kombi daraus. Ohne Karten nimmt er die Faust
function bossZug(S){
 const f=S.f;if(f.bz?.t!==f.turn){const g=shuf((S.grave||[]).slice()).slice(0,8),k=besteKombi(g);f.bz={t:f.turn,k,ids:kombiKarten(g,k)}}
 const z=(1+.12*(S.st-1))*(f.turn>5?1+.25*(f.turn-5):1);return{t:'a',v:Math.round((f.bz.k?HIEB[f.bz.k]:9+3*f.turn)*z),k:f.bz.k,ids:f.bz.ids}}
// Opfer nach dem Kampf: zerbricht ohne Letzten Schlag, zählt fürs Kerbholz und geht an den Holzfäller
// Härten: nach dem Harten Kampf wird eine reife Skatkarte unzerbrechlich (c.fest). Einmal pro Gebiet
const haertbar=c=>!SPEC[c.id]&&c.k==VOLL-1&&!c.fest;
const haerten=(S,c)=>{c.fest=1;S.gehaertet=1};
function opfern(S,c){
 S.deck=S.deck.filter(x=>x!==c);S.broken++;(S.grave??=[]).push(c.id);S.holz=(S.holz||0)+1;if(S.holz<3)return 0;S.holz-=3;S.deck.push(mk('joker'));return 1}
function intent(S){
 if(S.f.e=='boss')return bossZug(S);
 const f=S.f,m=FOE[f.e].mv,[t,v]=m[f.turn%m.length],z=(S.tut?1:1.35)*(1+.12*(S.st-1))*(f.turn>5?1+.25*(f.turn-5):1);
 return{t,v:t=='a'?Math.round((v+(FOE[f.e].plus||0)*f.turn)*z):t=='k'?v:Math.round(f.max*v)}}
// Was passiert mit Karte c, wenn cs gespielt wird? k neue Kerben, bruch, neu (Phönix)
function kerbung(c,cs,S){
 if(c.fest)return{k:c.k,neu:0,bruch:false};
 const f=S.f,no=cs.some(x=>x.id=='uhr'),dbl=f.e=='boss'&&f.hp<f.max/2;let k=c.k,neu=0;
 if(!no)k+=(c.id=='scheiter'?2:1)*(dbl?2:1);if(cs.some(x=>x.id=='weber')&&c.id!='weber')k=0;
 if(c.id=='phoenix'&&k>=VOLL){k=0;neu=1}
 return{k,neu,bruch:k>=VOLL||c.id=='tod'||cs.some(x=>x.id=='fresser')&&c.id!='fresser'}}
function applyPlay(S,cs,r){
 const f=S.f,kb=cs.map(c=>kerbung(c,cs,S)),net=Math.max(0,r.dmg-f.arm),br=[];
 if(cs.length)f.lk=r.k;f.arm=0;f.hp=Math.max(0,f.hp-net);f.bl=r.bl;S.gold+=r.coin;f.swaps+=r.swaps;S.hp=Math.max(1,Math.min(S.max,S.hp+r.heal)-r.self);S.best=Math.max(S.best,r.dmg);
 if(cs.some(c=>c.id=='gold'))S.gold+=Math.min(25,Math.floor(net/100));
 cs.forEach((c,i)=>{f.hand=f.hand.filter(u=>u!=c.u);c.k=kb[i].k;if(kb[i].neu)c.pl=(c.pl||0)+1;
  if(kb[i].bruch){br.push(c.u);S.broken++;(S.grave??=[]).push(c.id);S.deck=S.deck.filter(x=>x!==c)}else f.disc.push(c.u)});
 S.holz=(S.holz||0)+br.length;let jk=0;while(S.holz>=3){S.holz-=3;jk++;const c=mk('joker');S.deck.push(c);f.hand.push(c.u)}
 return{net,br,jk}}
function foeAct(S){
 const f=S.f,i=intent(S),o={...i};
 if(i.t=='a'){o.d=Math.max(0,i.v*(f.e=='schlange'&&!f.bl?2:1)-f.bl);S.hp=Math.max(0,S.hp-o.d);
  if(f.e=='ratten'&&o.d){o.klau=Math.min(5,S.gold);S.gold-=o.klau}
  if(f.e=='fledermaus'&&o.d){o.heil=Math.min(f.max-f.hp,Math.round(f.max*.08));f.hp+=o.heil}
  if(f.e=='wurm'&&f.turn%2&&f.hand.length){o.frass=pickR(f.hand);f.hand=f.hand.filter(u=>u!=o.frass)}}
 if(i.t=='d')f.arm=i.v;if(i.t=='h')f.hp=Math.min(f.max,f.hp+i.v);
 if(i.t=='k'){o.d=Math.max(0,kSchaden(f)-f.bl);S.hp=Math.max(0,S.hp-o.d);shuf(f.hand.slice()).slice(0,i.v).forEach(u=>{const c=byU(S,u);if(!c.fest&&!c.tot)c.k=Math.min(VOLL-1,c.k+1)})}
 f.bl=0;f.turn++;fill(S);return o}
function swap(S,us){const f=S.f;f.swaps--;f.hand=f.hand.filter(u=>!us.includes(u));fill(S);f.disc.push(...us)}
function cardOffer(S,meta,n,leg){
 const ok=POOL.filter(k=>unlocked(meta,'c:'+k)),L=ok.filter(k=>SPEC[k].l),sp=ok.filter(k=>!SPEC[k].l),o=new Map;if(leg)o.set(pickR(L),1);
 while(o.size<n){const id=Math.random()<.07?pickR(L):Math.random()<.6?pickR(sp):rnd(4)+(''+(10+rnd(5)));if(!o.has(id))o.set(id,!SPEC[id]||Math.random()<.22?id+'|'+pickR(['g','b','s']):id)}
 return[...o].map(([k,v])=>v===1?k:v)}
const baseId=x=>x.split('|')[0];
function relOffer(S,meta,n){return shuf(Object.keys(REL).filter(k=>!S.rel.includes(k)&&unlocked(meta,'r:'+k))).slice(0,n)}
