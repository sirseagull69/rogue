// ===== Effekte: Holzspäne, Glut, Kerbhiebe, Druckwellen, zerspringende Karten =====
const cv=document.querySelector('#fx'),cx=cv.getContext('2d'),ohneBew=matchMedia('(prefers-reduced-motion:reduce)').matches;
let pt=[],fxRun=0,fxLast=0;const rn=(a,b)=>a+Math.random()*(b-a),INK='#150c10',BONE='#f0e7d6',RED='#c1222f',HOT='#ff8a5c';
const size=()=>{const d=Math.min(1.5,devicePixelRatio||1);cv.width=innerWidth*d;cv.height=innerHeight*d;cx.setTransform(d,0,0,d,0,0)};addEventListener('resize',size);size();
const kick=()=>{if(!fxRun&&!ohneBew&&pt.length){fxRun=1;fxLast=performance.now();requestAnimationFrame(tick)}};
const gfxDazu=p=>{if(ohneBew)return;pt.push(p);kick()};
// o: t span|glut, v Tempo, g Schwerkraft, s Größe, l Dauer, c Farben, a0 a1 Winkel
function burst(x,y,n,o={}){if(ohneBew)return;for(let i=0;i<n;i++){const a=rn(o.a0??0,o.a1??6.283),v=rn(.25,1)*(o.v||520);pt.push({t:o.t||'span',x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,g:o.g??1100,r:rn(0,6),vr:rn(-14,14),s:rn(.5,1)*(o.s||15),l:rn(.6,1)*(o.l||.9),m:o.l||.9,k:rn(.16,.34),c:(o.c||[INK,BONE])[i%(o.c||[1,1]).length]})}if(pt.length>460)pt.splice(0,pt.length-460);kick()}
const slash=(x,y,len,a,w=26,c=BONE,l=.3)=>gfxDazu({t:'hieb',x,y,s:len,r:a,w,c,l,m:l,z:Array.from({length:7},()=>[rn(.12,.88),rn(-1,1),rn(.5,1)])}),
 ring=(x,y,s,c=BONE,l=.45)=>gfxDazu({t:'ring',x,y,s,c,l,m:l,r:rn(0,6),z:Array.from({length:22},()=>rn(.72,1.12))}),
 // Stern aus Keilen, wie ein ins Holz geschlagener Einschlag
 stern=(x,y,s,c=BONE,l=.26,n=13)=>gfxDazu({t:'stern',x,y,s,c,l,m:l,r:rn(0,6),z:Array.from({length:n},()=>[rn(.55,1),rn(.5,1)])});
function gfxHieb(x0,x1,o,u){cx.beginPath();cx.moveTo(x0,0);cx.quadraticCurveTo((x0+x1)/2,-o,x1,0);cx.quadraticCurveTo((x0+x1)/2,u,x0,0);cx.fill()}
function tick(n){const d=Math.min(.04,(n-fxLast)/1000);fxLast=n;cx.clearRect(0,0,innerWidth,innerHeight);pt=pt.filter(p=>(p.l-=d)>0);
 for(const p of pt){const k=p.l/p.m,e=1-k;
  if(p.t=='hieb'){const h=p.s/2,w=p.w*Math.min(1,k*1.5),x0=-h+p.s*Math.max(0,e*1.7-.7),x1=-h+p.s*Math.min(1,e*3.6);cx.save();cx.translate(p.x,p.y);cx.rotate(p.r);
   cx.fillStyle=INK;gfxHieb(x0-8,x1+8,w+9,w*.35+7);cx.fillStyle=p.c;gfxHieb(x0,x1,w,w*.3);cx.fillStyle=INK;gfxHieb(x0+(x1-x0)*.16,x0+(x1-x0)*.8,w*.34,-w*.12);
   cx.fillStyle=p.c;for(const[q,s,l]of p.z||[]){const a=-h+p.s*q;if(a>x1||a<x0)continue;const f=s>0?1:-1;cx.beginPath();cx.moveTo(a-5,f*w*.4);cx.lineTo(a+18*l,f*(w*.6+34*l*Math.min(1,e*3)));cx.lineTo(a+6,f*w*.35);cx.fill()}
   cx.restore();continue}
  if(p.t=='ring'){const R=p.s*(1-k**3),w=Math.max(1,15*k),z=p.z||[],m=z.length||22;for(const[c,b]of[[INK,w+6],[p.c,w]]){cx.fillStyle=c;cx.beginPath();
    for(let i=0;i<m;i++){const a=p.r+i/m*6.283,q=5.7/m,o=R*(z[i]||1);cx.moveTo(p.x+Math.cos(a)*R,p.y+Math.sin(a)*R);cx.lineTo(p.x+Math.cos(a+q*.5)*(R+b*(z[i]||1)),p.y+Math.sin(a+q*.5)*(R+b*(z[i]||1)));cx.lineTo(p.x+Math.cos(a+q)*R,p.y+Math.sin(a+q)*R);cx.lineTo(p.x+Math.cos(a+q*.5)*(R-b*.5),p.y+Math.sin(a+q*.5)*(R-b*.5))}cx.fill()}continue}
  if(p.t=='stern'){const m=p.z.length,R=p.s*Math.min(1,.45+e*2.2),i0=p.s*Math.max(0,e*1.5-.45);for(const[c,b]of[[INK,5],[p.c,0]]){cx.fillStyle=c;cx.beginPath();p.z.forEach(([l,w],i)=>{const a=p.r+i/m*6.283,q=.17*w+b/p.s,r1=R*l+b*2.4;if(r1<i0)return;const g=(t,r)=>[p.x+Math.cos(t)*r,p.y+Math.sin(t)*r];cx.moveTo(...g(a,Math.max(0,i0-b)));cx.lineTo(...g(a-q,i0+(r1-i0)*.4));cx.lineTo(...g(a,r1));cx.lineTo(...g(a+q,i0+(r1-i0)*.4));cx.closePath()});cx.fill()}continue}
  p.vy+=p.g*d;p.x+=p.vx*d;p.y+=p.vy*d;p.r+=(p.vr||0)*d;const z=p.s*Math.min(1,k*2);
  if(p.t=='glut'){const h=z*(1.05+.25*Math.sin(n*.02+p.s*9));cx.fillStyle=p.c;cx.beginPath();cx.moveTo(p.x,p.y-h);cx.quadraticCurveTo(p.x+z*.55,p.y-z*.1,p.x,p.y+z*.7);cx.quadraticCurveTo(p.x-z*.55,p.y-z*.1,p.x,p.y-h);cx.fill();continue}
  // Span: gerissener Splitter mit dunkler Kante
  const q=p.k||.24;cx.save();cx.translate(p.x,p.y);cx.rotate(p.r);const S=(m,c)=>{cx.fillStyle=c;cx.beginPath();cx.moveTo(-z-m,z*q*.2);cx.lineTo(-z*.35,-z*q-m);cx.lineTo(z*.2,-z*q*.55-m);cx.lineTo(z+m*1.6,-z*q*.1);cx.lineTo(z*.3,z*q*.9+m);cx.lineTo(-z*.5,z*q*.7+m);cx.fill()};
  if(p.c!=INK&&z>7)S(1.7,INK);S(0,p.c);if(p.c!=INK&&z>10){cx.fillStyle=INK;cx.beginPath();cx.moveTo(-z*.5,z*q*.3);cx.lineTo(z*.5,0);cx.lineTo(-z*.1,z*q*.5);cx.fill()}cx.restore()}
 if(pt.length)requestAnimationFrame(tick);else{fxRun=0;cx.clearRect(0,0,innerWidth,innerHeight)}}
const mitte=e=>{const b=e.getBoundingClientRect();return[b.left+b.width/2,b.top+b.height/2,b.width,b.height]};
const wackel=(e,q,ms=340)=>{if(ohneBew||!e)return;const k=[],n=8;for(let i=0;i<n;i++){const a=q*(1-i/n);k.push({transform:`translate(${rn(-a,a)}px,${rn(-a,a)}px) rotate(${rn(-a,a)*.05}deg)`})}e.animate([{transform:'none'},...k,{transform:'none'}],{duration:ms})};
// Treffer auf den Gegner, cs = gespielte Karten. Sieht je nach vorherrschender Farbe anders aus.
function treffer(cs,dmg){const F=document.querySelector('.fo');if(!F)return;const[x,y,w]=mitte(F),q=Math.min(2.4,.6+Math.log10(dmg+10)/2.2),n=[0,0,0,0];cs.forEach(c=>n[def(c).s]++);const s=n.indexOf(Math.max(...n));
 stern(x,y,w*.32*q,BONE,.16+.03*q);
 if(s==0)for(let i=0;i<Math.min(5,1+Math.round(q*1.3));i++)setTimeout(()=>slash(x+rn(-24,24),y+rn(-34,34),w*rn(1.1,1.6),[-.7,.6,-.15,1.3,-1.1][i],30*q,i%2?RED:BONE),i*65);
 if(s==1){ring(x,y,w*.6*q);setTimeout(()=>ring(x,y,w*.42*q,'#5fcfb8',.5),90);burst(x,y,16*q,{c:[BONE,BONE,'#5fcfb8'],v:620,s:26})}
 if(s==2){burst(x,y+w*.3,48*q,{t:'glut',c:[HOT,BONE,'#ffce5c'],v:460,g:-420,s:14,l:1.1,a0:3.3,a1:6.1});stern(x,y+w*.1,w*.6*q,HOT,.34,17)}
 if(s==3){for(let i=0;i<3;i++)setTimeout(()=>ring(x,y,w*(.4+i*.25)*q,i%2?BONE:RED,.5),i*85);burst(x,y,20*q,{t:'glut',c:[RED,BONE],v:380,g:60,s:12})}
 burst(x,y,22*q,{v:560*q,s:19,c:[INK,BONE,RED]});
 if(!ohneBew&&F.animate)F.animate([{transform:'none'},{transform:`translateY(3%) scale(${1+.05*q},${1-.09*q})`},{transform:'scale(.97,1.05)'},{transform:'none'}],{duration:330,delay:60,easing:'ease-out'})}
// Scherben rund um einen Einschlagpunkt: Liste von Vielecken in Prozent
function gfxScherben(n=9){const ex=rn(36,64),ey=rn(34,60),W=Array.from({length:n},(_,i)=>(i+rn(-.28,.28))/n*6.283),rand=a=>{const c=Math.cos(a),s=Math.sin(a),t=Math.min(c>0?(100-ex)/c:c<0?-ex/c:1e9,s>0?(100-ey)/s:s<0?-ey/s:1e9);return[ex+c*t,ey+s*t]},eck=[[0,0],[100,0],[100,100],[0,100]].map(p=>[(Math.atan2(p[1]-ey,p[0]-ex)+6.283)%6.283,p]);
 return W.map((a,i)=>{let b=W[(i+1)%n];if(b<a)b+=6.283;const m=eck.map(([w,p])=>[w<a?w+6.283:w,p]).filter(([w])=>w>a&&w<b).sort((p,q)=>p[0]-q[0]).map(e=>e[1]),zack=t=>{const r=rand(t),f=.5;return[ex+(r[0]-ex)*f+Math.sin(t*97)*6,ey+(r[1]-ey)*f+Math.cos(t*71)*6]};return{p:[[ex,ey],zack(a),rand(a),...m,rand(b),zack(b)],a:(a+b)/2,ex,ey}})}
// Eine Karte zerspringt: erst reißt sie auf, dann fliegen die Scherben
function shatter(el){ton('bruch');const[x,y,w]=mitte(el);if(ohneBew){el.style.visibility='hidden';return}
 el.querySelector('.plus')?.remove();const T=gfxScherben(9),h=el.outerHTML,css=p=>`polygon(${p.map(q=>q[0].toFixed(1)+'% '+q[1].toFixed(1)+'%').join(',')})`;
 stern(x,y,w*.85,BONE,.2,11);burst(x,y,20,{v:520,s:17,c:[BONE,INK,RED]});burst(x,y,10,{t:'glut',c:[HOT,RED],v:300,g:-200,s:9,l:.8});
 el.style.cssText+=';outline:none;background:none;border-color:transparent;box-shadow:none;animation:none;overflow:visible';el.innerHTML='';
 T.forEach(({p,a,ex,ey})=>{el.insertAdjacentHTML('beforeend',h);const s=el.lastChild,dx=Math.cos(a),dy=Math.sin(a),f=rn(70,150);s.style.cssText+=`;position:absolute;inset:-3px;margin:0;transform:none;box-shadow:none;animation:none;clip-path:${css(p)};transform-origin:${ex+dx*26}% ${ey+dy*26}%`;
  s.animate([{transform:'none'},{transform:`translate(${dx*7}px,${dy*7}px) rotate(${rn(-3,3)}deg)`,offset:.16,easing:'cubic-bezier(.2,.7,.5,1)'},{transform:`translate(${dx*f}px,${dy*f*.7-34}px) rotate(${rn(-90,90)}deg) scale(1.06)`,opacity:1,offset:.5,easing:'cubic-bezier(.5,0,.9,.6)'},{transform:`translate(${dx*f*1.5}px,${dy*f+230}px) rotate(${rn(-260,260)}deg) scale(.7)`,opacity:0}],{duration:rn(820,1020),fill:'forwards'})})}
// Der Gegner wird mitten durchgehauen. Promise endet, wenn er weg ist.
async function tot(F){if(FOLG[F.dataset.g]&&!ohneBew)return folgTod(F);const warte=ms=>new Promise(r=>setTimeout(r,ms)),[x,y,w]=mitte(F);ton('tod');slash(x,y,w*2,-.45,50,BONE,.42);burst(x,y,40,{v:760,s:24,c:[INK,BONE,RED]});if(ohneBew)return warte(400);
 // Zwei Hälften aus dem fertigen Gesamtbild des Gegners. Bewegte Schichten hinter clip-path und filter ruckeln in Safari
 const u=F.querySelector('img').src.replace(/-\d+\.webp/,'.webp'),halb=c=>{const i=new Image;i.src=u;i.alt='';i.style.cssText=`position:absolute;inset:0;width:100%;height:100%;will-change:transform;clip-path:polygon(${c})`;return i},a=halb('0 0,100% 0,100% 30%,0 72%'),b=halb('0 72%,100% 30%,100% 100%,0 100%');await Promise.all([a.decode(),b.decode()]).catch(()=>0);F.style.animation='none';F.replaceChildren(a,b);await warte(200);
 ton('bruch');for(let i=0;i<5;i++)burst(x+(i-2)*w*.2,y-(i-2)*w*.09,9,{v:380,s:20,g:900,a0:3.6,a1:5.9,c:[RED,BONE,INK]});stern(x,y,w*.8,RED,.3,15);
 a.animate([{},{transform:'translate(20%,-9%) rotate(9deg)',offset:.4,easing:'ease-in'},{transform:'translate(62%,86%) rotate(56deg)',opacity:0}],{duration:860,easing:'ease-out',fill:'forwards'});
 b.animate([{},{transform:'translate(-7%,3%) rotate(-3deg)',offset:.4,easing:'ease-in'},{transform:'translate(-24%,82%) rotate(-18deg)',opacity:0}],{duration:900,easing:'ease-out',fill:'forwards'});
 setTimeout(()=>burst(x,y+w*.5,34,{v:520,s:22,a0:3.3,a1:6.1,c:[INK,BONE]}),620);await warte(860)}
