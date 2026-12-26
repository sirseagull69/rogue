// ===== Glanz in der großen Ansicht: Die Karte kippt unter Finger oder Maus, das Licht läuft mit =====
{const G=document.querySelector('#gross'),still=matchMedia('(prefers-reduced-motion:reduce)').matches;
 // Auch Karten ohne Folie bekommen hier ein Lichtband
 new MutationObserver(()=>{const c=G.querySelector('.gk:not(.lock) .card');if(c&&!c.querySelector('q'))c.insertAdjacentHTML('beforeend','<q class="nur"></q>')}).observe(G,{childList:true});
 let rahmen=0,letzt=null;
 const zeig=()=>{rahmen=0;const K=G.querySelector('.gk'),c=K?.querySelector('.card');if(!c||!letzt||K.classList.contains('lock'))return;
  const b=K.getBoundingClientRect(),x=Math.max(-1,Math.min(1,(letzt[0]-b.left)/b.width*2-1)),y=Math.max(-1,Math.min(1,(letzt[1]-b.top)/b.height*2-1));
  K.classList.add('fass');c.style.transform=`rotateY(${(x*20).toFixed(1)}deg) rotateX(${(-y*16).toFixed(1)}deg) scale(1.03)`;c.style.setProperty('--lx',(x*70).toFixed(0)+'%')};
 const los=()=>{letzt=null;const K=G.querySelector('.gk.fass'),c=K?.querySelector('.card');if(!c)return;K.classList.remove('fass');c.style.transform=''};
 const auf=e=>{if(still||!e.target.closest?.('.gk'))return e.type=='pointermove'&&e.pointerType=='mouse'?los():0;letzt=[e.clientX,e.clientY];if(!rahmen)rahmen=requestAnimationFrame(zeig)};
 G.addEventListener('pointerdown',auf);G.addEventListener('pointermove',auf);
 for(const n of['pointerup','pointercancel','pointerleave'])G.addEventListener(n,e=>{if(e.pointerType!='mouse'||n=='pointerleave')los()})}
// ===== Härten: Die Karte kommt ins Feuer, das Eisenband schließt sich um sie =====
// el = angetippte Karte (von dort fliegt sie los, darf fehlen), c = die Karte (egal ob c.fest schon gesetzt ist). Das Promise endet, wenn der Bildschirm wieder frei ist. Tippen beendet sofort.
function haertenZeigen(el,c){return new Promise(fertig=>{
 const o=document.createElement('div'),roh=card({...c,fest:0},'div'),von=el?.getBoundingClientRect();o.id='haerten';
 o.innerHTML=`<div class="hf"></div><div class="hk">${roh}<div class="hr"><i></i><i></i></div></div><h2>Unzerbrechlich</h2><p>Sie zerbricht nie mehr.</p><div class="hf v"></div>`;document.body.append(o);
 const q=s=>o.querySelector(s),K=q('.hk'),k=q('.card'),[li,re]=o.querySelectorAll('.hr i'),[fh,fv]=o.querySelectorAll('.hf'),uhr=[],bei=(ms,f)=>uhr.push(setTimeout(f,ms)),
  an=(e,f,ms,x={})=>e.animate(f,{duration:ms,fill:'forwards',...x});
 let zu=0;const ende=()=>{if(zu)return;zu=1;uhr.forEach(clearTimeout);an(o,[{opacity:1},{opacity:0}],180).finished.finally(()=>{o.remove();fertig()})},
  fest=()=>k.classList.add('fest');
 o.addEventListener('click',ende);
 if(ohneBew){fest();for(const s of['h2','p'])q(s).style.opacity=1;bei(1800,ende);return}
 an(o,[{opacity:0},{opacity:1}],200);const[kx,ky,kw]=mitte(K);an(K,[{transform:von?.width?`translate(${von.x+von.width/2-kx}px,${von.y+von.height/2-ky}px) scale(${von.width/kw})`:'translateY(-60vh) rotate(-14deg)'},{transform:'none'}],340,{easing:'cubic-bezier(.2,1.3,.4,1)'});
 // Feuer steigt auf und lodert
 bei(260,()=>{sfx('feuer');[[fh,1],[fv,.86]].forEach(([e,h],i)=>{an(e,[{transform:'translateY(105%)'},{transform:`translateY(0) scaleY(${h})`}],480,{easing:'cubic-bezier(.2,.9,.4,1)'}).finished.then(()=>e.animate([{transform:`scale(1,${h})`},{transform:`scale(1.03,${h*1.08}) skewX(${i?-3:3}deg)`},{transform:`scale(.99,${h*.95}) skewX(${i?2:-2}deg)`},{transform:`scale(1,${h})`}],{duration:420,iterations:2}))})});
 for(let i=0;i<7;i++)bei(380+i*110,()=>{const[x,y,w]=mitte(K);burst(x,y+w*.75,9,{t:'glut',c:[HOT,'#ffce5c',RED],v:w*1.5,g:-460,s:11,l:1.1,a0:3.5,a1:5.9})});
 bei(560,()=>wackel(K,4,560));
 // Zwei glühende Hälften fahren zusammen und schlagen zu
 bei(820,()=>[[li,-1],[re,1]].forEach(([e,s])=>an(e,[{opacity:0,transform:`translateX(${s*170}%)`},{opacity:1,offset:.25,transform:`translateX(${s*105}%)`},{opacity:1,offset:.55,transform:`translateX(${s*88}%)`,easing:'cubic-bezier(.7,0,1,.6)'},{opacity:1,transform:'none'}],420)));
 bei(1180,()=>{const[x,y,w,h]=mitte(K);sfx('haerten');fest();stern(x,y,w*1.25,'#ffce5c',.28,17);ring(x,y,w*1.1,HOT,.5);wackel(o,13,420);an(K,[{transform:'scale(1)'},{transform:'scale(1.13,.94)'},{transform:'scale(.98,1.03)'},{transform:'none'}],340);
  [[-1,-1],[1,-1],[-1,1],[1,1]].forEach(([a,b])=>burst(x+a*w/2,y+b*h/2,9,{t:'glut',c:['#ffce5c',BONE,HOT],v:520,g:700,s:9,l:.7}));
  for(const e of[fh,fv])an(e,[{transform:'none'},{transform:'translateY(105%) scaleY(.6)'}],620,{easing:'ease-in'})});
 // Das Eisen kühlt ab
 bei(1360,()=>{for(const e of[li,re])an(e,[{opacity:1},{opacity:0}],800);an(q('h2'),[{opacity:0,transform:'scale(1.5)'},{opacity:1,transform:'none'}],260,{easing:'cubic-bezier(.2,1.4,.4,1)'});an(q('p'),[{opacity:0},{opacity:1}],300,{delay:220})});
 bei(2650,ende)})}
// Eine unzerbrechliche Karte wird ausgespielt: Funke am Rand, wo sonst die neue Kerbe säße. el = die Karte auf dem Tisch
function funkeZeigen(el){sfx('funke');if(!el)return;const[x,y,w,h]=mitte(el),X=x-w*.5,Y=y+h*.12;stern(X,Y,w*.5,'#ffce5c',.2,9);burst(X,Y,11,{t:'glut',c:['#ffce5c',BONE,HOT],v:380,g:760,s:7,l:.5,a0:2.2,a1:5.2});wackel(el,2.5,200)}
// ===== Auftritt je Seltenheit: Landet eine besondere Karte auf dem Tisch, knallt es, je seltener desto mehr =====
{const T=document.querySelector('#table'),F={2:'#8fc4ee',3:'#a765e6',4:'#ffce5c',5:'#ff3d2e',6:'#7fe0b8',7:'#6ff0ff'};
 const auftritt=(el,k)=>{if(!el.isConnected)return;const[x,y,w,h]=mitte(el),c=F[k];if(k==7)k=el.classList.contains('wach')?5:4.5; // Mythisch liegt zwischen Legendär und Vermacht
  ring(x,y,w*(.5+k*.09),c,.4);
  if(k>2)burst(x,y+h*.2,4+k*4,{t:k==6?'span':'glut',c:[c,BONE],v:w*(1.6+k*.5),g:k>4?-420:-120,s:6+k,l:.5+k*.09});
  if(k>3)stern(x,y,w*(k==5?1.35:1.1),c,.3,k==5?19:15);
  if(k>4){setTimeout(()=>ring(x,y,w*1.25,BONE,.5),110);wackel(document.querySelector('.stage'),k==5?7:4,300)}};
 if(T&&!ohneBew)new MutationObserver(L=>{for(const m of L)for(const e of m.addedNodes){const k=e.classList?.contains('sp')&&+(/ st-(\d)/.exec(e.className)?.[1]||(e.classList.contains('leg')?4:0));
  if(k>1)setTimeout(auftritt,250+[...T.children].indexOf(e)*45,e,k)}}).observe(T,{childList:true})}
// ===== Erwachen: Eine mythische Karte zerbricht nicht, das Eis springt und sie wacht auf. el = die Karte (bekommt am Ende die Klasse wach). Das Promise endet nach dem Knall =====
function erwachenZeigen(el){return new Promise(fertig=>{if(!el)return fertig();if(ohneBew){el.classList.add('wach');return fertig()}
 const C=['#6ff0ff','#ffffff','#1b4fa0'],bei=(ms,f)=>setTimeout(f,ms);wackel(el,3,620);
 for(let i=0;i<4;i++)bei(i*150,()=>{const[x,y,w,h]=mitte(el);burst(x+(i%2?1:-1)*w*.4,y+(i-1.5)*h*.25,4+i*2,{c:C,v:w*1.6,s:6,l:.5})});
 bei(640,()=>{const[x,y,w]=mitte(el);el.classList.add('wach');stern(x,y,w*1.5,'#ffffff',.34,21);ring(x,y,w*1.1,'#6ff0ff',.5);bei(120,()=>ring(x,y,w*1.5,'#ffffff',.5));burst(x,y,30,{c:C,v:w*5,s:13,l:.9});burst(x,y,14,{t:'glut',c:C,v:w*2.4,g:-260,s:9,l:1});
  wackel(document.querySelector('.stage'),8,380);el.animate([{transform:'scale(1)'},{transform:'scale(1.24) rotate(-2deg)',offset:.3},{transform:'scale(.98)',offset:.7},{transform:'scale(1)'}],{duration:460,easing:'ease-out',composite:'add'})});
 bei(1150,fertig)})}
