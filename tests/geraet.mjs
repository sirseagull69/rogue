// Prüft die Geräte-Teile: Spielstand als Datei, Controller, nichts aus dem Internet. Aufruf: node tests/geraet.mjs
import assert from 'node:assert/strict';import {start} from './hilfe.mjs';
const alt={'kerbholz-meta':JSON.stringify({xp:0,st:1,max:1,snd:0,mus:0,seen:0,sp:77,own:[],tut2:1,bruch1:1})};
{const t=await start({geraet:1,stand:alt}),{p}=t,w=ms=>p.waitForTimeout(ms);
 assert.equal(await p.evaluate(()=>meta.sp),77,'Stand aus der Datei kommt im Spiel an');
 // Nur mit dem Controller: Steuerkreuz runter, A drücken, bis ein Lauf angefangen hat
 const druck=async i=>{await p.evaluate(i=>{KB_PAD.taste(i,1);KB_PAD.taste(i,0)},i);await w(520)};
 for(let n=0;n<14&&await p.evaluate(()=>S?.scr)!='fight';n++){await druck(13);await druck(0)}
 assert.equal(await p.evaluate(()=>S.scr),'fight','Mit dem Controller bis in den ersten Kampf');
 await w(900);await druck(0);assert.ok(await p.evaluate(()=>document.querySelectorAll('.hand .on').length)>=1,'A wählt eine Karte');
 const hp=await p.evaluate(()=>S.f.hp);await druck(2);await w(3500);assert.ok(await p.evaluate(()=>S?.f?.hp??0)<hp,'X spielt aus');
 await p.evaluate(()=>KB_ZURUECK());await w(300);
 // Browser-Speicher weg, Datei noch da: Der Lauf muss trotzdem weitergehen
 const lauf=t.datei['kerbholz-run2'];assert.ok(lauf&&JSON.parse(lauf).S,'Lauf liegt als Datei auf dem Gerät');
 await p.evaluate(()=>localStorage.clear());await p.close();
 const q=await t.c.newPage();await q.goto(p.url());await q.waitForTimeout(1000);assert.equal(await q.locator('[data-a=cont]').count(),1,'Weiterspielen ist nach dem Neustart da');
 assert.deepEqual(t.fehler,[]);await t.ende()}
{const t=await start();assert.equal(await t.p.evaluate(()=>'KB_PAD' in window||KB_ZWEI.an),false,'Im Browser bleiben die Geräte-Teile still');
 assert.ok(await t.p.evaluate(()=>document.fonts.check('900 20px "Grenze Gotisch"')),'Schrift liegt bei');assert.deepEqual(t.fehler,[]);await t.ende()}
console.log('Gerät: alles in Ordnung');
