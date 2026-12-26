// Startet das Spiel aus spiel/ in einem Browser. geraet:1 spielt die Android-App nach (Speicher in einer Map statt Dateien).
import http from 'node:http';import fs from 'node:fs';import path from 'node:path';import {createRequire} from 'node:module';import {fileURLToPath} from 'node:url';
const req=createRequire(import.meta.url);let pw;try{pw=req('playwright')}catch{pw=req('/opt/node22/lib/node_modules/playwright')}
export const REPO=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const R=path.join(REPO,'spiel'),ART={html:'text/html',js:'text/javascript',css:'text/css',json:'application/json',mp3:'audio/mpeg',webp:'image/webp',png:'image/png',woff2:'font/woff2'};
export async function start({zwei,geraet,breite=390,hoehe=844,stand={}}={}){
 const s=http.createServer((q,r)=>{const f=path.join(R,decodeURIComponent(q.url.split('?')[0]).replace(/\/$/,'/index.html'));if(!f.startsWith(R)||!fs.existsSync(f)){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':ART[f.split('.').pop()]||'application/octet-stream'});fs.createReadStream(f).pipe(r)}).listen(0);
 const b=await pw.chromium.launch({args:['--autoplay-policy=no-user-gesture-required']}),c=await b.newContext({viewport:{width:breite,height:hoehe}}),fehler=[],datei={...stand};
 c.on('page',p=>{p.on('pageerror',e=>fehler.push(e.stack?.slice(0,400)));p.on('console',m=>m.type()=='error'&&fehler.push(`${m.text()} ${m.location()?.url||''}`))});
 c.on('request',q=>{if(!/^(http:\/\/localhost|data:|blob:|about:)/.test(q.url()))fehler.push('Lädt aus dem Internet: '+q.url())});
 if(geraet){await c.exposeFunction('kbDatei',(k,v)=>{if(v==null)delete datei[k];else datei[k]=v});
  // Der Stand kommt bei jedem Laden frisch aus der "Datei", wie in der App
  await c.route('**/geraet/speicher.js',async r=>r.fulfill({contentType:'text/javascript',body:`window.KB_GERAET={alle:()=>${JSON.stringify(JSON.stringify(datei))},schreib:(k,v)=>kbDatei(k,v),loesch:k=>kbDatei(k,null)};\n`+fs.readFileSync(path.join(R,'geraet/speicher.js'),'utf8')}))}
 const p=await c.newPage(),unten=zwei?c.waitForEvent('page',{predicate:x=>x!=p}):null;
 await p.goto(`http://localhost:${s.address().port}/${zwei?'?zwei':''}`);
 let u=null;if(zwei){u=await unten;await u.setViewportSize({width:620,height:540});await p.waitForFunction(()=>KB_ZWEI.an)}
 await p.waitForTimeout(1200);
 return{p,u,c,fehler,datei,bild:async n=>{fs.mkdirSync(path.join(REPO,'test-bilder'),{recursive:true});await p.screenshot({path:path.join(REPO,'test-bilder',n+'.png')});if(u)await u.screenshot({path:path.join(REPO,'test-bilder',n+'-unten.png')})},ende:async()=>{await b.close();s.close()}}}
