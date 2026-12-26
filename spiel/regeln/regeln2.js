// ===== Gebiet 2: die Zombie-Burg. Lädt nach karten/mehr.js und legt sich um dessen Regeln. In Gebiet 1 ändert sich nichts =====
// S.geb        1 (oder leer) = Wald, 2 = Burg
// c.tot        1 = untot für immer, 2 = untot nur in diesem Kampf (Totenkönig)
// c.leih       1 = Karte des Gegners, verschwindet nach dem Kampf (Leichenkoch)
// Untote: +UNTOT_M Multi, bekommen keine Kerben, zerbrechen nie. Bleibt eine auf der Hand liegen, beißt sie nach dem Angriff.
let UNTOT_M=5,BISS=3;
const inBurg=S=>S?.geb==2;
const untotbar=c=>!SPEC[c.id]&&!c.fest&&!c.tot;      // nur Skatkarten stehen wieder auf
const werdeTot=(c,art=1)=>{c.tot=art;c.k=0;return c};
const untote=S=>S.deck.filter(c=>c.tot);
const biss=S=>BISS*(S.f?.e=='tkoenig'?2:1);           // Schaden je Untoter, die liegen bleibt
const kSchaden=f=>f.e=='boss'?8:f.e=='drache'?10:4;   // Schaden beim Kerben
Object.assign(FOE,{
 torwache:{n:'Toter Torwächter',h:.72,q:f=>f.auf?'Ist schon einmal aufgestanden':'Steht einmal wieder auf',mv:[['a',10],['a',12],['a',15]]},
 meute:{n:'Gruftmeute',h:.95,q:'Dein Schutz hilft hier nur halb',mv:[['a',9],['a',9],['a',14]]},
 koch:{n:'Der Leichenkoch',h:1,q:'Wirft dir jede zweite Runde eine untote Sieben auf die Hand',mv:[['a',9],['a',12]]},
 magd:{n:'Die Kreischmagd',h:.95,q:'Jede Runde hast du eine Karte weniger auf der Hand',mv:[['a',9],['a',11],['a',13]]},
 folter:{n:'Der Folterknecht',h:1,q:'Karten, die du wegtauschst, bekommen eine Kerbe',mv:[['a',10],['k',2],['a',15]]},
 ahnfrau:{n:'Das Ahnenbild',h:.9,q:'Karten ohne Kerbe geben keine Punkte, Untote schon',mv:[['a',9],['a',13],['h',.1]]},
 speier:{n:'Der Wasserspeier',h:1,q:'Aus Stein: weniger als vier Karten richten nur halben Schaden an',mv:[['a',11],['d',.12],['a',15]]},
 gaukler:{n:'Toter Hofnarr',h:.95,q:'Dreht jede Runde zwei deiner Karten um',mv:[['a',8],['a',12],['a',12]]},
 koloss:{n:'Fleischkoloss',h:1.4,q:'Frisst Untote, die auf deiner Hand bleiben, und heilt sich',mv:[['a',10],['a',15],['a',11]]},
 drache:{n:'Gruftdrache',h:1.35,q:'Jede dritte Runde speit er Feuer: alle Handkarten bekommen eine Kerbe',mv:[['a',13],['a',16],['k',99]]},
 nekro:{n:'Die Totenweckerin',h:1.3,q:'Macht jede zweite Runde eine deiner Handkarten untot, für immer',mv:[['a',9],['a',13]]},
 tkoenig:{n:'Der Totenkönig',h:1,q:f=>f.hp<f.max/2?'Untote beißen doppelt. Jede Karte, die du spielst, steht untot wieder auf':'Untote auf deiner Hand beißen doppelt',mv:[['a',8],['a',11],['a',10]]}});
const BURGHP=[9000,12000,14500,17000,0,22000,24000,70000];
const BURGWEG=[['k','k'],['k','e'],['s','k'],['k','x'],['r','s'],['k','e'],['r','x'],['b']];
// Der Weg vom Wald in die Burg: Leben voll, neue Karte, und bis zu drei zerbrochene Skatkarten stehen als Untote auf
function betreteBurg(S){
 const auf=(S.grave||[]).filter(id=>!SPEC[id]).sort((a,b)=>def({id:b}).v-def({id:a}).v).slice(0,3);
 let weg=[];const neu=a=>{const b=a.filter(x=>!weg.includes(x)),f=pickR(b.length?b:a);weg.push(f);return f};
 const map=BURGWEG.map((r,i)=>shuf(r.slice()).map(t=>({t,f:t=='k'?neu(i<1?['torwache','meute']:['koch','magd','folter','ahnfrau','speier','gaukler','torwache','meute']):t=='x'?neu(['koloss','drache','nekro']):t=='b'?'tkoenig':null})));
 Object.assign(S,{geb:2,map,row:-1,col:0,path:[],grave:[],hp:S.max,gehaertet:0,f:null,vorher:S.wins});
 auf.forEach(id=>S.deck.push(werdeTot(mk(id))));return auf}
// Nach jedem Kampf: Leihkarten weg, vom König geweckte Karten leben wieder
const kampfEnde=S=>{if(!inBurg(S))return;S.deck=S.deck.filter(c=>!c.leih);S.deck.forEach(c=>{if(c.tot==2)delete c.tot})};
const heizbar=S=>untote(S).sort((a,b)=>def(a).v-def(b).v).slice(0,3);
// Der Torwächter steht einmal wieder auf, egal woran er gefallen ist
const stehtAuf=(S,o)=>{const f=S.f;if(f.e=='torwache'&&f.hp<=0&&!f.auf){f.auf=1;f.hp=Math.round(f.max*.45);o.wieder=1}};
{const alt={kerbung,wirkZug,applyPlay,foeAct,startFight,fill,swap,opfern,intent};
kerbung=(c,cs,S)=>c.tot?{k:0,neu:0,bruch:false}:alt.kerbung(c,cs,S);
wirkZug=(o,q)=>{if(q.c.tot)o.m+=UNTOT_M;return alt.wirkZug(o,q)};
startFight=(S,n,row)=>{alt.startFight(S,n,row);if(!inBurg(S))return;const f=S.f;f.max=f.hp=Math.round(BURGHP[row]*FOE[n.f].h*hpMul(S)/10)*10};
intent=S=>{const i=alt.intent(S);if(S.f.e=='drache'&&i.t=='k')i.feuer=1;return i};
fill=S=>{alt.fill(S);const f=S.f;if(f.e=='gaukler'&&f.bt!=f.turn){f.bt=f.turn;f.blind=shuf(f.hand.slice()).slice(0,2)}};
swap=(S,us)=>{alt.swap(S,us);if(S.f.e=='folter')us.forEach(u=>{const c=byU(S,u);if(c&&!c.fest&&!c.tot)c.k=Math.min(VOLL-1,c.k+1)})};
// Opfern: Skatkarten stehen untot wieder auf, Untote verbrennen endgültig und zählen nicht fürs Kerbholz
opfern=(S,c)=>{if(!inBurg(S))return alt.opfern(S,c);if(c.tot){S.deck=S.deck.filter(x=>x!==c);S.opf=(S.opf||0)+1;return 0}
 const u=untotbar(c),j=alt.opfern(S,c);if(u){S.grave.pop();S.deck.push(werdeTot(c))}return j};
applyPlay=(S,cs,r)=>{
 if(!inBurg(S))return alt.applyPlay(S,cs,r);
 const f=S.f,vor=S.deck.slice(),wut=f.e=='tkoenig'&&f.hp<f.max/2,a=alt.applyPlay(S,cs,r);a.auf=[];
 // Was zerbricht, steht im Ablagestapel wieder auf. Untote, die eine Wirkung zerbricht, sind wirklich weg
 for(const c of vor)if((a.br.includes(c.u)||a.weg?.includes(c.u))&&untotbar(c)&&!c.leih){const i=(S.grave||[]).lastIndexOf(c.id);if(i>=0)S.grave.splice(i,1);S.deck.push(werdeTot(c));f.disc.push(c.u);a.auf.push(c.u)}
 if(wut)for(const c of cs)if(untotbar(c)&&S.deck.includes(c)&&!a.auf.includes(c.u)){c.kv=c.k;c.tot=2;a.auf.push(c.u)}
 stehtAuf(S,a);return a};
foeAct=S=>{
 if(!inBurg(S))return alt.foeAct(S);
 const f=S.f,t=f.turn,bl=f.bl;f.blind=null;
 if(f.e=='meute')f.bl=Math.floor(bl/2);
 if(f.e=='magd')f.mehr=(f.mehr||0)-Math.min(3,t+1);
 const liegt=f.hand.map(u=>byU(S,u)).filter(c=>c?.tot),weck=f.e=='nekro'&&t%2?f.hand.map(u=>byU(S,u)).filter(c=>c&&untotbar(c)):[],wirft=f.e=='koch'&&t%2;
 if(wirft&&f.hand.length<8){const c=werdeTot(mk(rnd(4)+'07'));c.leih=1;S.deck.push(c);f.hand.push(c.u);f.neuTot=c.u}else f.neuTot=0;
 // Der Koloss frisst, bevor nachgezogen wird
 const frisst=f.e=='koloss'?liegt.length:0;if(frisst){const w=liegt.map(c=>c.u);f.hand=f.hand.filter(u=>!w.includes(u))}
 const hp=S.hp,o=alt.foeAct(S);
 stehtAuf(S,o);if(f.hp<=0||o.t=='aus')return o;
 if(frisst&&f.hp>0){o.mampf=frisst;f.hp=Math.min(f.max,f.hp+Math.round(f.max*.06*frisst))}
 if(wirft&&f.neuTot)o.wurf=f.neuTot;
 if(weck.length){const c=pickR(weck);werdeTot(c);o.weckt=c.u}
 if(liegt.length&&S.hp>0){o.biss=liegt.length*biss(S);S.hp=Math.max(0,S.hp-o.biss)}
 return o}}
