// ===== Zustand, den auch karten.js liest =====
let S=null,meta={xp:0,st:1,max:1,snd:1,mus:1,seen:0};
const sfx=(n,x)=>{try{ton(n,x)}catch(e){console.warn('ton',n,e)}};
{
const $=q=>document.querySelector(q),app=$('#app'),modal=$('#modal'),rm=matchMedia('(prefers-reduced-motion:reduce)').matches,sleep=ms=>new Promise(r=>setTimeout(r,ms));
let sel=[],busy=false,offer=null;
const load=k=>{try{return JSON.parse(localStorage.getItem(k))}catch{return null}},put=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch{}},
 // Ein unterbrochener Lauf bleibt gespeichert, bis er wirklich vorbei ist (weg=1)
 save=weg=>{put('kerbholz-meta',meta);if(S||weg)put('kerbholz-run2',S&&{S,offer,uid})};
const LUPE='<svg viewBox="0 0 100 100" aria-hidden="true"><path d="M42 8A34 34 0 1 0 42.1 8ZM42 22A20 20 0 1 1 41.9 22Z" fill="currentColor" fill-rule="evenodd"/><path d="M62 70L72 60L94 82L82 94Z" fill="currentColor"/></svg>';

// ===== Bildschirm aufbauen =====
// Elemente mit data-halt bleiben über einen Neuaufbau hinweg dieselben, damit Ort und Gegner nicht flackern.
function show(h){const alt={};app.querySelectorAll('[data-halt]').forEach(e=>alt[e.dataset.halt]=e);app.innerHTML=h;app.querySelectorAll('[data-halt]').forEach(e=>{const a=alt[e.dataset.halt];if(a){a.classList.remove('neu');e.replaceWith(a)}});save()}
const bg=(k,o={})=>`<div class="bg" data-halt="ort-${k}${o.still?'-still-'+(o.nr||0):''}">${ortHtml(k,o)}</div>`;
let ortJetzt='titel';
function setOrt(k,mus=k){ortJetzt=k;const o=ORT[k],s=document.documentElement.style;s.setProperty('--ui',o.ui);s.setProperty('--ui2',o.ui2);s.setProperty('--acc',o.acc);try{musik(mus)}catch(e){console.warn('musik',e)}}
const dk=k=>ORT[k].dunkel?' dunkel':'';
const top=()=>`<div class="top"><div class="hp" id="php"><div style="width:${S.hp/S.max*100}%"></div><span>${icon('h')}<em style="font-style:normal">${S.hp} / ${S.max}</em></span></div><span class="gold" aria-label="${S.gold} Münzen">${icon('c')}${S.gold}</span><span class="sp1"></span><button class="dark" data-a="deck">Deck</button><button class="dark" data-a="menu">Menü</button></div>`;
const seite=(k,h,kopf=1)=>show(`<div class="page${dk(k)}">${bg(k)}${kopf?top():''}<div class="roll"><div class="in">${h}</div></div></div>`);
const go=s=>{S.scr=s;draw()};
const evOrt=()=>['brunnen','schnitzer','raben','gruft','kapelle','spiegelsaal'][offer?.ev??0];
function draw(){modal.hidden=true;grossZu();if(!S)return title();({start,fight,map,reward,shop,rest,event,end,burg})[S.scr]();geheimDran(save)}


// ===== Laden und Packs =====
// Aufreißen und Aufdecken macht packs/packs.js
function oeffnen(ty,it,wahl,dann,opfer){setOrt(S?'haendler':'laden');packOeffnen({ty,it,wahl,dann,opfer,noch:()=>!wahl&&PACK[ty]&&meta.sp>=PACK[ty].p&&{t:`Noch eins: ${PACK[ty].p} Späne`,tu:()=>A.kauf(ty)}})}

// ===== Auswahl von Karten und Talismanen: antippen, groß ansehen, dann nehmen =====
const preis=n=>`<span class="cost">${icon('c')}${n}</span>`;
const picks=(a,f)=>`<div class="picks">${a.map(f).join('')}</div>`;
const relPick=(r,i,cost)=>`<button class="pick" data-a="relg" data-i="${i}">${tal(r)}<span><b class="t">${REL[r].n}</b>${REL[r].t}${cost?'<br>'+preis(cost):''}</span></button>`;
const cardPick=(c,i)=>{const d=def(c);return`<button class="pick" data-a="cardg" data-i="${i}">${card(c,'div')}<span><b class="t">${nm(d)}</b>${d.n?d.t:SUIT[d.s].t}${c.ed?`<br>${ED[c.ed][0]}: ${ED[c.ed][1]}`:''}</span></button>`};

// ===== Wegwahl =====
const NN={k:'Kampf',x:'Harter Kampf',e:'Ereignis',s:'Händler',r:'Rast',b:'Der Boss'};
const WT={k:()=>`${20+faehrgeld(S)} Münzen und ein Pack`,x:()=>`Zäher Brocken. ${34+faehrgeld(S)} Münzen, Talisman${S.gehaertet?'':', eine Karte unzerbrechlich machen'}`,e:()=>'Kann gut gehen. Muss nicht.',s:()=>'Kartenpack, Talisman, Heilung',r:()=>'Heilen oder Kerben glätten',b:()=>'Der letzte Kampf'};
const nodeOrt=n=>n.f||(inBurg(S)?{e:'burghof',s:'haendler2',r:'rast2'}:{e:'kreuzweg',s:'haendler',r:'rast'})[n.t];

// ===== Kampf =====
const itxt=i=>i.t=='a'?(S.f.e=='boss'?`${i.k?COMBO[i.k][0]:'Faust'}: greift an ${i.v}`:S.f.e=='schlange'?`Greift an: ${i.v*2}, mit Schutz ${i.v}`:`Greift an: ${i.v}${S.f.e=='wurm'&&S.f.turn%2?', frisst eine Karte':''}`):i.t=='d'?`Panzert sich: ${i.v}`:i.t=='h'?`Heilt sich: ${i.v}`:i.feuer?`Speit Feuer: ${kSchaden(S.f)} Schaden, alle Karten eine Kerbe`:`Kerbt ${i.v} ${i.v>1?'Karten':'Karte'}, ${kSchaden(S.f)} Schaden`;
let nach=0;const ordne=h=>h.sort((a,b)=>{if(blind(a)!=blind(b))return blind(a)?1:-1;const x=def(byU(S,a)),y=def(byU(S,b));return nach?x.s-y.s||y.v-x.v:y.v-x.v||x.s-y.s});
const fightOrt=()=>S.f.e+(S.f.wut?'2':'');
function fight(){ordne(S.f.hand);setTimeout(coach,S.tut&&!S.f.tn&&!S.f.seen?700:60);const f=S.f,e=FOE[f.e],o=fightOrt();setOrt(o);musikLage({leben:S.hp/S.max,gegner:S.f.hp/S.f.max});sel=sel.filter(u=>f.hand.includes(u));
 show(`<div class="fight">${top()}<div class="stage${dk(o)}">${bg(o)}<div class="fname"><h2>${e.n}</h2><span class="intent i-${intent(S).t}">${itxt(intent(S))}</span><div class="hp" id="ehp"><div style="width:${f.hp/f.max*100}%"></div><span>${f.hp} / ${f.max}${f.arm?` · Panzer ${f.arm}`:''}</span></div>${e.q?`<p>${foeText(f)}</p>`:''}${f.e=='boss'?`<div class="bossblatt" aria-label="Seine Karten">${intent(S).ids.map(id=>card({id,k:0},'div')).join('')}</div>`:''}</div><div class="foe"><div data-halt="foe-${f.e}-${f.wut||0}" data-g="${f.e}" class="fo ${FOLG[f.e]?'fg ':''}${f.turn||f.seen?'':'neu'} ${f.wut?'wut':''}${stehKlasse(f.e)}" role="img" aria-label="${e.n}">${layers(f.e)}</div></div><div class="rel">${S.rel.map(r=>`<button class="tm tm-${tst(S,r)}" data-a="rinfo" data-i="${r}" aria-label="${REL[r].n}"><img src="${relUri(r)}" alt="">${kerbchen(tst(S,r))}</button>`).join('')}</div><button class="holz" data-a="hinfo" aria-label="Kerbholz: ${S.holz||0} von 3"><img src="${jokerUri()}" alt="">${[2,1,0].map(i=>`<s class="${i<(S.holz||0)?'v':''}"></s>`).join('')}</button><div id="table"></div></div><div class="score"><button id="cn" data-a="komb"></button><div class="pm"><span id="P">0</span>×<span id="M" class="m">0</span></div></div><div id="info"></div><div class="low"><div class="hand">${f.hand.map((u,i)=>{const m=i-(f.hand.length-1)/2;return`<div data-u="${u}" ${f.web==u?'class="netz" ':''}style="--r2:${m*2.1}deg;--y:${m*m*1.3}px">${handKarte(u,`data-a="tap" data-i="${u}" data-gr="${u}"`)}<div class="bei"></div><div class="sch"></div></div>`}).join('')}</div><div class="btns"><button class="dark lupe" data-a="lupe" aria-label="Karte groß ansehen">${LUPE}</button><button class="dark" data-a="ordnen">Sortieren</button><button class="dark" id="sw" data-a="swap"></button><button class="red" id="pl" data-a="play">Ausspielen</button></div></div></div>`);if(!f.seen&&!S.tut)$('.stage').insertAdjacentHTML('beforeend',ortSchild(o));f.seen=1;deal();upd()}
let old=[];function deal(){const h=S.f.hand,nw=h.filter(u=>!old.includes(u));old=h.slice();if(rm)return;nw.forEach((u,i)=>{$(`.hand [data-u="${u}"]`).animate([{transform:'translate(60vw,40vh) rotate(50deg)'},{transform:'none'}],{duration:300,delay:i*50,easing:'cubic-bezier(.2,1.2,.4,1)',fill:'backwards'});setTimeout(()=>sfx('karte'),i*50)})}
// Zeigt die Auswahl: über jeder Karte ihr Beitrag, neben dem Talisman seiner, unten die Summe
function upd(msg){sel=sel.filter(u=>byU(S,u));const f=S.f,cs=sel.map(u=>byU(S,u)),q=cs.length?score(cs,S,1):null,bt=q&&beitrag(q,cs,S);
 document.querySelectorAll('.hand>div').forEach(d=>{const i=sel.indexOf(+d.dataset.u),b=d.querySelector('.bei'),hh=i<0&&q?.steps.find(s=>s.u==d.dataset.u),h=(d.classList.toggle('hilft',!!hh),i<0&&!hh)?'':marken(hh?{...hh,x:hh.x||1}:bt[i]).map(m=>`<div>${m}</div>`).join(''),z=d.querySelector('.sch'),w=i<0?(byU(S,+d.dataset.u)?.tot?marke('l','−'+biss(S),'Beißt, wenn sie liegen bleibt'):''):schicksal(bt[i]);if(z.innerHTML!=w)z.innerHTML=w;d.classList.toggle('on',i>=0);{const k=d.querySelector('.card'),r=k.querySelector('.bruchlinie'),j=i>=0&&bt[i].bruch;if(j&&!r)k.insertAdjacentHTML('beforeend',BRUCH);else if(!j)r?.remove()}if(b.innerHTML!=h)b.innerHTML=h});
 document.querySelectorAll('.rel button').forEach(b=>{b.querySelector('.mk')?.remove();const s=q?.steps.find(s=>s.r==b.dataset.i);if(s)b.insertAdjacentHTML('beforeend',s.p&&!s.m&&!s.x?marke('p','+'+s.p):marke('m',s.vage?'+?':s.x?'×'+zahl(s.x):'+'+s.m))});
 $('#sw').textContent=`Tauschen (${f.swaps})`;$('#sw').disabled=busy||!sel.length||!f.swaps;$('#pl').disabled=busy||(!sel.length&&f.hand.length>0);
 let t=`Wähl bis zu 5 Karten. Halten zeigt eine Karte groß.`;
 if(q){$('#cn').innerHTML=COMBO[q.k][0]+'<small>?</small>';$('#pl').textContent=`Ausspielen: ${q.vage?'~':''}${q.dmg}`;$('#P').textContent=zahl(q.P);$('#M').textContent=zahl(q.M);
  const it=intent(S),n=[];if(q.prall)n.push(`<b>Zu schwach, prallt ab. Du brauchst ${rinde(f)}.</b>`);if(f.e=='meiler'&&cs.length>4)n.push('<b>Fünf Karten kosten dich 5 Leben.</b>');if(q.halb)n.push(f.e=='braut'?'<b>Gleiche Kombi wie eben, nur halber Schaden.</b>':'<b>Nur halber Schaden.</b>');if(f.arm)n.push(`Panzer schluckt ${Math.min(f.arm,q.dmg)}.`);
  if(!q.vage&&q.dmg-f.arm>=f.hp)n.push(f.e=='torwache'&&!f.auf?'<b>Damit fällt er, steht aber einmal wieder auf.</b>':'<b>Damit fällt der Gegner.</b>');else if(q.bl){const a=it.t=='a'?it.v:it.t=='k'?kSchaden(f):0;if(a)n.push(`Dein Schutz hält ${Math.min(schutzWert(q.bl),a)} von ${a} Schaden ab.`)}if(q.vage||q.dmg-f.arm<f.hp||f.e=='torwache'&&!f.auf)n.push(bissText());t=n.join(' ')}
 else{$('#cn').innerHTML='Wähl Karten<small>?</small>';$('#pl').textContent='Ausspielen';$('#P').textContent=0;$('#M').textContent=0}
 $('#info').innerHTML=msg||t;nachUpd(q)}

async function angriff(o){const f=S.f,F=$('.fo');sfx('ruf',f.e);try{ortSchlag?.(fightOrt())}catch{}
 if(o.t=='a'||o.t=='k'){if(!rm)gegAngriff(F,f.e);await sleep(gegDauer(f.e));
  if(o.d>0){sfx('hieb',90+o.d*12);$('#rot').animate([{opacity:1},{opacity:0}],{duration:600});wackel(app,5+o.d*.5,380);const X=innerWidth/2,Y=innerHeight*.72;for(let i=-1;i<2;i++)slash(X+i*46,Y,innerWidth*.62,1.15,24,RED,.42);burst(X,Y,18,{c:[RED,INK],v:430})}
  else{sfx('block');ring(innerWidth/2,innerHeight*.7,190,'#5fcfb8');burst(innerWidth/2,innerHeight*.7,16,{c:['#5fcfb8',BONE],v:400})}
  if(o.t=='k')sfx('kerbe')}
 else{const[x,y,w]=mitte(F);if(!rm)F.animate([{},{transform:'scale(1.12)'},{}],{duration:420});if(o.t=='h'){sfx('splitter');burst(x,y+w*.4,26,{t:'glut',c:['#5fcfb8',BONE],v:230,g:-260,l:1.2})}else{sfx('block');ring(x,y,w*.7)}await sleep(300)}}
const banner=async(c,t,n)=>{const st=$('.stage');st.insertAdjacentHTML('beforeend',`<div class="cut">${card(c,'div')}<b class="tx">${t}</b></div>`);sfx('leg');const[x,y]=mitte(st);setTimeout(()=>burst(x,y,n,{v:700,c:[BONE,RED]}),160);await sleep(900);st.querySelector('.cut')?.remove()};
async function play(){if(busy)return;busy=true;const f=S.f,cs=sel.map(u=>byU(S,u)),r=score(cs,S),T=$('#table'),st=$('.stage');$('#sw').disabled=$('#pl').disabled=true;document.querySelectorAll('.bei,.sch,.rel .mk').forEach(e=>e.remove());$('#info').textContent='';if(S.tut){S.f.tn++;coach()}
 {const b=comboBase(r.k,S);$('#P').textContent=b[0];$('#M').textContent=b[1];if(!cs.length)$('#cn').textContent=''}
 cs.forEach(c=>{const a=$(`.hand [data-u="${c.u}"] .card`).getBoundingClientRect();T.insertAdjacentHTML('beforeend',card(c,'div'));$(`.hand [data-u="${c.u}"]`).style.visibility='hidden';T.lastChild._a=a});
 [...T.children].forEach((el,i)=>{const b=el.getBoundingClientRect();if(!rm)el.animate([{transform:`translate(${el._a.x-b.x}px,${el._a.y-b.y}px) scale(1.2)`},{transform:`rotate(${(i-2)*2}deg)`}],{duration:240,easing:'cubic-bezier(.2,1.4,.4,1)',delay:i*45,fill:'backwards'})});
 cs.forEach((_,i)=>setTimeout(()=>sfx('karte'),i*70));await sleep(430);let n=0;
 for(const s of r.steps){n++;const el=s.r?$(`.rel [data-i="${s.r}"]`):s.u?$(`.hand [data-u="${s.u}"] .card`):T.children[s.i],c=s.r||s.u?null:cs[s.i],d=c&&def(c),t=marken({...s,x:s.x||1}).join('');
  if(d?.l&&!el._c){el._c=1;await banner(c,d.n,40)}
  const[x,y]=mitte(el);
  if(s.r){el.classList.add('go');el.querySelector('.mk')?.remove();el.insertAdjacentHTML('beforeend',t);$('#info').innerHTML=`<b>${REL[s.r].n}:</b> ${relT(s.r,tst(S,s.r)||1)}`}
  else{el.querySelector('.plus')?.remove();el.insertAdjacentHTML('beforeend',`<div class="plus">${t}</div>`);if(!rm)el.animate([{},{transform:`translateY(${s.x?-30:-16}px) scale(${s.x?1.3:1.12}) rotate(-3deg)`},{}],{duration:s.x?320:210})}
  burst(x,y,s.x?22:d?.n?12:5,{t:s.m||s.x?'glut':'span',c:s.x||s.m?[HOT,RED,BONE]:['#5fcfb8',BONE],v:s.x?420:240,g:s.m||s.x?-120:700,s:s.x?11:8,l:.6});
  for(const[id,v]of[['#P',s.P],['#M',s.M]]){const x=$(id),w=zahl(v);if(x.textContent!=w){x.textContent=w;x.classList.remove('bump');void x.offsetWidth;x.classList.add('bump')}}
  if(s.M>=12){$('.pm').classList.add('glut');const[a,b]=mitte($('#M'));burst(a,b-10,Math.min(18,s.M/2),{t:'glut',c:[HOT,RED],v:170,g:-320,s:9,l:.8,a0:3.6,a1:5.8})}
  sfx(s.x?'mal':'punkt',n-1);await sleep(s.x?400:260)}
 await sleep(200);const h0=S.hp,g0=S.gold,{net,br,jk,mehr=[],erbt=[],weg=[],wach=[],auf:steh=[],wieder}=applyPlay(S,cs,r),big=net>=1200,huge=net>=3000,F=$('.fo');treffer(cs,net);gegTreffer(F,net/f.max);sfx('hieb',net);
 if(typeof funkeZeigen=='function')cs.forEach((c,i)=>c.fest&&funkeZeigen(T.children[i]));
 st.insertAdjacentHTML('beforeend',`<div class="dmg" style="${huge?'font-size:clamp(100px,31vw,230px)':''}">0</div>`);const D=st.querySelector('.dmg'),t0=performance.now();(function z(){const k=Math.min(1,(performance.now()-t0)/220);D.textContent=Math.round(net*k);if(k<1)requestAnimationFrame(z)})();
 if(!rm){F.animate([{transform:'none'},{offset:.45,transform:`translateX(${huge?46:16}px) rotate(${huge?11:4}deg) scale(.94)`},{transform:'none'}],{duration:huge?480:300});const bl=document.createElement('div');bl.className='blitz';st.append(bl);bl.animate([{opacity:big?.95:.5},{opacity:big?.7:.3,offset:.3},{opacity:0}],{duration:huge?340:big?230:150,fill:'forwards'}).finished.then(()=>bl.remove())}
 wackel(big?app:st,huge?20:big?12:7,huge?620:340);if(huge){const[x,y]=mitte(F);setTimeout(()=>{ring(x,y,innerWidth*.9,BONE,.7);burst(x,y,70,{v:1100,s:24})},120)}
 bars();const nt=[];if(r.bl)nt.push(`${r.bl} Schutz`);if(S.hp>h0)nt.push(`${S.hp-h0} geheilt`);if(r.self)nt.push(`Kostet ${r.self} Leben`);if(S.gold>g0)nt.push(`${S.gold-g0} ${S.gold-g0>1?'Münzen':'Münze'}`);if(br.length)nt.push(br.length>1?br.length+' Karten zerbrochen':'Karte zerbrochen');if(steh.length)nt.push(steh.length>1?`${steh.length} Karten stehen untot wieder auf`:`${nm(def(byU(S,steh[0])))} steht untot wieder auf`);nt.push(...mehr);$('#info').textContent=nt.join(' · ');
 weg.forEach(u=>{const e=$(`.hand [data-u="${u}"] .card`);if(e)shatter(e)});
 br.forEach(u=>{const e=T.children[cs.findIndex(c=>c.u==u)],[a,b]=mitte(e),[c,d]=mitte($('.holz'));shatter(e);if(!rm){for(let q=0;q<7;q++)pt.push({t:'span',x:a,y:b,vx:(c-a)/.6+rn(-40,40),vy:(d-b)/.6-200+rn(-30,30),g:660,r:0,vr:12,s:13,l:.6,m:.6,c:q%2?RED:BONE});kick()}});
 if(br.length)setTimeout(()=>{const l=$('.holz');if(!l)return;const n=jk?3:S.holz;[...l.querySelectorAll('s')].reverse().forEach((e,i)=>e.classList.toggle('v',i<n));sfx('kerbe');wackel(l,6,300)},620);
 await sleep(br.length||big?1080:850);sel=[];
 if(jk)await banner({id:'joker',k:0},'Ein Joker wächst',60);
 for(const id of wach){await erwachen(id);$('#info').innerHTML=`<b>Erwacht:</b> ${SPEC[id].wach.t}`}
 for(const[id,e]of erbt){await banner({id,k:0},`Du erbst: ${REL[e].n}`,80);$('#info').innerHTML=`<b>${REL[e].n}:</b> ${REL[e].t}`;await sleep(900)}
 if(br.length)await ersterBruch();
 if(f.hp<=0){await tot(F);busy=false;return won()}
 T.innerHTML='';if(wieder)await stehtWieder(F);
 if((f.e=='boss'||f.e=='tkoenig')&&!f.wut&&f.hp<f.max/2){f.wut=1;setOrt(f.e+'2');const b=$('.stage>.bg');b.outerHTML=bg(f.e+'2');st.className='stage'+dk(f.e+'2');F.classList.add('wut');folgWut(F);F.dataset.halt=`foe-${f.e}-1`;sfx('ruf',f.e);wackel(app,14,700);const[x,y]=mitte(F);ring(x,y,innerWidth*.8,RED,.8);burst(x,y,60,{t:'glut',c:[HOT,RED],v:620,g:-200,l:1.3});$('#info').textContent=f.e=='boss'?'Der Holzfäller rastet aus. Karten bekommen jetzt zwei Kerben.':'Der Totenkönig brüllt. Jede Karte, die du spielst, steht jetzt untot wieder auf.';await sleep(1150)}
 const o=foeAct(S);if(o.gift){const[x,y,w]=mitte(F);sfx('splitter');burst(x,y,24,{t:'glut',c:['#7fd05a',BONE],v:240,g:-240,l:1})}if(o.t!='aus'&&o.t!='gift')await angriff(o);if(o.dorn){const[x,y,w]=mitte(F);await sleep(200);sfx('hieb',600);slash(x,y,w,.5,20,BONE,.35);if(!rm)F.animate([{},{transform:'translateX(14px) rotate(4deg)'},{}],{duration:260})}bars();await burgDanach(o,F);if(o.wieder)await stehtWieder(F);
 if(f.hp<=0&&S.hp>0){$('#info').textContent=o.dorn?`Am Igel aufgespießt: ${o.dorn} Schaden zurück.`:'Das Gift erledigt den Rest.';await sleep(400);await tot(F);busy=false;return won()}
 const m=(o.gift?`Gift: ${o.gift} Schaden. `:'')+(o.auf?'<b>Der Trauring zerspringt, du stehst wieder auf.</b> ':'')+(o.dorn?`Der Igel gibt ${o.dorn} zurück. `:'')+(o.t=='aus'?'<b>Zeit gestohlen, du bist noch einmal dran.</b>':o.t=='a'?(o.d?`${FOE[f.e].n} trifft dich für ${o.d}${o.klau?` und klaut ${o.klau} ${o.klau>1?'Münzen':'Münze'}`:''}${o.heil?` und heilt sich um ${o.heil}`:''}.`:'Dein Schutz hält alles ab.')+(o.frass?` ${nm(def(byU(S,o.frass)))} ist bis zum Kampfende gefressen.`:''):o.t=='d'?`Panzer schluckt die nächsten ${o.v} Schaden.`:o.t=='h'?`${FOE[f.e].n} heilt sich um ${o.v}.`:`${o.feuer?'Gruftfeuer':'Neue Kerben in deiner Hand'}, ${o.d} Schaden.`)+burgText(o);await sleep(430);busy=false;
 if(S.hp<=0)return finish(false);geheimDran(save,1);fight();upd(m)}
function bars(){musikLage({leben:S.hp/S.max,gegner:S.f.hp/S.f.max});const f=S.f;$('#ehp div').style.width=f.hp/f.max*100+'%';$('#ehp span').textContent=`${f.hp} / ${f.max}`;$('#php div').style.width=S.hp/S.max*100+'%';$('#php em').textContent=`${S.hp} / ${S.max}`;$('.top .gold').innerHTML=icon('c')+S.gold}
function won(){if(S.tut)return tutEnde();kampfEnde(S);const f=S.f;S.wins++;S.hp=Math.min(S.max,S.hp+4+(tst(S,'muenze')>2?5:0));if(f.t=='b')return finish(true);const m=(f.t=='x'?34:20)+faehrgeld(S);S.gold+=m;offer={m,cards:cardOffer(S,meta,f.t=='x'?4:3,f.t=='x'),rel:f.t=='x'?relOffer(S,meta,2):null,hart:f.t=='x'&&!S.gehaertet};sfx('muenze');go('reward')}

// ===== Zwischen den Kämpfen =====
// Nach dem Sieg: Pack aufreißen kostet eine Karte. Mit 8 oder weniger Karten im Deck ist es umsonst
const frei=()=>offer.frei||S.deck.length<9;
const bossHat=(g,dann)=>{if(inBurg(S)){const n=untote(S).length;return n?`<b>${n} ${n>1?'Untote':'Untoter'}</b> in deinem Deck. Beim Totenkönig beißen sie doppelt.`:'Noch ist keine deiner Karten untot. Der Totenkönig wartet.'}const k=besteKombi(g);return k?`Der Holzfäller hat ${dann?'dann ':''}<b>${g.length} ${g.length>1?'Karten':'Karte'}</b> von dir. Sein bester Schlag: <b>${COMBO[k][0]}, ${HIEB[k]} Schaden</b>`:'Der Holzfäller hat noch keine Karte von dir.'};
let opf=null,geopfert,hrt=null;
// Nach dem Harten Kampf: eine reife Skatkarte härten. Alle anderen liegen grau dahinter
function hartWahl(){hrt=null;const a=sorted(),l=[...a.filter(haertbar),...a.filter(c=>!haertbar(c))],n=a.filter(haertbar).length;
 seite(S.f.e,`<h2>Welche Karte härtest du?</h2><p id="opt">${n?'Sie zerbricht nie mehr. Es geht nur mit Skatkarten, die 3 Kerben haben.':'Du hast keine reife Karte. Dafür braucht eine Skatkarte 3 Kerben.'}</p><div class="grid opfer">${l.map(c=>card(c,'button',haertbar(c)?`data-a="hrtw" data-i="${c.u}"`:'disabled')).join('')}</div><div class="row opfb"><button class="${n?'dark':'red'}" data-a="hrtz">${n?'Nichts härten':'Weiter'}</button>${n?'<button class="red" id="hrj" data-a="hrtj" disabled>Härten</button>':''}</div>`)}
function opferWahl(){opf=null;const l=[...sorted().filter(c=>!c.fest),...sorted().filter(c=>c.fest)];seite(S.f.e,`<h2>Welche opferst du?</h2><p id="opt">${inBurg(S)?'Skatkarten stehen untot wieder auf. Untote und Spezialkarten sind dann wirklich weg.':'Sie zerbricht, und der Holzfäller am Ende des Wegs spielt damit gegen dich.'}</p><div class="grid opfer">${l.map(c=>card(c,'button',c.fest?'disabled':`data-a="opfw" data-i="${c.u}"`)).join('')}</div><div class="row opfb"><button class="dark" data-a="opfz">Zurück</button><button class="red" id="opj" data-a="opfj" disabled>Opfern</button></div>`)}
const dienst=(a,bild,t,x,n)=>`<button class="pick" data-a="${a}"><span class="tal">${bild}</span><span><b class="t">${t}</b>${x}${n?'<br>'+preis(n):''}</span></button>`;
const EV=[{h:'Der Brunnen',t:'Unten glänzt etwas. Der Rand ist voller Klingen.',o:[['Hineingreifen','8 Leben verlieren, Talisman bekommen',()=>{S.hp=Math.max(1,S.hp-8);const r=relOffer(S,meta,1)[0];if(r)S.rel.push(r);return r?`Du ziehst heraus: ${REL[r].n}. ${REL[r].t}.`:'Nur Schlamm.'}],['Weitergehen','Nichts passiert',()=>'Besser so.']]},
 {h:'Der alte Schnitzer',t:'Er will an deine Karten. Alle.',o:[['Machen lassen','Jede Karte bekommt eine Kerbe, du 45 Münzen',()=>{S.deck.forEach(c=>{if(!c.fest)c.k=Math.min(VOLL-1,c.k+1)});S.gold+=45;sfx('kerbe');return'Er lacht den ganzen Weg über.'}],['Finger weg','Er spuckt dir 10 Münzen vor die Füße',()=>{S.gold+=10;return'Künstler.'}]]},
 {h:'Der Rabentausch',t:'Ein Rabe legt dir eine Karte hin und schaut auf dein Deck.',o:[['Tauschen','Schwächste Karte weg, besondere Karte rein',()=>{const w=S.deck.filter(c=>!c.fest).sort((a,b)=>def(a).v-def(b).v||a.k-b.k)[0];S.deck=S.deck.filter(c=>c!=w);const id=pickSpez(meta);S.deck.push(mk(id));return`Du bekommst: ${SPEC[id].n}. ${SPEC[id].t}.`}],['Verscheuchen','15 Münzen liegen im Laub',()=>{S.gold+=15;return'Er war wohl der Besitzer.'}]]}];
function finish(w){sfx(w?'sieg':'ende');const gain=(S.wins-(S.vorher||0))*15+(w?inBurg(S)?100:60:0)+Math.min(30,Math.floor(S.best/100));meta.sp+=gain;if(w&&S.st==meta.max)meta.st=++meta.max;offer={w,gain};go('end')}

// ===== Tutorial: ein geführter Kampf =====
const tu=x=>S.deck.find(c=>c.id==x)?.u,has=l=>sel.length==l.length&&l.every(x=>sel.includes(tu(x))),KL=['014','012','010','008','007'];
const TUT=[
 {t:'Oben rechts steht immer, was der Gegner gleich macht: <b>7 Schaden</b>. Hau ihn vorher um.',hi:()=>['.intent'],w:1},
 {t:'Es läuft wie Poker. Zwei Könige sind ein <b>Paar</b>. Tipp sie an.',c:['013','213'],d:()=>has(['013','213'])},
 {t:'Über jeder Karte steht, was sie bringt. <b>Punkte × Multi</b> ist dein Schaden, er steht auf dem Knopf.',hi:()=>['#pl'],a:'play'},
 {t:'Aua. Jede Farbe kann was: <b>Kreuz</b> schützt, <b>Herz</b> heilt, <b>Karo</b> bringt Münzen, <b>Pik</b> macht mehr Schaden.',w:1},
 {t:'Du hast vier Pik. Noch eins, und es ist ein <b>Flush</b>. Wähl die zwei markierten Karten zum Wegwerfen.',c:['109','307'],d:()=>has(['109','307'])},
 {t:'Drei Mal pro Kampf darfst du tauschen.',hi:()=>['#sw'],a:'swap'},
 {t:'Fünf Pik! Das Ass hat schon <b>drei Kerben</b>, eine pro Einsatz. Beim vierten Mal schlägt es doppelt zu und zerbricht. Wähl alle Pik.',c:KL,d:()=>has(KL)},
 {t:'Gib ihm den Rest.',hi:()=>['#pl'],a:'play'}];
function coach(){$('.coach')?.remove();document.querySelectorAll('.hin').forEach(e=>e.classList.remove('hin'));if(!S?.tut||S.scr!='fight'||busy)return;const n=S.f.tn||0,T=TUT[n];if(!T)return;if(T.d?.()){S.f.tn=n+1;return coach()}
 $('.stage').insertAdjacentHTML('beforeend',`<div class="coach">${T.t}<div><button class="x" data-a="tskip">Überspringen</button>${T.w?'<button class="red" data-a="tw">Weiter</button>':''}</div></div>`);(T.c?T.c.filter(x=>!sel.includes(tu(x))).map(x=>`.hand [data-u="${tu(x)}"] .card`):T.hi?.()||[]).forEach(q=>$(q)?.classList.add('hin'))}
const FREI=['tskip','tw','deck','menu','close','quit','lupe','gzu','gprev','gnext','schalt','deckg'];
const tutOk=(a,i)=>{const T=TUT[S.f.tn||0];if(!T||FREI.includes(a))return true;if(a=='tap')return!!T.c&&T.c.some(x=>tu(x)==i);return a==T.a};
function tutEnde(){meta.tut2=1;meta.gift=meta.gift??1;S=null;offer=null;save(1);setOrt('laden');app.innerHTML=`<div class="open${dk('laden')}">${bg('laden')}<h2 style="font-size:46px">Das war’s schon</h2><p id="oi">Merk dir noch eins: Aus drei zerbrochenen Karten wächst ein Joker, und der ist jede Karte, die du brauchst. Aber der Holzfäller am Ende des Wegs spielt mit allem, was dir zerbricht. Nach jedem Lauf gibt’s Späne für Sammelpacks. Die schalten Karten für immer frei. Das erste geht aufs Haus.</p><img src="${packUri('holz')}" alt="" style="width:min(44vw,190px)"><button class="red" data-a="kauf" data-i="holz">Pack aufreißen</button></div>`}

// ===== Fenster =====
let onPick=null;const auf=h=>{modal.innerHTML=`<div class="in">${h}</div>`;modal.hidden=false;modal.scrollTop=0},closeB='<button class="red" data-a="close">Schließen</button>';
const pickCard=(t,sub,list,verb,fn)=>{onPick={list,verb,fn};auf(`<h2>${t}</h2><p>${sub}</p><div class="grid">${list.map((c,i)=>card(c,'button',`data-a="pk" data-i="${i}"`)).join('')}</div><button class="dark" data-a="close">Abbrechen</button>`)};
const sorted=()=>S.deck.slice().sort((a,b)=>def(a).s-def(b).s||def(a).v-def(b).v);
const combos=()=>`<div class="combos">${Object.keys(COMBO).reverse().map(k=>{const b=comboBase(k,S||{lv:{}});return`<div><span><b>${COMBO[k][0]}</b><br>${COMBO[k][3]}</span><span>${COMBO[k][4]}</span><b>${b[0]} × ${b[1]}</b></div>`}).join('')}</div>`;
const FARB=()=>`<div class="legende">${SUIT.map((s,i)=>`<span><img src="${suitUri(i)}" alt="" style="width:26px;height:26px;background:var(--b);border-radius:3px;padding:3px"> <b>${s.n}</b> ${s.t}</span>`).join('')}</div>`;
const ARTL=()=>`<div class="legende">${Object.keys(ART).map(k=>`<span>${marke(k,ART[k])}</span>`).join('')}</div>`;
const pay=n=>{if(S.gold<n){sfx('nein');wackel($('.top .gold'),6);return false}S.gold-=n;sfx('muenze');return true};
const next=()=>{offer=null;go('map')};
const collListe=()=>[...POOL.map(k=>({c:{id:k,k:0,in:[]},zu:!unlocked(meta,'c:'+k)})),...Object.keys(REL).map(r=>({r,zu:!unlocked(meta,'r:'+r)}))];
let coll=[];
const neu=()=>{old=[];offer=null;sel=[];grossZu()};

const A={
 new(){neu();if(!meta.tut2){S=tutRun();return draw()}S=newRun(meta.st);(meta.mit||[]).forEach(id=>S.deck.push(mk(id)));meta.mit=[];draw()},
 tut(){neu();S=tutRun();draw()},tw(){S.f.tn=(S.f.tn||0)+1;sfx('tap',2);coach()},tskip(){if(!busy)tutEnde()},
 cont(){const r=load('kerbholz-run2');if(r?.S){S=r.S;offer=r.offer;uid=r.uid;sel=[];draw()}else title()},
 home(){S=null;offer=null;save();title()},st(){meta.st=meta.st%meta.max+1;title()},close(){modal.hidden=true},
 quit(){save();S=null;modal.hidden=true;title()},
 menu(){if(busy)return;const s=(k,t)=>`<button class="${meta[k]?'':'dark'}" data-a="schalt" data-i="${k}" aria-pressed="${!!meta[k]}">${t}: ${meta[k]?'an':'aus'}</button>`;auf(`<h2>Menü</h2><div class="schalter">${s('mus','Musik')}${s('snd','Geräusche')}<button class="dark" data-a="help">So geht’s</button>${S&&!S.tut?`<button class="dark" data-a="laden">Packs öffnen (${meta.sp} Späne)</button>`:''}${S?'<button class="dark" data-a="quit">Zum Titel</button>':''}<button class="red" data-a="close">Zurück</button></div>`)},
 schalt(k){meta[k]=meta[k]?0:1;put('kerbholz-meta',meta);tonSetze({ton:meta.snd,musik:meta.mus});sfx('nimm');A.menu()},
 help(){auf(`<h2>So geht’s</h2><p>Spiel bis zu 5 Karten. Die Pokerkombi gibt <b>Punkte × Multi</b>, das ist dein Schaden. Danach ist der Gegner dran.</p>${FARB()}<p>Jedes Ausspielen schnitzt eine <b>Kerbe</b> in die Karte, und jede Kerbe gibt +5 Punkte. Beim vierten Mal schlägt sie doppelt zu und zerbricht, mehrere zusammen sogar ×3 oder ×4. Aus <b>drei zerbrochenen Karten</b> wächst ein <b>Joker</b>.</p><p>Nach jedem Sieg kannst du eine Karte <b>opfern</b> und dafür ein <b>Beutepack</b> aufreißen: Eine Karte daraus kommt in dein Deck. Aber alles, was zerbricht, spielt der <b>Holzfäller</b> am Ende gegen dich.</p><p>Jeder Lauf startet mit den 32 Skatkarten. <b>Sammelpacks</b> kaufst du außerhalb vom Lauf mit Spänen. Sie schalten Karten für immer frei, die dann in Beutepacks stecken können.</p><p><b>Talismane</b> haben drei Stufen. Nach jedem Sieg kannst du einen für Münzen verbessern, nach einem Harten Kampf auch umsonst statt eines neuen.</p><p>Bunte Karten können mehr. Die Farbe sagt, was:</p>${ARTL()}<p>Halt eine Karte gedrückt oder nimm die Lupe, um sie groß zu sehen.</p><h3 style="font-size:30px;margin:14px">Kombis</h3>${combos()}<div class="row">${closeB}${S?'':'<button class="dark" data-a="tut">Tutorial spielen</button>'}</div>`)},
 // Laden und Packs
 laden(){if(S&&vorbei({S,offer})){S=null;offer=null;save(1)}else if(S){save();S=null;offer=null;modal.hidden=true}laden()},
 direkt(k){const v=vorbei({S,offer});if(!v)save();S=null;offer=null;if(v)save(1);A.kauf(k)},
 kauf(k){const g=k=='holz'&&meta.gift;if(!g&&meta.sp<PACK[k].p)return sfx('nein');if(g)meta.gift=0;else meta.sp-=PACK[k].p;sfx('muenze');const it=rollPack(meta,k);save();oeffnen(k,it,0,laden)},
 rpack(){if(pay(24)){offer.pack=0;offer.open=cardOffer(S,meta,4).map(c=>c.includes('|')||Math.random()>.3?c:c+'|'+pickR(['g','b','s']));save();shop()}},
 // Großansicht
 gzu(){grossZu();sfx('tap',1)},gprev(){grossDreh(-1)},gnext(){grossDreh(1)},gtu(){const{l,i,o}=GR;grossZu();o.tu(l[i],i)},
 lupe(){if(busy)return;const h=S.f.hand;handGross(sel[sel.length-1]??h[0])},
 bossk(){coll=S.grave.map(id=>({c:{id,k:0,in:[]}}));auf(`<h2>Karten des Holzfällers</h2><p>${bossHat(S.grave)}. Jeden Zug zieht er acht davon und spielt die beste Kombi.</p><div class="grid">${coll.map((e,i)=>card(e.c,'button',`data-a="collg" data-i="${i}"`)).join('')}</div>${closeB}`)},
 rinfo(r){gross(S.rel.map(r=>({r,st:tst(S,r)})),S.rel.indexOf(r))},
 hinfo(){gross([{c:{id:'joker',k:0,in:[]}}]);$('#gross h2').textContent='Dein Kerbholz';$('#gross .gu').innerHTML=`${S.holz||0} von 3 zerbrochenen Karten. Bei drei wächst dir ein Joker.<br>${S.tut?'':bossHat(S.grave||[])}`},
 gehzu(){grossZu();sfx('nimm');geheimDran(save)},
 collt(i){SAM.reiter=i;sfx('tap',1);A.coll()},collst(i){SAM.st=SAM.st==i?0:+i;sfx('tap',2);A.coll()},colla(i){SAM.art=SAM.art==i?'':i;sfx('tap',2);A.coll()},
 coll(){const h=sammlung();coll=SAM.liste;return auf(h+closeB);coll=collListe();auf(`<h2>Sammlung</h2><p>Gesperrtes ziehst du aus Packs. Tipp eine Karte an.</p>${ARTL()}<div class="grid">${coll.map((e,i)=>e.r?`<button class="cell" data-a="collg" data-i="${i}"><span class="${e.zu?'lock':''}">${tal(e.r)}</span>${e.zu?'Gesperrt':REL[e.r].n}</button>`:`<div class="cell"><div class="${e.zu?'lock':''}">${card(e.c,'button',`data-a="collg" data-i="${i}"`)}</div>${e.zu?'Gesperrt':''}</div>`).join('')}</div>${closeB}`)},
 collg(i){gross(coll,+i)},
 deck(){if(busy)return;const l=sorted();coll=l.map(c=>({c}));auf(`<h2>Dein Deck</h2><p>${S.deck.length} Karten. Tipp eine an.</p>${S.rel.length?`<div class="row" style="margin-bottom:14px">${S.rel.map(r=>`<button class="tal tm tm-${tst(S,r)}" data-a="rinfo" data-i="${r}" aria-label="${REL[r].n}"><img src="${relUri(r)}" alt="">${kerbchen(tst(S,r))}</button>`).join('')}</div>`:''}<div class="grid">${l.map((c,i)=>card(c,'button',`data-a="collg" data-i="${i}"`)).join('')}</div>${closeB}`)},
 pk(i){const p=onPick;gross(p.list.map(c=>({c})),+i,{knopf:()=>p.verb,tu:e=>{modal.hidden=true;p.fn(e.c)}})},
 relg(i){const shp=S.scr=='shop';gross(offer.rel.map(r=>({r})),+i,{knopf:()=>shp?'Kaufen für 45':'Diesen nehmen',tu:(e,i)=>A.rel(i)})},
 // Opfer und Pack nach dem Sieg
 beute(){offer.offen=1;save();reward()},opfer(){sfx('tap',2);opferWahl()},opfz(){reward()},
 hrtz(){if(busy)return;offer.hart=0;save();reward()},
 hrtw(u){if(busy)return;if(hrt==u)return A.hrtj();hrt=+u;sfx('tap',3);document.querySelectorAll('.opfer .card').forEach(b=>b.classList.toggle('dran',b.dataset.i==hrt));$('#hrj').disabled=false;$('#hrj').textContent=`${nm(def(byU(S,hrt)))} härten`},
 async hrtj(){if(busy||!hrt)return;busy=true;const c=byU(S,hrt),el=$(`.opfer [data-i="${hrt}"]`);haerten(S,c);offer.hart=0;save();$('.opfb').style.visibility='hidden';$('#opt').innerHTML=`<b>${nm(def(c))} ist jetzt unzerbrechlich.</b>`;
  if(typeof haertenZeigen=='function')await haertenZeigen(el,c);else{sfx('kerbe');wackel(el,6,260);await sleep(300);el.outerHTML=card(c,'div');sfx('block');await sleep(1100)}busy=false;reward()},
 opfw(u){if(busy)return;if(opf==u)return A.opfj();opf=+u;sfx('tap',3);document.querySelectorAll('.opfer .card').forEach(b=>b.classList.toggle('dran',b.dataset.i==opf));const c=byU(S,opf);$('#opt').innerHTML=bossHat([...(S.grave||[]),c.id],1);$('#opj').disabled=false;$('#opj').textContent=`${nm(def(c))} opfern`},
 async opfj(){if(busy||!opf)return;busy=true;geopfert=byU(S,opf);const jk=opfern(S,geopfert);offer.offen=1;save();$('.opfb').style.visibility='hidden';
  if(jk){sfx('leg');$('#opt').innerHTML='<b>Schon drei zerbrochen: Ein Joker wächst in dein Deck.</b>';await sleep(1300)}busy=false;reward();geopfert=null},
 // Kampf
 tap(i){if(busy)return;i=+i;if(S.f.web==i){sfx('nein');return upd('Diese Karte ist für diese Runde festgewebt.')}if(sel.includes(i))sel=sel.filter(u=>u!=i);else if(sel.length<5)sel.push(i);else{sfx('nein');return upd('Mehr als 5 Karten gehen nicht.')}sfx('tap',sel.length);upd();coach()},
 ordnen(){if(busy||S.tut)return;nach=!nach;sfx('tausch');fight()},komb(){if(!busy)auf(`<h2>Kombis</h2>${combos()}${FARB()}${closeB}`)},
 swap(){if(busy||!sel.length||!S.f.swaps)return;if(S.tut)S.f.tn++;swap(S,sel);sel=[];sfx('tausch');fight()},play,
 // Lauf
 node(i){const j=+i,n=S.map[S.row+1][j];S.row++;S.col=j;S.path.push(j);offer=null;sel=[];old=[];sfx('schritt');if(n.f){startFight(S,n,S.row);draw()}else go({e:'event',s:'shop',r:'rest'}[n.t])},
 rel(i){const r=offer.rel[i];if(S.scr=='shop'){if(!pay(45))return;S.rel.push(r);offer.rel=[];return shop()}S.rel.push(r);sfx('nimm');if(S.scr=='start')return next();offer.rel=null;reward()},
 skip(){if(offer.rel?.length){offer.rel=null;reward()}else next()},map:next,
 heal(){if(pay(18)){S.hp=Math.min(S.max,S.hp+20);offer.heal=0;shop()}},
 rem(){if(S.gold<15)return pay(15);pickCard('Welche verbrennen?','Sie ist dann für immer weg.',sorted(),'Verbrennen',c=>{pay(15);sfx('feuer');S.deck=S.deck.filter(x=>x!=c);offer.rem=0;shop()})},
 sleep(){sfx('feuer');S.hp=Math.min(S.max,S.hp+25);next()},
 sand(){const l=sorted().filter(c=>c.k>0&&!c.fest);if(!l.length){$('.in>p').textContent='Keine deiner Karten hat Kerben.';return}pickCard('Welche glätten?','Alle Kerben verschwinden.',l,'Glätten',c=>{c.k=0;next()})},
 ev(i){offer.res=EV[offer.ev].o[i][2]();event()}};
const handGross=u=>{if(blind(u))return upd('Umgedreht. Was es ist, siehst du erst beim Ausspielen.');const h=S.f.hand.filter(u=>!blind(u));gross(h.map(u=>({c:byU(S,u),u})),h.indexOf(u),S.tut?{}:{knopf:e=>S.f.web==e.u?'':sel.includes(e.u)?'Abwählen':sel.length<5?'Auswählen':'',tu:e=>A.tap(e.u)})};

// ===== Menüs und Auswahl: Titel, Talismanwahl, Wegwahl, Beute, Händler, Rast, Ereignis, Ende, Pause =====
// Jeder Bildschirm hat zwei Hälften: .mn-oben (Bild, Figur, Titel) und .mn-unten (alles zum Antippen).
// So lassen sie sich später auf zwei Bildschirme verteilen. Aussehen: menue/menue.css, Bilder: menue/bilder/.
const MB=n=>`menue/bilder/m-${n}.webp`;
const szene=(k,cl,o)=>show(`<div class="mn mn-${cl}">${o.kopf===0?'':top()}<div class="mn-oben${dk(k)}">${bg(k)}${o.figur||''}<div class="mn-titel"><h2>${o.t}</h2>${o.p?`<p>${o.p}</p>`:''}</div></div><div class="mn-unten"><div class="mn-rolle">${o.u}</div>${o.fuss?`<div class="mn-fuss row">${o.fuss}</div>`:''}</div></div>`);

// --- Eine Wahl: einmal antippen sucht aus, der Knopf unten (oder nochmal antippen) nimmt es ---
let WL=[],WA=null;
const wahl=l=>{WL=l;WA=null};
const optHtml=(o,i)=>`<button class="opt ${o.cl||''}" data-a="${o.a}" data-i="${o.i??i}" ${o.zu?'data-zu="1"':''}>${o.bild?`<span class="opt-b">${o.bild}</span>`:''}<span class="opt-t"><b>${o.n}</b>${o.gr?`<strong class="gr-${o.gr[0]}">${o.gr[1]}</strong>`:''}${o.t?`<span>${o.t}</span>`:''}${o.ch?`<em class="chips">${o.ch}</em>`:''}</span>${o.preis?`<i class="schildchen${o.zu?' zu':''}">${icon('c')}${o.preis}</i>`:''}</button>`;
const opts=(l,cl='')=>{wahl(l);return`<div class="opts n${l.length} ${cl}">${l.map(optHtml).join('')}</div>`};
const jaKnopf=(t='Such dir was aus')=>`<button class="tafel rot" id="ja" data-a="ja" disabled><b>${t}</b></button>`;
function tippe(a,i){const o=WL.find((o,j)=>o.a==a&&(o.i??j)==i);if(!o)return;if(WA==o)return A.ja();WA=o;sfx('tap',2);
 document.querySelectorAll('.opt').forEach(b=>b.classList.toggle('an',b.dataset.a==a&&b.dataset.i==i));
 const j=$('#ja');if(j){j.disabled=!!o.zu;j.innerHTML=`<b>${o.zu||o.ja}</b>`;if(!rm&&!o.zu)j.animate([{transform:'scale(.96)'},{transform:'scale(1.03)'},{transform:'none'}],{duration:220})}
 if(o.sagt&&$('.blase'))$('.blase').textContent=o.sagt}

// --- Talismane: die Wirkung groß, die Bedingung neben ---
const WIRKT={pfote:['m','+4 Multi','bei Paar und Zwei Paaren'],nagel:['m','×2 Multi','im ersten Zug jedes Kampfs'],kraehe:['m','+1 Multi','je Pik'],kerze:['p','+8 Punkte','je Herz'],baum:['m','+1 Multi','je Kerbe'],muenze:['c','+10 Münzen','nach jedem Kampf'],stuhl:['m','+4 Multi','bei höchstens 3 Karten'],sand:['t','+2 Tausche','in jedem Kampf'],spiegel:['t','4 statt 5','Karten für eine Straße'],band:['t','4 statt 5','Karten für einen Flush'],wuerfel:['m','+0 bis +10','Multi, jedes Mal neu'],schaedel:['m','+1 Multi','je zerbrochene Karte']};
const relOpt=(r,i,o={})=>{const w=WIRKT[r];return{a:'relg',i,n:REL[r].n,gr:w,t:w?w[2]:REL[r].t,bild:`<img src="${relUri(r)}" alt="">`,ja:`${REL[r].n} nehmen`,tu:()=>A.rel(i),cl:'opt-rel',...o}};

// --- Titel ---
let ersterTitel=1;
// Ein gewonnener Wald ist noch nicht vorbei: Dahinter steht die Burg
const vorbei=x=>x.S.scr=='end'&&!(x.offer?.w&&!inBurg(x.S));
function title(){
 const x=load('kerbholz-run2'),L=x?.S&&!vorbei(x)&&!x.S.tut?x.S:null,P=PACK.holz.p,a=P<=meta.sp||meta.gift,neu=ersterTitel&&!rm;ersterTitel=0;setOrt('titel');
 const wo=L&&(L.scr=='fight'?`Im Kampf: ${FOE[L.f.e].n}`:L.scr=='end'?'Vor der Zombie-Burg':L.scr=='start'?'Ganz am Anfang':`${inBurg(L)?'Zombie-Burg, ':''}Station ${Math.min(L.map.length,L.row+2)} von ${L.map.length}`);
 app.innerHTML=`<div class="mnt${neu?' auftritt':''}">${bg('titel')}<div class="mnt-bild"><h1>Kerbholz</h1><button class="mnt-kraehe" data-a="kraechz" aria-label="Die Krähe">${layers('kraehe')}</button></div>
 <div class="mnt-menue"><div class="mnt-schilder"><i class="seil"></i><i class="seil re"></i>
 ${x?.S&&!vorbei(x)?`<button class="tafel rot haupt" data-a="cont"><span><b>Weiterspielen</b><small>${L?`${wo} · ${L.hp} Leben`:'Übungskampf'}</small></span></button><button class="tafel dunkles" data-a="new"><b>Neuer Lauf</b></button>`:`<button class="tafel rot haupt" data-a="new"><b>${meta.tut2?'Neuer Lauf':'Spielen'}</b></button>`}
 ${meta.max>1?`<div class="stufe"><button data-a="stw" data-i="-1" aria-label="Leichter" ${meta.st>1?'':'disabled'}>‹</button><span><b>Stufe ${meta.st}</b><i>${Array.from({length:meta.st},()=>`<img src="${MB('kerbe')}" alt="">`).join('')}</i></span><button data-a="stw" data-i="1" aria-label="Schwerer" ${meta.st<meta.max?'':'disabled'}>›</button></div>`:''}
 <button class="tafel ${a?'gold':'dunkles'} packs" data-a="laden"><img src="${packUri('holz')}" alt=""><span><b>Sammelpacks</b><small>${meta.gift?'Eins ist geschenkt':a?`Du hast ${meta.sp} Späne`:`Noch ${P-meta.sp} Späne bis zum nächsten`}</small>${a?'':`<u><i style="transform:scaleX(${meta.sp/P})"></i></u>`}</span></button></div>
 <nav class="mnt-leiste">${[['coll','buch','Sammlung',`${POOL.filter(k=>unlocked(meta,'c:'+k)).length} von ${POOL.length}`],['help','frage','So geht’s','Regeln'],['menu','horn','Ton','Musik, Klang']].map(([a,b,t,s])=>`<button data-a="${a}"><img src="${MB(b)}" alt=""><b>${t}</b><small>${s}</small></button>`).join('')}</nav></div></div>`}

// --- Sammelpacks. Den Satz mit den Spänen braucht karten/patch.py als Anker für die Stufenleiste ---
const packSatz=()=>`<div class="packsatz"><span><img src="${packUri('holz')}" alt=""><span><b>Sammelpack</b>Schaltet Karten für immer frei</span></span><i aria-hidden="true"></i><span><img src="${packUri('lauf')}" alt=""><span><b>Beutepack</b>Dort findest du sie im Lauf</span></span></div>`;
function laden(){setOrt('laden');const x=load('kerbholz-run2')?.S;
 app.innerHTML=`<div class="laden${dk('laden')}">${bg('laden')}<div class="top"><span class="gold">${meta.sp} Späne</span><span class="sp1"></span>${x&&!vorbei(load('kerbholz-run2'))?'<button class="red" data-a="cont">Weiterspielen</button>':''}<button class="dark" data-a="home">Zum Titel</button></div><h2>Sammelpacks</h2>${packSatz()}<p>Jeder Lauf startet mit den 32 Skatkarten. Späne gibt’s nach jedem Lauf.</p>${stufenLeiste()}<div class="regal">${Object.keys(PACK).map(k=>{const g=k=='holz'&&meta.gift;return`<button class="ware" data-a="kauf" data-i="${k}" ${g||meta.sp>=PACK[k].p?'':'disabled'}><img src="${packUri(k)}" alt=""><b>${PACK[k].n}</b><small>${PACK[k].t}</small><i>${g?'Geschenkt':PACK[k].p+' Späne'}</i></button>`}).join('')}</div><div class="brett"></div></div>`}

// --- Der allererste Bruch: einmal sagen, dass das so gehört und woher Nachschub kommt. play() wartet, bis es zu ist ---
async function ersterBruch(){if(meta.bruch1||S.tut||inBurg(S))return;meta.bruch1=1;put('kerbholz-meta',meta);
 const z=(b,n,t)=>`<li><img src="${b}" alt=""><span><b>${n}</b>${t}</span></li>`;
 auf(`<div class="mnp bruch"><h2>Zerbrechen gehört dazu</h2><p>Der letzte Schlag zählt doppelt, dann ist die Karte für diesen Lauf weg. Nachschub gibt’s so:</p><ul>${z(packUri('lauf'),'Beutepack','Nach jedem Sieg, wenn du eine Karte opferst')}${z(relUri('muenze'),'Händler','Verkauft Beutepacks für Münzen')}${z('grafik/bilder/sp-joker.webp','Joker','Wächst aus drei zerbrochenen Karten')}</ul><button class="tafel rot" data-a="close"><b>Weiter</b></button></div>`);
 while(!modal.hidden)await sleep(80)}

// --- Talisman zum Start ---
function start(){setOrt('titel');offer=offer||{rel:relOffer(S,meta,3)};
 szene('titel','start',{kopf:0,t:'Nimm einen Talisman mit',p:'Er wirkt den ganzen Lauf.',figur:`<img class="fig fig-k" src="${foeUri('kraehe')}" alt="">`,u:opts(offer.rel.map((r,i)=>relOpt(r,i)),'hoch'),fuss:`<button class="tafel dunkles neben" data-a="quit"><b>Zurück</b></button>${jaKnopf()}`})}

// --- Wegwahl ---
const ZN={k:()=>nodeUri('k'),x:()=>relUri('schaedel'),e:()=>MB('auge'),s:()=>relUri('muenze'),r:()=>nodeUri('r'),b:()=>inBurg(S)?'data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A//www.w3.org/2000/svg%22%20viewBox%3D%220%200%20100%20100%22%20width%3D%22200%22%20height%3D%22200%22%3E%3Cpath%20d%3D%22M14%2082L8%2030L30%2050L50%2014L70%2050L92%2030L86%2082Z%22%20fill%3D%22%23150c10%22%20stroke%3D%22%23150c10%22%20stroke-width%3D%2212%22%20stroke-linejoin%3D%22round%22/%3E%3Cpath%20d%3D%22M18%2078L13%2038L31%2055L50%2022L69%2055L87%2038L82%2078Z%22%20fill%3D%22%23f0c04a%22/%3E%3Cpath%20d%3D%22M50%2022L69%2055L87%2038L82%2078H58Z%22%20fill%3D%22%23b98a3c%22/%3E%3Cpath%20d%3D%22M18%2066H82V72H18Z%22%20fill%3D%22%23150c10%22/%3E%3Cpath%20d%3D%22M50%2040L57%2051L50%2062L43%2051Z%22%20fill%3D%22%23c1222f%22%20stroke%3D%22%23150c10%22%20stroke-width%3D%223%22/%3E%3Cpath%20d%3D%22M19%2046L27%2060M38%2050L34%2062M22%2056L27%2064%22%20stroke%3D%22%23fff0c0%22%20stroke-width%3D%223%22/%3E%3C/svg%3E':MB('axt')};
const chip=(b,t,c='')=>`<span class="chip ${c}">${b?`<img src="${b}" alt="">`:''}${t}</span>`;
const stab=()=>`<div class="stab" role="img" aria-label="Station ${S.row+2} von ${S.map.length}">${S.map.map((r,i)=>`<span class="${i<=S.row?'war':i==S.row+1?'jetzt':'kommt'}${i==S.map.length-1?' boss':''}">${i<=S.row?`<img class="kerb" src="${MB('kerbe')}" alt="">`:[...new Set(r.slice(0,2).map(n=>n.t))].map(t=>`<img src="${ZN[t]()}" alt="">`).join('')}</span>`).join('')}</div>`;
function wegInfo(n){
 const m=(n.t=='x'?34:20)+faehrgeld(S),row=S.row+1;
 if(n.f){const F=FOE[n.f],lp=Math.round((inBurg(S)?BURGHP[row]*F.h:n.f=='boss'?ROWHP[7]:ROWHP[row]*F.h)*hpMul(S)/10)*10,h=Math.max(...F.mv.filter(x=>x[0]=='a').map(x=>x[1])),z=n.t=='b'?0:Math.round(h*1.35*(1+.12*(S.st-1)));
  return{n:F.n,q:typeof F.q=='function'?F.q({max:lp,hp:lp}):F.q||'Keine Tricks, haut einfach zu',ri:chip('',`${icon('h')}${lp} Leben`,'rot')+(z?chip('',`Schlägt bis ${z}`,'rot'):''),
   be:n.t=='b'?'<span class="chip gold">Gewinn den Lauf</span>':chip('',`${icon('c')}${m}`,'gold')+chip(packUri('lauf'),'Beutepack')+(n.t=='x'?chip(relUri('schaedel'),'Talisman')+(S.gehaertet?'':chip('','Karte härten')):'')}}
 return{e:{n:inBurg(S)?'Etwas in den Mauern':'Etwas im Wald',q:'Niemand weiß, was dich da erwartet',ri:chip('','Kann wehtun','rot'),be:chip('','Kann sich lohnen','gold')},
  s:{n:'Der Händler',q:`Du hast ${S.gold} Münzen dabei`,ri:'',be:chip(packUri('lauf'),'Beutepack')+chip(relUri('muenze'),'Talisman')+chip(nodeUri('h'),'Heiltrank')},
  r:{n:inBurg(S)?'Kaminzimmer':'Lagerfeuer',q:inBurg(S)?'Schlafen, glätten oder Untote verbrennen':'Eins von beiden, dann geht’s weiter',ri:'',be:chip(nodeUri('h'),'25 Leben')+chip(relUri('sand'),'Kerben weg')}}[n.t]}
let geht=0;
function map(){const row=S.map[S.row+1].slice(0,2),g=S.grave||[];geht=0;setOrt(inBurg(S)?'burghof':'kreuzweg');
 show(`<div class="ways mn-weg">${top()}<div class="wegkopf">${stab()}<button class="bosshat" data-a="${bossAn()?'bossk':'nix'}"><img src="${foeUri(burgBoss())}" alt=""><span>${bossHat(g)}</span></button></div><div class="wege n${row.length}">${row.map((n,j)=>{const w=wegInfo(n);
  return`<button class="weg weg-${n.t} door" data-a="node" data-i="${j}">${bg(nodeOrt(n),{still:1,nr:j})}<img class="weg-f" src="${n.f?foeUri(n.f):placeUri(n.t)}" alt=""><i class="art"><img src="${ZN[n.t]()}" alt="">${n.t=='b'?'Der letzte Kampf':NN[n.t]}</i><span class="weg-t"><b>${w.n}</b><span>${w.q}</span>${w.ri?`<em class="chips"><u>Gefahr</u>${w.ri}</em>`:''}<em class="chips"><u>${n.t=='s'?'Er hat':n.t=='r'?'Du kriegst':'Beute'}</u>${w.be}</em></span></button>`}).join('')}</div></div>`)}

// --- Nach dem Sieg ---
const trophaee=()=>`<div class="troph"><img src="${MB('trophaee')}" alt=""><img class="tier" src="${foeUri(S.f.e)}" alt=""></div>`;
function reward(){
 if(offer.offen)return oeffnen('lauf',offer.cards.map(k=>({key:'c:'+k})),1,i=>{S.deck.push(mk(offer.cards[i]));next()},geopfert);
 const k=S.f.e,R=offer.rel?.length;setOrt(k,'kreuzweg');if(!R&&offer.hart)return hartWahl();
 const kopf={t:`${FOE[k].n} erlegt`,p:`<span class="plusm">${icon('c')}+${offer.m}</span> Münzen`,figur:trophaee()};
 if(R)return szene(k,'beute',{...kopf,u:`<h3>${steigbar(S).length?'Nimm einen neuen oder verbessere einen':'Nimm einen Talisman'}</h3>${opts([...offer.rel.map((r,i)=>relOpt(r,i)),...(steigbar(S).length?[smOpt()]:[])],'hoch')}`,fuss:`<button class="tafel dunkles neben" data-a="skip"><b>Keinen</b></button>${jaKnopf()}`});
 szene(k,'beute',{...kopf,u:beute()})}
const beute=()=>`<button class="opt packopt" data-a="${frei()?'beute':'opfer'}"><span class="opt-b"><img src="${packUri('lauf')}" alt=""></span><span class="opt-t"><b>Beutepack aufreißen</b><strong class="${frei()?'gr-p':'gr-l'}">${frei()?'Umsonst':'Kostet eine Karte'}</strong><span>${offer.cards.length} Karten, eine kommt für diesen Lauf in dein Deck</span></span></button>${offer.schm===0?'':smZeile()}<button class="bosszeile" data-a="${bossAn()?'bossk':'nix'}"><img src="${foeUri(burgBoss())}" alt=""><span>${bossHat(S.grave||[])}${frei()?'':inBurg(S)?' Geopferte Skatkarten stehen untot wieder auf.':`${S.grave?.length?'. ':' '}Was du opferst, bekommt er auch.`}</span></button><button class="tafel dunkles weiter" data-a="skip"><b>Ohne Pack weiterziehen</b></button>`;

// --- Händler ---
const RUFE=['„Alles gebraucht, nichts gestohlen.“','„Anfassen kostet nichts. Noch.“','„Für dich mach ich denselben Preis.“'];
function shop(){
 if(offer?.open)return oeffnen('lauf',offer.open.map(k=>({key:'c:'+k})),1,i=>{S.deck.push(mk(offer.open[i]));offer.open=null;save();shop()});
 if(!offer)offer={rel:relOffer(S,meta,1),pack:1,heal:1,rem:1};const wo=nodeOrt({t:'s'});setOrt(wo,'haendler');
 const w=(n,o)=>({...o,preis:n,zu:o.voll||(S.gold<n?`Dir fehlen ${n-S.gold} Münzen`:'')}),l=[];
 if(offer.pack)l.push(w(24,{a:'rpack',n:'Beutepack',t:'4 Karten, eine kommt in dein Deck',bild:`<img src="${packUri('lauf')}" alt="">`,ja:'Pack kaufen für 24',tu:()=>K.rpack(),sagt:'„Frisch gefüllt. Von wem, sag ich nicht.“'}));
 offer.rel.forEach((r,i)=>l.push(w(45,relOpt(r,i,{ja:`${REL[r].n} kaufen für 45`,sagt:'„Der Vorbesitzer braucht ihn nicht mehr.“'}))));
 if(offer.heal){const h=Math.min(S.max,S.hp+20);l.push(w(18,{a:'heal',n:'Heiltrank',gr:['h',`+${h-S.hp} Leben`],t:`Von ${S.hp} auf ${h}`,bild:`<img src="${nodeUri('h')}" alt="">`,voll:h==S.hp?'Du bist schon gesund':'',ja:'Trinken für 18',tu:()=>K.heal(),sagt:'„Nicht dran riechen. Einfach runter damit.“'}))}
 if(offer.rem)l.push(w(15,{a:'rem',n:'Karte verbrennen',t:'Eine schwache Karte ist für immer weg',bild:`<img src="${nodeUri('r')}" alt="">`,ja:'Karte aussuchen, 15 Münzen',tu:()=>K.rem(),sagt:'„Feuer frisst alles. Such eine aus.“'}));
 szene(wo,'laden',{t:'Der Händler',figur:`<img class="fig fig-h" src="${placeUri('s')}" alt=""><div class="blase">${RUFE[S.row%RUFE.length]}</div>`,u:l.length?opts(l,'waren'):'<h3>„Mehr hab ich nicht. Raus jetzt.“</h3>',fuss:`<button class="tafel dunkles${l.length?' neben':''}" data-a="map"><b>Weiterziehen</b></button>${l.length?jaKnopf():''}`})}

// --- Rast ---
function rest(){const wo=nodeOrt({t:'r'}),hz=inBurg(S)?heizbar(S):[];setOrt(wo);const h=Math.min(S.max,S.hp+25),n=S.deck.filter(c=>c.k>0&&!c.fest).length;
 szene(wo,'rast',{t:inBurg(S)?'Das Kaminzimmer':'Ein Feuer im Wald',p:'Du hast Zeit für eine Sache.',u:opts([
  {a:'sleep',n:'Schlafen',gr:['h',`+${h-S.hp} Leben`],t:h==S.hp?'Du bist schon ganz gesund':`Von ${S.hp} auf ${h}`,bild:`<img src="${nodeUri('h')}" alt="">`,ja:'Schlafen',tu:()=>K.sleep()},
  {a:'sand',n:'Kerben glätten',gr:['t','Wie neu'],t:n?`Eine Karte verliert alle Kerben. ${n} ${n>1?'haben':'hat'} welche.`:'Keine deiner Karten hat Kerben',bild:`<img src="${relUri('sand')}" alt="">`,zu:n?'':'Keine Karte hat Kerben',ja:'Karte aussuchen',tu:()=>K.sand()},...(inBurg(S)?[{a:'scheitw',n:'Scheiterhaufen',gr:['l','Untote weg'],t:hz.length?`Verbrennt ${hz.length>1?`deine ${hz.length} schwächsten Untoten`:'deinen Untoten'}: ${hz.map(c=>nm(def(c))).join(', ')}`:'Du hast keine Untoten',bild:`<img src="${nodeUri('r')}" alt="">`,zu:hz.length?'':'Keine Untoten im Deck',ja:'Verbrennen',tu:()=>A.scheit()}]:[])],'hoch'),fuss:jaKnopf('Was machst du?')})}

// --- Ereignisse: oben, was passiert, unten, was es kostet und bringt ---
const EVC=[[[['l','−8 Leben'],['p','+1 Talisman']],[['z','Nichts passiert']]],[[['l','1 Kerbe in jede Karte'],['c','+45 Münzen']],[['c','+10 Münzen']]],[[['l','Schwächste Karte weg'],['p','+1 besondere Karte']],[['c','+15 Münzen']]]];
function event(){if(!offer)offer={ev:rnd(3)+(inBurg(S)?3:0)};const e=EV[offer.ev],k=evOrt(),f=offer.fund;setOrt(k);
 if(offer.res)return szene(k,'ereignis',{t:e.h,u:`<div class="fund">${f?.r?`<span class="fund-r"><img src="${relUri(f.r)}" alt=""></span>`:f?.c?card(f.c,'div'):''}<p>${offer.res}</p></div>`,fuss:'<button class="tafel rot" data-a="map"><b>Weiterziehen</b></button>'});
 szene(k,'ereignis',{t:e.h,p:e.t,u:opts(e.o.map((o,i)=>({a:'ev',i,n:o[0],ch:EVC[offer.ev]?.[i]?.map(([c,t])=>`<span class="chip c-${c}">${t}</span>`).join(''),t:EVC[offer.ev]?'':o[1],ja:o[0],tu:()=>K.ev(i)})),'text'),fuss:jaKnopf('Was machst du?')})}

// --- Ende des Laufs ---
function end(){const o=offer,k=['blut','eisen','holz'].find(k=>meta.sp>=PACK[k].p),ort=S.f?fightOrt():'titel',P=PACK.holz.p;setOrt(ort,'titel');
 szene(ort,'ende'+(o.w?' sieg':''),{kopf:0,t:o.w?inBurg(S)?'Der Totenkönig fällt':'Der Holzfäller fällt':'Du bist Kleinholz',p:o.w?inBurg(S)?'Wald und Zombie-Burg geschafft':`Hinter dem Wald steht eine Burg. Stufe ${S.st+1} ist jetzt auch offen.`:S.hp>0?'Du hast aufgegeben.':`${FOE[S.f.e].n} hat dich erwischt`,figur:S.f?o.w?trophaee():`<img class="fig" src="${foeUri(S.f.e)}" alt="">`:'',
  u:`<div class="bilanz"><span><b>${S.wins}</b>${S.wins==1?'Kampf':'Kämpfe'} gewonnen</span><span><b>${S.best}</b>härtester Treffer</span><span><b>${S.broken}</b>${S.broken==1?'Karte':'Karten'} zerbrochen</span></div><div class="spaene"><b>+${o.gain} Späne</b><span>Du hast ${meta.sp}${k?`. Das reicht für ein ${PACK[k].n}.`:`, noch ${P-meta.sp} bis zum nächsten Sammelpack`}</span>${k?'':`<u><i style="transform:scaleX(${Math.min(1,meta.sp/P)})"></i></u>`}</div>${k?`<button class="opt packopt" data-a="direkt" data-i="${k}"><span class="opt-b"><img src="${packUri(k)}" alt=""></span><span class="opt-t"><b>${PACK[k].n} aufreißen</b><strong class="gr-c">${PACK[k].p} Späne</strong><span>Sammelpack: Was drin ist, bleibt für immer freigeschaltet</span></span></button>`:''}`,
  fuss:`<button class="tafel dunkles neben" data-a="home"><b>${o.w&&!inBurg(S)?'Später':'Zum Titel'}</b></button>${o.w&&!inBurg(S)?'<button class="tafel rot" data-a="burg"><b>In die Zombie-Burg</b></button>':'<button class="tafel rot" data-a="new"><b>Neuer Lauf</b></button>'}`})}

// --- Kampf: Kombis aus der Hand vorschlagen, Schaden im Balken zeigen ---
let kbHand='',kbList=[];
function kombisInHand(){const f=S.f,h=f.hand.filter(u=>u!=f.web&&!blind(u)),key=h.join()+f.web+f.hp;if(key==kbHand)return kbList;kbHand=key;const c=h.map(u=>byU(S,u)),best={};let jk=0;
 for(let m=1;m<1<<c.length;m++){const a=c.filter((_,i)=>m>>i&1);if(a.length>5)continue;jk=a.filter(x=>x.id=='joker').length;if(jk>1)continue;const k=detect(a,S);if(k=='einzel')continue;const w=a.reduce((s,x)=>s+Math.min(20,PT(def(x).v))+5*x.k,0)-a.length*100;if(!best[k]||w>best[k].w)best[k]={w,u:a.map(x=>x.u)}}
 const wert=k=>{const[p,m]=comboBase(k,S);return p*m};return kbList=Object.keys(best).sort((a,b)=>wert(b)-wert(a)).slice(0,3).map(k=>({k,u:best[k].u}))}
function nachUpd(q){const f=S.f;if(!f)return;if(blindUpd())q=null;let t=$('.tipps');
 if(!S.tut&&!sel.length&&!busy){if(!t){$('.low').insertAdjacentHTML('afterbegin','<div class="tipps"></div>');t=$('.tipps')}const l=kombisInHand();t.innerHTML=l.length?`<span>In deiner Hand:</span>${l.map(x=>`<button data-a="kombi" data-i="${x.k}">${COMBO[x.k][0]}</button>`).join('')}`:'';t.hidden=false}else if(t)t.hidden=true;
 // Was dieser Zug wegnimmt, blinkt im Balken: beim Gegner dein Schaden, bei dir sein Schlag
 const zeig=(b,von,bis,max)=>{if(!b)return;let i=b.querySelector('i.gleich');if(!i){b.insertAdjacentHTML('beforeend','<i class="gleich"></i>');i=b.querySelector('i.gleich')}const w=Math.max(0,von-bis)/max;i.hidden=w<=0;i.style.left=`calc(5px + (100% - 10px)*${Math.max(0,bis)/max})`;i.style.width=`calc((100% - 10px)*${w})`};
 zeig($('#ehp'),f.hp,Math.max(0,f.hp-(q?Math.max(0,q.dmg-f.arm):0)),f.max);
 const it=intent(S),bl=schutzWert(q?.bl||0),tot=q&&!q.vage&&q.dmg-f.arm>=f.hp,a=it.t=='a'?it.v*(f.e=='schlange'&&!bl?2:1):it.t=='k'?kSchaden(f):0,hp=Math.max(1,Math.min(S.max,S.hp+(q?.heal||0))-(q?.self||0));
 zeig($('#php'),S.hp,tot?S.hp:Math.min(S.hp,hp-Math.max(0,a-bl)-bissWert()),S.max)}

// --- Aktionen. K merkt sich die alten, weil jetzt erst ausgesucht und dann bestätigt wird ---
const frage=(t,p,ja,a,nein='Doch nicht')=>auf(`<div class="mnp frage"><h2>${t}</h2><p>${p}</p><button class="tafel rot" data-a="${a}"><b>${ja}</b></button><button class="tafel dunkles" data-a="close"><b>${nein}</b></button></div>`);
const K={...A};
const vor=n=>i=>tippe(n,+(i??0));
Object.assign(A,{
 nix(){},ja(){const o=WA;if(!o)return;if(o.zu){sfx('nein');return wackel($('#ja'),5,240)}WA=null;o.tu()},
 relg:vor('relg'),rpack:vor('rpack'),heal:vor('heal'),rem:vor('rem'),sleep:vor('sleep'),sand:vor('sand'),ev:vor('ev'),
 kraechz(){sfx('ruf','kraehe');const e=$('.mnt-kraehe');if(rm||!e)return;folgSpiel(e,'h');e.children[1]?.animate([{},{transform:'rotate(-9deg)'},{transform:'rotate(8deg) translateY(3%)'},{}],{duration:520});e.children[2]?.animate([{},{transform:'rotate(38deg)'},{transform:'rotate(-10deg)'},{transform:'rotate(24deg)'},{}],{duration:620});const[x,y,w]=mitte(e);burst(x-w*.1,y,14,{t:'span',c:[INK,INK,BONE],v:380,g:300,s:13,l:1.1})},
 stw(n){meta.st=Math.max(1,Math.min(meta.max,meta.st+ +n));sfx('kerbe');put('kerbholz-meta',meta);title()},
 async new(){const y=load('kerbholz-run2'),x=y?.S;if(!S&&x&&!x.tut&&!vorbei(y)&&meta.tut2)return frage('Neu anfangen?',`Dein alter Lauf an Station ${Math.min(x.map.length,x.row+2)} ist dann vorbei.`,'Neuer Lauf','neu2');A.neu2()},
 async neu2(){modal.hidden=true;const b=$('.mnt [data-a=new]');if(b&&!busy&&!rm){busy=true;sfx('kerbe');const[x,y]=mitte(b);burst(x,y,20,{t:'span',c:['#c98a4a',BONE,RED],v:420});b.animate([{},{transform:'translateY(8px) rotate(-1.5deg) scale(.97)'},{}],{duration:200});await sleep(230);busy=false}K.new()},
 async node(i){if(geht||busy)return;const e=document.querySelectorAll('.weg'),b=e[+i];if(!b||rm)return K.node(i);geht=1;sfx('tap',3);
  e.forEach(o=>o==b?o.animate([{transform:'none'},{transform:'scale(1.035)'}],{duration:260,easing:'cubic-bezier(.2,1.5,.4,1)',fill:'forwards'}):o.animate([{opacity:1},{opacity:.12,transform:'scale(.95)'}],{duration:220,fill:'forwards'}));await sleep(330);geht=0;K.node(i)},
 kombi(k){if(busy)return;const x=kbList.find(x=>x.k==k);if(!x)return;sel=x.u.slice();sfx('tap',sel.length);upd();coach()},
 ab(){if(busy||S?.scr!='fight'||S.tut||!sel.length)return;sel=[];sfx('tap',1);upd()},
 menu(){if(busy)return;const s=(k,b,t)=>`<button class="regler" data-a="schalt" data-i="${k}" role="switch" aria-checked="${!!meta[k]}"><img src="${MB(b)}" alt=""><b>${t}</b><i></i></button>`,z=(a,b,t)=>`<button data-a="${a}"><img src="${b}" alt=""><b>${t}</b></button>`,L=S&&!S.tut&&S.scr!='end';
  auf(`<div class="mnp"><h2>${S?'Pause':'Ton'}</h2><button class="tafel rot" data-a="close"><b>${S?'Weiterspielen':'Fertig'}</b></button><div class="reglerei">${s('mus','laute','Musik')}${s('snd','horn','Geräusche')}</div>${S?`<nav class="mnt-leiste">${L?z('deck',MB('karten'),'Dein Deck'):''}${S.scr=='fight'?z('komb',MB('buch'),'Kombis'):''}${z('help',MB('frage'),'So geht’s')}${L?z('laden',packUri('holz'),'Sammelpacks'):''}${z('quit',MB('tor'),'Zum Titel')}${L?z('aufg',MB('fahne'),'Aufgeben'):''}</nav><p>Dein Lauf wird immer gespeichert.</p>`:''}</div>`)},
 aufg(){frage('Lauf aufgeben?',`Du bekommst die Späne für ${S.wins} ${S.wins==1?'gewonnenen Kampf':'gewonnene Kämpfe'}, aber der Lauf ist vorbei.`,'Aufgeben','aufg2')},aufg2(){modal.hidden=true;finish(false)},
 ev(i){tippe('ev',+i)}});
K.ev=i=>{const r=S.rel.length,u=new Set(S.deck.map(c=>c.u));offer.res=EV[offer.ev].o[i][2]();const n=S.deck.find(c=>!u.has(c.u));offer.fund=S.rel.length>r?{r:S.rel[r]}:n?{c:n}:null;if(offer.fund)sfx('leg');else sfx('nimm');event()};
// Für Tastatur und Controller (menue/steuer.js)
window.KB_TU=(a,i)=>{const b=[...document.querySelectorAll(`[data-a="${a}"]`)].find(b=>!b.disabled&&b.offsetParent);if(b)b.click();else if(a=='ab')A.ab();return!!b};

// ===== Talisman verbessern: nach jedem Sieg für Münzen, nach dem Harten Kampf auch umsonst statt eines neuen. Höchstens einer je Sieg =====
let SM=null; // frei (Harter Kampf) oder kauf
const smPreis=r=>SM=='kauf'?TPREIS[tst(S,r)]:0;
// Neben den neuen Talismanen nach dem Harten Kampf
function smOpt(o={}){const l=steigbar(S);return{a:'smo',n:'Talisman verbessern',gr:['m','Stufe hoch'],t:l.length==1?`${REL[l[0]].n} wird stärker`:'Einer von deinen wird stärker',bild:l.length?talImg(l[0],tst(S,l[0])+1):`<img src="${relUri('nagel')}" alt="">`,zu:l.length?'':'Nichts zu verbessern',ja:'Talisman aussuchen',tu:()=>schmiede('frei'),...o}}
// Unter dem Beutepack: antippen zeigt, was jeder Talisman würde, auch wenn die Münzen noch nicht reichen
function smZeile(){const l=steigbar(S);if(!l.length)return'';const r=l.slice().sort((a,b)=>tst(S,a)-tst(S,b))[0],p=TPREIS[tst(S,r)],arm=S.gold<p;
 return`<button class="opt smzeile" data-a="smk"><span class="opt-b">${talImg(r,tst(S,r))}</span><span class="opt-t"><b>Talisman verbessern</b><span>${arm?`Dir fehlen noch ${p-S.gold} Münzen`:l.length>1?'Einer von deinen wird stärker':`${REL[r].n} wird stärker`}</span></span><i class="schildchen${arm?' zu':''}">${icon('c')}${p}</i></button>`}
function schmiede(wo){SM=wo;const l=steigbar(S),ort=S.f.e;setOrt(ort,'kreuzweg');
 szene(ort,'schmiede',{t:'Talisman verbessern',p:'Welcher soll stärker werden?',figur:'<div class="smf" id="smf"></div>',
  u:opts(l.map((r,i)=>{const n=tst(S,r),a=TST[r][n-1],b=TST[r][n],p=smPreis(r);return{a:'smw',i,n:REL[r].n,gr:[WIRKT[r][0],b[0]],t:b[1],ch:`<span class="chip smalt">Bisher ${a[0]}${a[1]==b[1]?'':' '+a[1]}</span>`,bild:talImg(r,n),preis:p,zu:S.gold<p?`Dir fehlen ${p-S.gold} Münzen`:'',ja:`${p?"":"Auf "}Stufe ${ROEM[n+1]} ${p?`für ${p} Münzen`:'bringen'}`,cl:'opt-rel',tu:()=>schmieden(r)}}),'schm'),
  fuss:`<button class="tafel dunkles neben" data-a="smz"><b>Zurück</b></button>${jaKnopf()}`})}
// Drei Schläge, dann sitzt die neue Stufe
async function schmieden(r){if(busy)return;const p=smPreis(r),wo=SM;if(p&&!pay(p))return;busy=true;const n=steigern(S,r),F=$('#smf');
 offer.schm=0;if(wo=='frei')offer.rel=null;
 $('.top .gold').innerHTML=icon('c')+S.gold;$('.mn-unten').classList.add('smweg');$('.mn-titel h2').textContent=REL[r].n;$('.mn-titel p').textContent=`Stufe ${ROEM[n]}`;
 F.innerHTML=talImg(r,n-1);const T=F.firstChild,ruh=rm;
 for(let i=0;i<3;i++){if(!ruh){await sleep(i?170:240);T.animate([{transform:'none'},{transform:`scale(${.86-i*.04}) rotate(${i%2?5:-5}deg)`,offset:.3},{transform:'none'}],{duration:200})}
  sfx(i<2?'kerbe':'haerten');const[x,y,w]=mitte(T);burst(x+(i-1)*w*.2,y,12+i*8,{t:'span',c:i<2?['#ffdf9a','#e9ad3a',BONE]:['#fff','#ffdf9a','#e9ad3a'],v:420+i*170});wackel($('.mn-oben'),4+i*4,200)}
 F.innerHTML=`<i class="smstrahl"></i>${talImg(r,n)}<strong class="gr-${WIRKT[r][0]}">${TST[r][n-1][0]}</strong><span class="smt">${TST[r][n-1][1]}</span>`;F.classList.add('fertig');
 await sleep(ruh?900:1900);busy=false;SM=null;
 save();reward()}
Object.assign(A,{smo:vor('smo'),smz(){if(busy)return;SM=null;reward()},smk(){if(!busy)schmiede('kauf')},
 smw(i){if(busy)return;tippe('smw',+(i??0));const F=$('#smf'),r=steigbar(S)[+(i??0)];if(F&&r&&!busy)F.innerHTML=talImg(r,tst(S,r))}});
// ===== Gebiet 2: Bildschirme der Zombie-Burg. patch.py setzt diesen Teil in spiel.js vor "// ===== Eingabe =====" =====
const burgBoss=()=>inBurg(S)?'tkoenig':'boss';
const bossAn=()=>inBurg(S)?untote(S).length:S.grave?.length;
// Was beißt, wenn dieser Zug so gespielt wird
const bissWert=()=>inBurg(S)?biss(S)*S.f.hand.filter(u=>!sel.includes(u)&&byU(S,u)?.tot).length:0;
const schutzWert=b=>S.f.e=='meute'?Math.floor(b/2):b;
const bissText=()=>{const w=bissWert();return w?`Untote auf deiner Hand beißen für ${w}.`:''};
const blind=u=>!!S.f?.blind?.includes(u);
const handKarte=(u,x)=>blind(u)?`<button class="card back blind" ${x} style="background-image:url(&quot;${rueckUri()}&quot;)" aria-label="Umgedrehte Karte"></button>`:card(byU(S,u),'button',x);
// Mit einer umgedrehten Karte im Zug kennt niemand den Schaden
function blindUpd(){document.querySelectorAll('.hand>div').forEach(d=>{if(blind(+d.dataset.u)){const b=d.querySelector('.bei'),h=d.classList.contains('on')?'<div>'+marke('t','?')+'</div>':'';if(b.innerHTML!=h)b.innerHTML=h;d.querySelector('.sch').innerHTML='';d.querySelector('.bruchlinie')?.remove()}});
 if(!sel.some(blind))return false;$('#cn').innerHTML='Unbekannt<small>?</small>';$('#P').textContent=$('#M').textContent='?';$('#pl').textContent='Ausspielen: ?';$('#info').innerHTML='Der Hofnarr hat diese Karte umgedreht. Beim Ausspielen siehst du, was es ist.';return true}
// Ein Gegner fällt und steht wieder auf
async function stehtWieder(F){const[x,y,w]=mitte(F);sfx('tod');slash(x,y,w*1.6,-.45,40,BONE,.4);
 if(!rm)await F.animate([{transform:'none'},{transform:'translateY(6%) rotate(-7deg)',offset:.35},{transform:'translateY(46%) rotate(-16deg) scale(1,.7)'}],{duration:520,easing:'cubic-bezier(.5,0,.8,.6)',fill:'forwards'}).finished;await sleep(420);
 sfx('ruf',S.f.e);bars();burst(x,y+w*.4,40,{t:'glut',c:['#b6f27a','#7f9a5a',BONE],v:420,g:-260,l:1.2});ring(x,y+w*.4,w*.8,'#b6f27a',.6);
 F.getAnimations().forEach(a=>a.playState=='finished'&&a.cancel());if(!rm)await F.animate([{transform:'translateY(46%) rotate(-16deg) scale(1,.7)'},{transform:'translateY(-5%) rotate(2deg) scale(1.05)',offset:.7},{transform:'none'}],{duration:560,easing:'cubic-bezier(.2,.8,.3,1)'}).finished;
 $('#info').innerHTML='<b>Er steht wieder auf.</b> Beim nächsten Mal bleibt er liegen.';await sleep(700)}
// Nach dem Angriff: gefressen werden, beißen, neue Untote. Die Handkarten stehen noch da wie vor dem Angriff
async function burgDanach(o,F){if(!inBurg(S))return;
 const el=u=>$(`.hand [data-u="${u}"] .card`),liegen=[...document.querySelectorAll('.hand .untot')].filter(e=>e.parentNode.style.visibility!='hidden');
 if(o.biss){sfx('hieb',140);for(const e of liegen){const[x,y,w]=mitte(e);if(!rm)e.animate([{transform:'none'},{transform:'translateY(-26px) scale(1.18) rotate(-5deg)',offset:.4},{transform:'translateY(8px) scale(.96) rotate(3deg)',offset:.65},{transform:'none'}],{duration:420});burst(x,y+w*.3,10,{v:360,s:13,c:[RED,'#7f9a5a',INK]})}
  $('#rot').animate([{opacity:.9},{opacity:0}],{duration:520});wackel(app,7,320);bars();await sleep(430)}
 if(o.mampf){const[x,y,w]=mitte(F);for(const e of liegen){const[a,b]=mitte(e);if(!rm)e.animate([{transform:'none',opacity:1},{transform:`translate(${x-a}px,${y-b+w*.1}px) scale(.3) rotate(220deg)`,opacity:.9}],{duration:460,easing:'cubic-bezier(.5,0,.8,.5)',fill:'forwards'})}await sleep(rm?100:440);sfx('hieb',200);burst(x,y+w*.1,22,{v:420,s:15,c:['#7f9a5a',RED,INK]});bars();await sleep(260)}
 if(o.weckt&&el(o.weckt)){const e=el(o.weckt),[x,y,w]=mitte(e);sfx('splitter');burst(x,y,26,{t:'glut',c:['#b6f27a','#7f9a5a',BONE],v:260,g:-220,l:1.1});e.outerHTML=card(byU(S,o.weckt),'button');wackel(el(o.weckt),6,320);await sleep(480)}}
const burgText=o=>!inBurg(S)?'':(o.feuer?' <b>Alle Handkarten haben jetzt eine Kerbe mehr.</b>':'')+(o.mampf?` ${FOE[S.f.e].n} frisst ${o.mampf>1?o.mampf+' Untote':'einen Untoten'} und heilt sich.`:'')+(o.biss?` <b>Deine Untoten beißen dich für ${o.biss}.</b>`:'')+(o.wurf?' Er wirft dir eine untote Sieben auf die Hand.':'')+(o.weckt&&byU(S,o.weckt)?` ${nm(def(byU(S,o.weckt)))} ist jetzt untot.`:'');

// ===== Ankunft: einmal zeigen, was hier anders ist =====
function burg(){setOrt('burghof');const l=offer?.auf||[];
 szene('burghof','ankunft',{kopf:0,t:'Die Zombie-Burg',p:'Hier bleibt nichts tot. Auch deine Karten nicht.',
  u:`${l.length?`<h3>${l.length>1?`${l.length} zerbrochene Karten kommen`:'Eine zerbrochene Karte kommt'} zurück</h3><div class="aufsteher">${l.map(id=>card({id,k:0,tot:1},'div')).join('')}</div>`:''}<ul class="burgregel"><li>${marke('m','+'+UNTOT_M)}<span>Was hier zerbricht, steht <b>untot</b> wieder auf und schlägt härter zu.</span></li><li>${marke('l','−'+BISS)}<span>Bleibt ein Untoter auf deiner Hand liegen, <b>beißt er dich</b>. Also spiel ihn aus.</span></li><li>${marke('h','Voll')}<span>Dein Leben ist wieder voll. Deck, Münzen und Talismane behältst du.</span></li></ul>`,
  fuss:'<button class="tafel rot" data-a="map"><b>Durchs Tor gehen</b></button>'})}
Object.assign(A,{burg(){if(busy||!S||S.scr!='end'||!offer?.w||inBurg(S))return;sfx('schritt');sel=[];old=[];const auf=betreteBurg(S);offer={auf};go('burg')},
 scheit(){const l=heizbar(S);if(!l.length)return;sfx('feuer');S.deck=S.deck.filter(c=>!l.includes(c));next()}});
{const alt=A.bossk;A.bossk=()=>{if(!inBurg(S))return alt();const l=untote(S);coll=l.map(c=>({c}));auf(`<h2>Deine Untoten</h2><p>${bossHat()}</p><div class="grid">${l.map((c,i)=>card(c,'button',`data-a="collg" data-i="${i}"`)).join('')}</div>${closeB}`)}}
{const alt=A.opfw;A.opfw=u=>{alt(u);if(!inBurg(S)||!opf)return;const c=byU(S,opf);$('#opt').innerHTML=c.tot?`<b>${nm(def(c))}</b> verbrennt und ist endgültig weg. Fürs Kerbholz zählt sie nicht.`:untotbar(c)?`<b>${nm(def(c))}</b> steht untot wieder auf: +${UNTOT_M} Multi, aber sie beißt.`:`<b>${nm(def(c))}</b> ist dann weg. Spezialkarten stehen nicht wieder auf.`}}
{const alt=A.help;A.help=()=>{alt();if(inBurg(S))modal.querySelector('h2').insertAdjacentHTML('afterend',`<p><b>In der Zombie-Burg:</b> Skatkarten, die zerbrechen oder die du opferst, stehen untot wieder auf. Untote geben <b>+${UNTOT_M} Multi</b>, bekommen keine Kerben und zerbrechen nie. Bleibt einer nach dem Angriff auf deiner Hand liegen, beißt er dich für <b>${BISS}</b>. Loswerden kannst du sie am Scheiterhaufen, beim Händler oder als Opfer.</p>`)}}

// ===== Ereignisse der Burg =====
const staerkste=()=>S.deck.filter(c=>!c.tot&&!c.leih&&c.id!='joker').sort((a,b)=>(SPEC[b.id]?.st||0)-(SPEC[a.id]?.st||0)||def(b).v-def(a).v)[0];
EV.push(
 {h:'Das offene Grab',t:'Im Sarg klopft jemand. Von innen.',o:[['Deckel heben','Zwei untote Asse kommen in dein Deck',()=>{const a=shuf([0,1,2,3]).slice(0,2);a.forEach(s=>S.deck.push(werdeTot(mk(s+'14'))));return'Zwei Asse greifen nach deiner Hand. Jetzt gehören sie dir.'}],['Zunageln','Du ruhst dich darauf aus: 10 Leben',()=>{S.hp=Math.min(S.max,S.hp+10);return'Das Klopfen hört irgendwann auf.'}]]},
 {h:'Der blinde Beichtvater',t:'Er hört zu. Atmen tut er schon lange nicht mehr.',o:[['Beichten','8 Leben verlieren, alle Kerben verschwinden',()=>{S.hp=Math.max(1,S.hp-8);S.deck.forEach(c=>{if(!c.fest)c.k=0});return'Er legt dir die Hand auf. Deine Karten sind wieder glatt.'}],['Opferstock leeren','40 Münzen, aber eine Skatkarte wird untot',()=>{S.gold+=40;const c=pickR(S.deck.filter(untotbar));if(c)werdeTot(c);return c?`${nm(def(c))} ist jetzt untot. Er hat es doch gesehen.`:'Niemand hat etwas gemerkt.'}]]},
 {h:'Der Spiegelsaal',t:'Dein Spiegelbild hat bessere Karten als du.',o:[['Hineingreifen','12 Leben verlieren, deine stärkste Karte gibt es dann zweimal',()=>{S.hp=Math.max(1,S.hp-12);const c=staerkste();if(c)S.deck.push(mk(c.id+(c.ed?'|'+c.ed:'')));return c?`${nm(def(c))} liegt jetzt zweimal in deinem Deck.`:'Nur Scherben.'}],['Zerschlagen','20 Münzen hinter dem Glas',()=>{S.gold+=20;return'Sieben Jahre Pech. Hier merkt das keiner.'}]]});
EVC.push([[['p','+2 untote Asse']],[['h','+10 Leben']]],[[['l','−8 Leben'],['t','Alle Kerben weg']],[['c','+40 Münzen'],['l','1 Karte wird untot']]],[[['l','−12 Leben'],['p','Stärkste Karte doppelt']],[['c','+20 Münzen']]]);
Object.assign(A,{scheitw:vor('scheitw')});
// ===== Eingabe =====
document.addEventListener('click',e=>{if(gehalten){gehalten=0;e.preventDefault();return}if(e.target.id=='gross')return A.gzu();const b=e.target.closest('[data-a]');if(b&&!b.disabled&&!(S?.tut&&S.scr=='fight'&&modal.hidden&&!tutOk(b.dataset.a,b.dataset.i)&&(sfx('nein'),1)))A[b.dataset.a]?.(b.dataset.i)});
// Gedrückt halten oder Rechtsklick zeigt die Karte groß
let ht=0,gehalten=0,hx=0,hy=0;const halt=b=>{if(!busy&&S?.f)handGross(+b.dataset.gr)};
document.addEventListener('pointerdown',e=>{gehalten=0;clearTimeout(ht);const b=e.target.closest('[data-gr]');if(b&&!e.button){hx=e.clientX;hy=e.clientY;ht=setTimeout(()=>{gehalten=1;halt(b)},380)}});
document.addEventListener('pointermove',e=>{if(Math.hypot(e.clientX-hx,e.clientY-hy)>12)clearTimeout(ht)});
for(const n of['pointerup','pointercancel'])document.addEventListener(n,()=>{clearTimeout(ht);if(gehalten)setTimeout(()=>gehalten=0,60)});
document.addEventListener('contextmenu',e=>{const b=e.target.closest('[data-gr]');if(e.target.closest('.card'))e.preventDefault();if(b&&!gehalten&&GR==null){clearTimeout(ht);halt(b)}});
document.addEventListener('keydown',e=>{if(GR){if(e.key=='Escape')A.gzu();if(e.key=='ArrowLeft')A.gprev();if(e.key=='ArrowRight')A.gnext();return}if(e.key=='Escape')modal.hidden=true;if(!S||S.scr!='fight'||!modal.hidden||busy||S.tut)return;const n=+e.key;if(n>0&&S.f.hand[n-1])A.tap(S.f.hand[n-1]);if(e.key=='Enter'&&!e.target.closest('button')&&sel.length)play();if(e.key=='t')A.swap()});

// ===== Start =====
const heb=()=>{if(!meta.own){meta.own=UNLOCK.filter((_,i)=>meta.xp>=STEP*(i+1));meta.sp=meta.xp%STEP}meta.sp??=0;/* alte Sterne werden einmalig zu Spänen */if(meta.star){for(const k in meta.star)meta.sp+=meta.star[k]*(SPEC[k]?SPAENE(k):0);delete meta.star}meta.mus??=meta.snd??1;tonSetze({ton:meta.snd,musik:meta.mus})};
Object.assign(meta,load('kerbholz-meta')||{});heb();
window.claude?.hot?.snapshot(()=>({S,offer,uid,meta}));
const boot=d=>{if(d?.meta){meta=d.meta;heb();S=d.S?.ver==2?d.S:null;offer=S?d.offer:null;uid=d.uid||1}draw()};
window.claude?.hot?.ready?window.claude.hot.ready(boot):boot(window.claude?.hot?.data);
}
