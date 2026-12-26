// Spielt ganze Läufe zwölfmal so schnell durch. Aufruf: node tests/bot.mjs [zwei] [burg] [sekunden]
// Mit "burg" beginnt jeder Lauf gleich am Ende des Walds, und die Lebenspunkte werden aufgefüllt, damit er bis zum Totenkönig kommt.
// Mit "zwei" laufen beide Bildschirme, getippt wird unten, und nach jedem Zug muss unten dasselbe stehen wie im Original.
import {start} from './hilfe.mjs';
const zwei=process.argv.includes('zwei'),burg=process.argv.includes('burg'),dauer=+(process.argv.find(a=>/^\d+$/.test(a))||45)*1000;
const t=await start({zwei,geraet:1,...zwei?{breite:960,hoehe:540}:{},stand:{'kerbholz-meta':JSON.stringify({xp:0,st:1,max:1,snd:1,mus:1,seen:0,own:['c:hexe','r:spiegel','c:doppel','c:drache','c:tod'],sp:500,tut2:1})}}),{p}=t;
await p.evaluate(()=>{const st=window.setTimeout;window.setTimeout=(f,ms,...a)=>st(f,ms/12,...a);const an=Element.prototype.animate;Element.prototype.animate=function(k,o){return an.call(this,k,typeof o=='number'?o/12:{...o,duration:o.duration/12,delay:(o.delay||0)/12})};
 // Tippen: auf zwei Bildschirmen auf das Nachbild unten, sonst direkt
 const unten=()=>{const w=window.KB_BOT_UNTEN;return w&&w.document};
 window.KB_TIPP=e=>{const D=unten();if(D&&!e.closest('.stage,.mn-oben,.pk-buehne')){const gleiche=d=>[...d.querySelectorAll(e.tagName+[...e.attributes].filter(a=>/^data-/.test(a.name)).map(a=>`[${a.name}="${a.value}"]`).join(''))],i=gleiche(document).filter(x=>!x.closest('.stage,.mn-oben,.pk-buehne')).indexOf(e),c=gleiche(D)[i];if(!c)return'FEHLT UNTEN '+e.outerHTML.slice(0,160);c.click();return}e.click()};
 window.KB_GLEICH=()=>{const D=unten();if(!D)return;for(const q of['#app','#modal','#gross']){const a=document.querySelector(q).cloneNode(true);a.querySelectorAll('.stage,.mn-oben,.mnt-bild,.pk-tisch,.pk-kopf,.pk-buehne,.pk-blitz').forEach(x=>x.remove());[...a.children].forEach(c=>q=='#app'&&[...c.children].forEach(x=>x.classList.contains('bg')&&x.remove()));const x=a.textContent.replace(/\s+/g,' ').trim(),y=D.querySelector(q).textContent.replace(/\s+/g,' ').trim();if(x!=y)return`UNGLEICH ${q}: ${x.slice(0,150)} | ${y.slice(0,150)}`}}});
if(zwei)await p.evaluate(()=>{window.KB_BOT_UNTEN=window.open('','kb-unten')});
if(burg)await p.evaluate(()=>window.KB_BOT_BURG=1);
const zug=()=>{const q=s=>document.querySelector(s),c=s=>{const e=q(s);if(e){const f=KB_TIPP(e);return f||s}};
 if(!q('#gross').hidden){if(q('.enth'))return c('[data-a=gehzu]')||'warte';return c('#gross [data-a=gtu]')||c('#gross [data-a=gzu]')}
 if(!q('#modal').hidden)return c('#modal [data-a=pk]')||c('#modal [data-a=close]');
 if(q('.pk'))return c('[data-pk=weiter]')||q('.waehl')&&c('.pk-platz .card')||q('.pk-fuss [data-pk=alle]:not([style])')&&c('[data-pk=alle]')||q('.pk.bereit:not(.reisst)')&&c('.pk-pack')||'warte';
 if(!S)return c('[data-a=home]')||c('[data-a=new]');
 if(window.KB_BOT_BURG&&S.scr=='fight'&&!S.tut){if(!inBurg(S)){if(!q('#pl')?.textContent)return'warte';S.grave=['010','109','208','307'];S.wins=8;S.f=null;finish(1);return'waldende'}if(S.hp<30)S.hp=60}
 if(S.scr=='fight'){const f=S.f;if(!q('.hand')||!q('#pl')?.textContent)return'warte';
  if(document.querySelectorAll('.hand .on').length)return q('#pl').disabled?'warte':c('#pl');
  let b=null,v=-1;const h=f.hand.filter(u=>u!=f.web);for(let m=1;m<1<<h.length;m++){const us=h.filter((_,i)=>m>>i&1);if(us.length>5)continue;const s=score(us.map(u=>byU(S,u)),S,1);if(s.dmg>v){v=s.dmg;b=us}}
  if(!b)return c('#pl');for(const u of b){const r=c(`.hand [data-u="${u}"] .card`);if(r?.startsWith('FEHLT'))return r}return'wahl'}
 if(S.scr=='end'){if(q('[data-a=burg]'))return c('[data-a=burg]');const s='ENDE '+(inBurg(S)?'Burg ':'')+(S.wins??'?')+' Siege, '+q('h2')?.textContent;c('.row [data-a=new]')||c('[data-a=new]')||c('[data-a=home]');return s}
 for(const j of['#hrj','#opj','#ja'])if(q(j)&&!q(j).disabled)return c(j);
 const o=['scheitw','hrtw','opfw','relg','beute','opfer','rpack','cardg','heal','rem','sleep','ev','map','skip','hrtz','node'].flatMap(a=>[...document.querySelectorAll(`#app [data-a=${a}]`)]).filter(b=>!b.disabled&&!b.dataset.zu&&!(S.scr=='shop'&&!['map','skip'].includes(b.dataset.a)));
 const b=o[['map','event','rest'].includes(S.scr)?Math.random()*o.length|0:0];if(!b)return'warte';return KB_TIPP(b)||S.scr+':'+b.dataset.a};
const zahl={},T=Date.now();let last='',gleich=0,laeufe=0,schlecht=0;
while(Date.now()-T<dauer){let r=await p.evaluate(zug).catch(e=>'FEHLER '+e.message.slice(0,300));if(typeof r!='string')r='?';
 if(r.startsWith('ENDE')){laeufe++;console.log(r)}
 const g=zwei&&await p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>r(KB_GLEICH()))));
 if(g||/^(FEHLER|FEHLT)/.test(r)){console.log(g||r);if(++schlecht>4)break}
 zahl[r.replace(/\d+/g,'')]=(zahl[r.replace(/\d+/g,'')]||0)+1;gleich=r==last&&!/warte/.test(r)?gleich+1:r=='warte'?gleich+.1:0;last=r;
 if(gleich>40){console.log('HÄNGT',r);schlecht++;await t.bild('haengt');break}
 await p.waitForTimeout(r=='warte'?50:30)}
console.log(laeufe,'Läufe',JSON.stringify(zahl));if(t.fehler.length)console.log([...new Set(t.fehler)]);
await t.ende();process.exit(schlecht||t.fehler.length||!laeufe?1:0);
