// Holt den aktuellen Stand aus Phase 1 und legt ihn sauber sortiert nach spiel/. Beliebig oft wiederholbar.
// Aufruf: node werkzeug/umzug.mjs [ordner von phase1]
// spiel/geraet und spiel/schriften gehören schon dem Repo und bleiben unberührt. phase1 wird nur gelesen.
// Nach dem endgültigen Umzug liegt spiel/ORIGINAL da, dann weigert sich dieses Skript, damit nichts überschrieben wird.
import fs from 'node:fs';import os from 'node:os';import path from 'node:path';import {execFileSync} from 'node:child_process';import {fileURLToPath} from 'node:url';
const REPO=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..'),P1=path.resolve(process.argv[2]||'/mnt/project-files/phase1'),ZIEL=path.join(REPO,'spiel');
const raus=t=>{console.error('Abbruch: '+t);process.exit(1)};
if(fs.existsSync(path.join(ZIEL,'ORIGINAL')))raus('spiel/ ist schon das Original. Änderungen bitte direkt dort machen.');
if(!fs.existsSync(path.join(P1,'basis/bau.sh')))raus(`${P1}/basis/bau.sh fehlt.`);

// 1. Mit dem Bauskript aus Phase 1 zusammensetzen, aber in einem eigenen Ordner
const T=fs.mkdtempSync(path.join(os.tmpdir(),'umzug-')),B=path.join(T,'basis'),D=path.join(T,'dist');
fs.cpSync(path.join(P1,'basis'),B,{recursive:true});
let bau=fs.readFileSync(path.join(B,'bau.sh'),'utf8').replaceAll('/mnt/project-files/phase1',P1).replaceAll('/home/user/kerbholz',B).replaceAll('/home/user/dist',D).replaceAll('/home/user/druck',path.join(T,'druck')).replaceAll('/tmp/messen_neu.js',path.join(T,'messen.js'));
// Die Kartenbilder packt Phase 1 nur wegen der Dateigrenze im Artifact zusammen. Hier bleiben sie einzeln.
const paket=/^python3 .*\/kartenbuendel\.py .*$/gm;if((bau.match(paket)||[]).length!=1)raus('Der Schritt kartenbuendel.py in bau.sh sieht anders aus als erwartet.');
bau=bau.replace(paket,'');
if(bau.includes('/home/user/'))raus('bau.sh benutzt einen neuen festen Ordner, bitte oben in der Liste ergänzen.');
fs.writeFileSync(path.join(B,'bau.sh'),bau);
execFileSync('bash',['-e',path.join(B,'bau.sh')],{stdio:'inherit'});

// 2. Einsortieren. Was im Hauptordner von dist liegt, bekommt hier seinen Platz
const ORDNER={'regeln.js':'regeln','karten.js':'karten','motive.js':'karten','karten.css':'karten','regeln2.js':'regeln','burg.css':'oberflaeche','gegner.js':'gegner','holz.js':'grafik','effekte.js':'grafik','spiel.js':'oberflaeche','stil.css':'oberflaeche','schluss.css':'oberflaeche'};
const BLEIBT=['gegner','figuren','orte','ton','grafik','packs','menue','karten','druck'],umzug={};
for(const n of fs.readdirSync(D)){
 if(n=='index.html'||BLEIBT.includes(n))continue;
 if(!ORDNER[n])raus(`${n} ist neu und hat noch keinen Platz, bitte in ORDNER eintragen.`);
 const neu=`${ORDNER[n]}/${n}`;if(fs.existsSync(path.join(D,neu)))raus(`${neu} gibt es doppelt.`);
 fs.mkdirSync(path.join(D,ORDNER[n]),{recursive:true});
 if(n.endsWith('.css')){const s=fs.readFileSync(path.join(D,n),'utf8').replace(/url\((["']?)(?!data:|https?:|#|\/|%23)/g,'url($1../');fs.writeFileSync(path.join(D,neu),s);fs.rmSync(path.join(D,n))}
 else fs.renameSync(path.join(D,n),path.join(D,neu));
 umzug[n]=neu}

// 3. index.html: neue Pfade, eigene Schriften und die Geräte-Teile
let h=fs.readFileSync(path.join(D,'index.html'),'utf8');
for(const[a,b]of Object.entries(umzug))h=h.replaceAll(`"${a}"`,`"${b}"`);
h=h.replace(/>\s*<\/script>/g,'></script>').replace(/"><link /g,'">\n<link ');
const setze=(a,b)=>{const n=typeof a=='string'?h.split(a).length-1:(h.match(a)||[]).length;if(n!=1)raus(`${a} kommt in index.html ${n}-mal vor.`);h=h.replace(a,()=>b)};
setze(/<link rel="stylesheet" href="https:\/\/fonts\.googleapis[^>]*>/,'<link rel="stylesheet" href="schriften/schriften.css">');
setze('</head>','\n<link rel="stylesheet" href="geraet/zwei.css">\n<script src="geraet/speicher.js"></script>\n<script src="geraet/pad.js"></script>\n<script src="geraet/altschrift.js"></script>\n</head>');
setze('</body>','<script src="geraet/zwei.js"></script>\n</body>');
fs.writeFileSync(path.join(D,'index.html'),h);
for(const m of h.matchAll(/(?:src|href)="([^"]+)"/g))if(!fs.existsSync(path.join(D,m[1]))&&!fs.existsSync(path.join(ZIEL,m[1])))raus(`index.html lädt ${m[1]}, das gibt es nicht.`);

// 4. Austauschen
fs.mkdirSync(ZIEL,{recursive:true});
for(const n of fs.readdirSync(ZIEL))if(n!='geraet'&&n!='schriften')fs.rmSync(path.join(ZIEL,n),{recursive:true});
fs.cpSync(D,ZIEL,{recursive:true});fs.rmSync(T,{recursive:true});
console.log('Fertig: Stand aus Phase 1 liegt in spiel/');
