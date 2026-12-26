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
// ===== Leben in den Karten ab Episch: Die Figur bewegt sich vor ihrem Grund =====
// Ein einziges WebGL-Bild zeichnet reihum alle bewegten Karten, jede bekommt das Ergebnis in ihr eigenes <canvas class="leb"> über dem stehenden Bild.
// Neue Karte: eine Zeile in LEB. Punkte in Kartenbreiten (x 0 bis 1, y 0 bis 1.4). Bausteine, mit Leerzeichen getrennt:
//   d:x,y,rx,ry,dx,dy,grad,tempo,versatz  dreht den Bereich um den Punkt dx,dy (Flügel, Arm, Kopf)
//   w:x,y,rx,ry,wx,wy,stärke,tempo,dichte  läuft als Welle durch, wx,wy ist die Richtung des Ausschlags (Flammen, Haare, Stoff)
//   p:x,y,rx,ry,stärke,tempo              schwillt an und ab (Atem, Herz)
//   a:x,y,r                                Auge oder Licht: blitzt auf und blinzelt
const LEB={};
{const still=matchMedia('(prefers-reduced-motion:reduce)').matches,M=.12,N=9;
 const VS='attribute vec2 a;varying vec2 v;uniform vec2 g;void main(){v=vec2(-.12+1.24*(a.x*.5+.5),-.12+1.64*(.5-a.y*.5));gl_Position=vec4(a,0.,1.);}';
 const FS=`precision highp float;varying vec2 v;uniform sampler2D F,R;uniform float t,st,po,wu,px,nur;uniform vec2 ki;uniform vec4 A[${N}],B[${N}],C[${N}];
float s(float x){return smoothstep(-px,px,x);}
float h1(float n){return fract(sin(n*12.9898)*43758.5453);}
float strahl(vec2 q,float n,float b,float dr){float a=atan(q.y,q.x)/6.2831853*n+dr,i=floor(a),f=abs(fract(a)-.5);float r=length(q);return s((b*(.75+.5*h1(mod(i,n)))-f)*6.2831853/n*r);}
float flamme(vec2 p,float n,float ho,float v0,float ve){float x=p.x*n+ve+.35*sin(p.y*9.-t*v0)*(1.15-p.y),i=floor(x),f=abs(fract(x)-.5)*2.;float H=ho*(.6+.6*h1(i+ve*7.))*(1.+.12*sin(t*v0*1.3+i*2.1));float y=1.15-p.y;return s((1.-f-pow(clamp(y/H,0.,1.),.7))*.5/n*step(y,H));}
vec3 grund(vec2 p){vec2 c=st<3.5?vec2(.625,.417):vec2(.625,.533),q=p-c;float r=length(q);vec3 K=vec3(.082,.047,.063),o;
 if(st<3.5){o=mix(vec3(.357,.227,.612),vec3(.28,.165,.5),strahl(q,18.,.24,t*.05));o=mix(o,vec3(.85,.72,1.),s(.353+.008*sin(t*1.3)-r));}
 else if(st<4.5){o=vec3(.91,.655,.133);o=mix(o,vec3(.81,.54,.07),strahl(q,16.,.09,.5+t*.16));o=mix(o,vec3(.702,.086,.122),strahl(q,16.,.25,t*.16)*s(r-.41));o=mix(o,K,s(.393-r));o=mix(o,vec3(1.,.94,.753),s(.378-r));}
 else if(st<5.5){o=mix(vec3(.56,.102,.086),vec3(.71,.165,.11),strahl(q,14.,.24,-t*.1));o=mix(o,K,s(.393-r));o=mix(o,vec3(1.,.604,.235),s(.378+.012*sin(t*2.6)-r));o=mix(o,K,flamme(p,5.,.52,3.1,0.));o=mix(o,vec3(.91,.208,.165),flamme(p,6.,.34,4.3,3.4));}
 else if(st<6.5){float a=atan(q.y,q.x),w=r/(1.+.035*sin(3.*a+1.3)+.02*sin(7.*a+4.)+.012*sin(13.*a));float f=fract(w*14.3-t*.32);o=mix(vec3(.09,.286,.235),vec3(.059,.204,.169),s((.25-abs(f-.5))/14.3));o=mix(o,K,s(.377-r));o=mix(o,vec3(.616,.94,.784),s(.36+.008*sin(t*1.1)-r));}
 else{o=mix(vec3(.106,.29,.627),vec3(.078,.227,.518),strahl(q,12.,.22,t*.06));vec2 e=p-vec2(.525,.633);float a=atan(e.y,e.x)/6.2831853*11.+.15,i=floor(a),f=fract(a)-.5;float R=min(.6/max(abs(cos((i+.35)/11.*6.2831853)),.001),.85/max(abs(sin((i+.35)/11.*6.2831853)),.001)),L=R*(.7+.12*h1(i)+.035*sin(t*1.7+i*1.9));float rr=length(e),b=(rr-L)*.17;float z=abs(f)*.571*rr;float zk=s(b-z);o=mix(o,mix(vec3(.498,.878,.961),vec3(.91,.984,1.),step(0.,f)),zk);o=mix(o,K,s(.387-r));o=mix(o,vec3(.741,.953,.984),s(.372-r));}
 return o;}
void main(){vec2 p=v;vec2 k=abs(p-vec2(.5,.7))-vec2(.5,.7)+.035;float in0=s(.035-length(max(k,0.)));
 vec4 o=vec4(grund(p+ki*.035),1.)*in0;if(nur>.5){gl_FragColor=o;return;}
 vec4 ra=texture2D(R,vec2(p.x,(p.y/1.4+1.)/3.))*step(p.y,1.395)*step(0.,p.y)*step(0.,p.x)*step(p.x,1.);o=ra+o*(1.-ra.a);
 vec2 b=vec2(.55,st<3.5?.62:.8),q=(p-b)/(1.+po)+b;float ho=max(0.,1.22-q.y);q.x-=(ki.x*.05+.011*sin(t*.9))*ho;q.y-=ki.y*.03*ho;q.y=1.22-(1.22-q.y)/(1.+.012*sin(t*1.7));
 vec2 d=vec2(0.);float hell=0.;
 for(int i=0;i<${N};i++){float ty=B[i].x;if(ty<.5)break;vec2 e=(q-A[i].xy)/A[i].zw;if(ty>3.5)e/=1.5;float w=max(0.,1.-dot(e,e));if(w<=0.)continue;float m=w;w=ty<1.5?smoothstep(0.,.75,w):w*w*(3.-2.*w);
  if(ty<1.5){float a=-B[i].y*sin(t*B[i].z+B[i].w)*w*wu,c=cos(a),z=sin(a);vec2 u=q-C[i].xy;d+=vec2(c*u.x-z*u.y,z*u.x+c*u.y)-u;}
  else if(ty<2.5){vec2 n=C[i].xy;d+=n*B[i].y*wu*sin(dot(q,vec2(-n.y,n.x))*B[i].w+(-n.y+n.x>=0.?1.:-1.)*t*B[i].z+q.x*3.)*w;}
  else if(ty<3.5)d-=(q-A[i].xy)*min(.3,B[i].y*wu)*(.5+.5*sin(t*B[i].z))*w;
  else{float z=fract(t*.23+B[i].w),l=smoothstep(0.,.016,z)*(1.-smoothstep(.026,.05,z));if(A[i].z<.06)d.y+=(q.y-A[i].y)*.8*l*m*m;hell=max(hell,w*(.25+.3*sin(t*2.4+B[i].w*9.)+(wu-1.)*.5));}}
 q+=d;vec4 f=vec4(0.);if(q.x>0.&&q.x<1.&&q.y>0.&&q.y<1.4)f=texture2D(F,vec2(q.x,q.y/1.4));
 float he=max(max(f.r,f.g),f.b);f.rgb+=clamp(hell,0.,1.)*smoothstep(.35,.6,he)*(vec3(1.,.97,.8)*f.a-f.rgb);
 vec2 sq=q-vec2(-.05,.06)*po*3.;float sa=po>.01&&sq.x>0.&&sq.x<1.&&sq.y>0.&&sq.y<1.2?texture2D(F,vec2(sq.x,sq.y/1.4)).a*.55*in0:0.;o.rgb*=1.-sa;
 f*=1.-s(p.y-(st<3.5?1.0:1.2));float ra2=smoothstep(.465,.485,abs(p.x-.5));f*=1.-ra2*(st<3.5?smoothstep(.62,.8,p.y):smoothstep(.8,1.,p.y));gl_FragColor=f+o*(1.-f.a);}`;
 let gl,cv,U,tx={},stufe=0,liste=[],lauf=0,naechst=0,mess=[0,0],zuletzt=0,kipp=[0,0],ziel=null;const wucht=new WeakMap,akt=new Map;
 const start=()=>{cv=document.createElement('canvas');gl=cv.getContext('webgl',{premultipliedAlpha:true,alpha:true,antialias:false,preserveDrawingBuffer:true});if(!gl)return 0;
  const P=gl.createProgram();for(const[a,b]of[[gl.VERTEX_SHADER,VS],[gl.FRAGMENT_SHADER,FS]]){const o=gl.createShader(a);gl.shaderSource(o,b);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS)&&!gl.isContextLost())console.warn('leben',gl.getShaderInfoLog(o));gl.attachShader(P,o)}
  gl.linkProgram(P);if(!gl.getProgramParameter(P,gl.LINK_STATUS))return 0;gl.useProgram(P);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);const l=gl.getAttribLocation(P,'a');gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,2,gl.FLOAT,false,0,0);
  U={};for(const n of['F','R','t','st','po','wu','px','nur','ki','A','B','C'])U[n]=gl.getUniformLocation(P,n);gl.uniform1i(U.F,0);gl.uniform1i(U.R,1);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);
  cv.addEventListener('webglcontextlost',e=>{e.preventDefault();gl=null;tx={};for(const c of document.querySelectorAll('.leb'))c.remove();akt.clear();stufe=9});return 1};
 const bild=url=>{let b=tx[url];if(b){b.z=performance.now();return b.t}b=tx[url]={z:performance.now(),t:null};const i=new Image;i.onload=()=>(i.decode?i.decode():Promise.resolve()).catch(()=>{}).then(()=>{if(!gl)return;const T=gl.createTexture();gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,T);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,i);for(const[a,b]of[[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE],[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR]])gl.texParameteri(gl.TEXTURE_2D,a,b);b.t=T});i.src=url;
  const k=Object.keys(tx);if(k.length>18){k.sort((a,b)=>tx[a].z-tx[b].z);const w=k.find(u=>!/rahmen/.test(u)&&tx[u].t);if(w&&w!=url){gl.deleteTexture(tx[w].t);delete tx[w]}}return null};
 const bau={};const teile=id=>{if(bau[id])return bau[id];const a=new Float32Array(N*4),b=new Float32Array(N*4),c=new Float32Array(N*4);(LEB[id]||'').trim().split(/\s+/).filter(Boolean).slice(0,N).forEach((s,i)=>{const z=s.slice(2).split(',').map(Number),j=i*4;
   if(s[0]=='a'){a.set([z[0],z[1],z[2],z[2]],j);b.set([4,0,0,(z[3]||0)+i*.0+.55],j);return}a.set(z.slice(0,4),j);
   if(s[0]=='d'){b.set([1,z[6]*Math.PI/180,z[7]||1.5,z[8]||0],j);c.set([z[4],z[5],0,0],j)}if(s[0]=='w'){const l=Math.hypot(z[4],z[5])||1;b.set([2,z[6],z[7]||3,z[8]||11],j);c.set([z[4]/l,z[5]/l,0,0],j)}if(s[0]=='p')b.set([3,z[4],z[5]||1.7,0],j)});return bau[id]={a,b,c}};
 const RA={3:'episch',4:'gold',5:'vermacht',6:'geheim',7:'mythisch'},KR={3:.75,4:1,7:1.15,5:1.3,6:1.3};
 const stufeVon=e=>+(/ st-(\d)/.exec(e.className)?.[1]||(e.classList.contains('leg')?4:0));
 // zeichnet Karte e einmal; x: Zeit seit Auftritt in s (oder null)
 const mal=(e,c,t,k,ki)=>{const m=/^(.*\/)?sp-(\w+)\.webp/.exec(e.querySelector('img')?.getAttribute('src')||'');if(!m)return 0;const F=bild(m[0]),R=bild((m[1]||'')+'rahmen-'+RA[k]+'.webp');if(!F||!R)return 0;
  const W=Math.min(Math.round(e.clientWidth*1.24*Math.min(devicePixelRatio||1,2)),900),H=Math.round(W*1.64/1.24);if(!W)return 0;if(cv.width<W||cv.height<H){cv.width=Math.max(cv.width,W);cv.height=Math.max(cv.height,H)}if(c.width!=W){c.width=W;c.height=H}
  const w0=wucht.get(e),x=w0==null?9:t-w0,w=x>=0&&x<1.5?Math.sin(Math.min(1,x/.22)*Math.PI/2)*Math.pow(1-Math.max(0,x-.22)/1.28,2):0,an=e.closest('.on')?1:0,T=teile(m[2]),kr=KR[k]*(e.classList.contains('wach')?1.35:1);
  gl.viewport(0,0,W,H);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,R);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,F);
  gl.uniform1f(U.t,t%600+w*.9);gl.uniform1f(U.st,k);gl.uniform1f(U.nur,0);gl.uniform1f(U.po,w*(.05+.03*(k==4?4:k>4?5:3))+an*.03);gl.uniform1f(U.wu,kr*(1+an*.25+w*0.6));gl.uniform1f(U.px,.75*1.24/W);gl.uniform2f(U.ki,ki[0],ki[1]);
  gl.uniform4fv(U.A,T.a);gl.uniform4fv(U.B,T.b);gl.uniform4fv(U.C,T.c);gl.drawArrays(gl.TRIANGLES,0,3);const g=c.getContext('2d');g.clearRect(0,0,W,H);g.drawImage(cv,0,cv.height-H,W,H,0,0,W,H);return 1};
 const suche=()=>{const G=document.querySelector('#gross:not([hidden])'),q=s=>[...document.querySelectorAll(s)].filter(e=>e.offsetWidth&&!e.classList.contains('back')&&stufeVon(e)>2),rang=e=>(e.closest('.on')?9:0)+[0,0,0,1,2,4,5,3][stufeVon(e)];
  const max=[4,2,1,0][stufe]??0;let l=G?q('#gross .gk:not(.lock)>.card.sp'):[...q('#table>.card.sp').slice(0,5),...q('.pk-vor.auf>.card.sp,.pk-fan .card.sp,.pk-ablage .card.sp').slice(0,max+1),...q('.hand .card.sp').sort((a,b)=>rang(b)-rang(a)).slice(0,max)];if(stufe>8)l=[];if(LEB.$alle)return liste=[...document.querySelectorAll(LEB.$alle)].filter(e=>stufeVon(e)>2);
  if(!G&&document.querySelector('#modal:not([hidden])'))l=[];liste=l;for(const[e,c]of akt)if(!l.includes(e)){c.remove();akt.delete(e)}};
 let vorher=0;
 // Wächter: läuft das Spiel im Schnitt unter 25 Bildern je Sekunde, bewegen sich weniger Handkarten (4, 2, 1, 0)
 const waechter=now=>{const d=now-vorher;vorher=now;if(d>400||!liste.length||liste[0].closest('#gross'))return;mess[0]+=d;if(++mess[1]>=60){if(mess[0]/60>40&&stufe<3){stufe++;naechst=0}mess=[0,0]}};
 const bildlauf=now=>{lauf=0;waechter(now);if(document.hidden)return plan();if(now>naechst){naechst=now+160;suche()}if(!liste.length){setTimeout(plan,140);return}
  const gr=!!liste[0].closest('#gross'),takt=gr?0:38;if(now-zuletzt>=takt){const dt=now-zuletzt;zuletzt=now;const t=now/1000;
   if(gr){const z=ziel||[Math.sin(t*.7)*.35,Math.cos(t*.53)*.25];kipp=kipp.map((a,i)=>a+(z[i]-a)*.12)}
   for(const e of liste){let c=akt.get(e);if(!e.isConnected)continue;if(!wucht.has(e)&&e.closest('.pk-vor'))wucht.set(e,t+.3);const neu=!c;if(neu){c=document.createElement('canvas');c.className='leb'}if(mal(e,c,t,stufeVon(e),gr?kipp:[Math.sin(t*.6+e.offsetLeft)*.25,0])&&neu){e.querySelector('img').after(c);akt.set(e,c)}}
   }
  plan()};
 const plan=()=>{if(!lauf&&gl)lauf=requestAnimationFrame(bildlauf)};
 if(!still&&start()){plan();const T=document.querySelector('#table'),G=document.querySelector('#gross'),jetzt=()=>performance.now()/1000;
  if(T)new MutationObserver(L=>{for(const m of L)for(const e of m.addedNodes)if(e.classList?.contains('sp')&&stufeVon(e)>2){naechst=0;wucht.set(e,jetzt()+.25+[...T.children].indexOf(e)*.045)}}).observe(T,{childList:true});
  if(G){new MutationObserver(()=>{const c=G.querySelector('.gk:not(.lock)>.card.sp');naechst=0;if(c&&!wucht.has(c))wucht.set(c,jetzt()+.35)}).observe(G,{childList:true});
   const f=e=>{const K=e.target.closest?.('.gk');if(!K){ziel=null;return}const b=K.getBoundingClientRect();ziel=[Math.max(-1,Math.min(1,(e.clientX-b.left)/b.width*2-1)),Math.max(-1,Math.min(1,(e.clientY-b.top)/b.height*2-1))];if(e.type=='pointerdown'){const c=K.querySelector('.card.sp');if(c)wucht.set(c,jetzt())}};
   G.addEventListener('pointerdown',f);G.addEventListener('pointermove',f);for(const n of['pointerup','pointercancel','pointerleave'])G.addEventListener(n,()=>ziel=null)}}
 // Stehender Grund einer Stufe als Bild, für werkzeug/grund.js
 LEB.$grund=(k,W)=>{cv.width=Math.round(W*1.24);cv.height=Math.round(W*1.64);gl.viewport(0,0,cv.width,cv.height);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);gl.uniform1f(U.t,0);gl.uniform1f(U.st,k);gl.uniform1f(U.nur,1);gl.uniform1f(U.px,.7/W);gl.uniform2f(U.ki,0,0);gl.drawArrays(gl.TRIANGLES,0,3);return cv.toDataURL()};
 // Für Filme und Proben: LEB.$alle = Selektor, LEB.$zeit(t) zeichnet alle Karten zum Zeitpunkt t
 LEB.$zeit=(t,ki=[0,0])=>{suche();cancelAnimationFrame(lauf);lauf=1;let n=0;for(const e of liste){let c=akt.get(e);if(!c){c=document.createElement('canvas');c.className='leb'}if(mal(e,c,t,stufeVon(e),ki)){n++;if(!akt.has(e)){e.querySelector('img').after(c);akt.set(e,c)}}}return n};
 LEB.$wucht=(e,t)=>wucht.set(e,t??performance.now()/1000)}
Object.assign(LEB,{
drache:'d:.2,.35,.24,.5,.36,.55,5,1.6 d:.72,.32,.36,.36,.48,.5,2,1.6,1 w:.88,.45,.16,.16,0,1,.016,6,24 d:.78,.75,.24,.24,.6,.85,4,1.6,2 a:.755,.245,.05',
phoenix:'d:.18,.5,.36,.42,.46,.56,5.67,2.4 d:.9,.36,.26,.5,.72,.56,-3.48,2.4 d:.66,.2,.24,.24,.6,.4,1.62,1.2,1 w:.42,.24,.2,.24,1,0,.0113,4,16 w:.5,1.05,.7,.3,1,0,.0178,4.5,13 a:.655,.175,.045',
nidhogg:'d:.68,.35,.42,.42,.4,.45,1.8,1.5 w:.17,.45,.24,.5,1,0,.0126,2.6,10 p:.4,1.05,.6,.3,.0315,1.6 w:.85,.8,.24,.3,1,0,.009,2,12 d:.78,.52,.2,.14,.55,.5,2.29,3 a:.725,.375,.05',
truhe:'d:.45,.72,.6,.2,.95,.76,1.3,2.2 d:.68,.35,.36,.36,.72,.62,1.8,1.1 w:.88,.16,.16,.22,1,0,.0146,2.4,12 d:.55,.6,.22,.18,.4,.55,2.02,2.2,1 a:.47,.86,.07 a:.65,.86,.07,.55 a:.57,.38,.04,.1 a:.68,.35,.04,.1',
teufel:'d:.66,.3,.4,.34,.68,.55,1.8,1.1 d:.42,.85,.34,.34,.42,.6,4.5,1.8 p:.555,.885,.09,.09,.126,5.5 w:.8,.7,.24,.3,1,0,.0072,2,20 a:.65,.375,.045 a:.76,.4,.04',
// Episch
taschenvieh:'d:.88,.32,.2,.22,.84,.45,1.1,5 p:.5,.8,.55,.3,.05,2.2 d:.65,.15,.3,.18,.62,.25,4,2 d:.6,.35,.3,.24,.6,.55,2,2.2,1 a:.565,.35,.06 a:.73,.32,.05',
graeber:'d:.62,.35,.42,.4,.6,.65,2,1.2 d:.88,.2,.24,.28,.7,.5,1.1,1.6,1 d:.7,.86,.18,.2,.8,1,7,3 w:.52,.58,.14,.2,1,0,.012,2.5,16 a:.62,.37,.04 a:.71,.36,.04',
tod:'d:.7,.48,.34,.4,.72,.85,1.8,1.1 w:.545,.56,.1,.16,1,0,.0136,7,18 d:.33,.6,.24,.24,.2,.95,2.19,1.8 p:.72,.62,.18,.14,.0365,2.5 a:.655,.44,.05 a:.77,.42,.05',
blitz:'p:.62,.4,.3,.6,.05,9 w:.3,.35,.32,.32,1,0,.012,2.6,12 w:.85,.4,.24,.36,1,0,.012,2.6,12 d:.25,.6,.3,.5,.5,.95,1.6,3 a:.66,.35,.13 a:.55,.75,.08,.3',
gold:'d:.62,.4,.55,.45,.6,.75,2,1.2 d:.22,.47,.14,.16,.22,.36,7.8,2.4 d:.56,.3,.12,.14,.56,.2,7.8,2.6,1 d:.9,.52,.14,.16,.9,.42,7.8,2.4,2 a:.66,.46,.035',
sonne:'d:.55,.55,.62,.62,.55,.55,2,.8 w:.55,.18,.5,.14,1,0,.014,3,14 w:.2,.55,.16,.4,0,1,.014,3,14 w:.92,.55,.16,.4,0,1,.014,3,14 p:.55,.92,.4,.14,.06,2 a:.44,.51,.04 a:.7,.46,.05',
balg:'d:.6,.7,.75,.6,.6,1.05,2,1.7 d:.64,.38,.26,.24,.62,.52,2,1.7,1 p:.42,.58,.26,.16,.05,2.6 a:.56,.36,.035 a:.69,.36,.035',
schmied:'d:.4,.24,.44,.34,.18,.45,6.12,2.6 w:.84,.42,.16,.14,0,1,.0126,4,16 w:.6,.55,.18,.18,1,0,.009,2,14 d:.8,.75,.2,.2,.85,.6,2.7,2.6,1 a:.25,.88,.1,.2',
grab:'d:.32,.42,.2,.34,.33,.12,4.17,1.7 d:.63,.38,.28,.3,.66,.62,2,1.1 d:.68,.72,.22,.2,.65,.9,4,2.2,1 a:.32,.58,.11 a:.57,.42,.04 a:.65,.42,.04',
mohn:'d:.66,.48,.44,.44,.55,.95,2.63,1.1 w:.66,.3,.44,.24,0,1,.0066,2,9 d:.13,.62,.16,.22,.3,.95,2.41,1.6 d:.3,.72,.14,.16,.35,.95,3.29,1.6,1 p:.6,.44,.16,.12,.0919,1.2',
gilde:'d:.82,.45,.26,.34,.95,.75,5.06,2.6 w:.62,.7,.18,.2,1,0,.008,2,14 d:.5,.35,.4,.34,.45,.75,1.8,1 a:.6,.24,.08 a:.56,.41,.035,.4',
feuer:'w:.35,.3,.45,.3,0,1,.0107,5,13 w:.25,.65,.32,.4,0,1,.022,5,13 w:.55,.9,.4,.14,1,0,.02,5,13 d:.75,.72,.3,.3,.52,.55,5,2.4 d:.78,.42,.32,.22,.5,.5,2,2.4,3 a:.66,.4,.045',
axt:'d:.55,.55,.62,.65,.55,1,2,1.3 w:.25,.6,.14,.16,0,1,.014,1.8,20 w:.85,.62,.14,.16,0,1,.014,1.8,20 a:.525,.28,.04 a:.605,.28,.04',
erlkoenig:'d:.68,.35,.38,.4,.68,.7,1.62,1.1 d:.34,.68,.22,.22,.24,.95,4.33,2.6 w:.72,.75,.28,.34,1,0,.0102,2.2,10 w:.35,.42,.2,.14,0,1,.0117,2.4,12 a:.62,.375,.035 a:.73,.4,.035',
spielmann:'d:.68,.68,.26,.34,.6,.6,5.1,4.5 d:.6,.36,.4,.32,.55,.62,2.92,2.25 w:.22,.26,.26,.24,0,1,.0146,2.6,10 d:.84,.68,.2,.24,.85,.95,2.92,4.5,1 d:.33,.82,.2,.2,.1,1,3.65,4.5 p:.64,.39,.12,.1,.0875,4.5',
vielfrass:'p:.56,.52,.4,.36,.081,3 d:.38,.52,.24,.24,.15,.75,4.97,3 w:.5,.15,.55,.18,0,1,.0038,3,16 d:.62,.62,.16,.14,.55,.75,6.3,3,1 a:.46,.215,.05 a:.68,.24,.05',
frist:'d:.5,.75,.6,.5,.36,.02,4.5,1.4 d:.72,.2,.36,.4,.5,.52,1.8,1.4,1 d:.88,.1,.16,.12,.72,.15,4.55,4 w:.15,.75,.16,.24,1,0,.0108,3,10 a:.69,.1,.04',
pfand:'d:.26,.44,.28,.3,.16,.8,5.1,1.8 d:.66,.35,.34,.34,.68,.65,2,1.2 d:.55,.76,.16,.16,.55,.65,9,2.2 p:.68,.47,.12,.08,.1,2.4 a:.3,.42,.08 a:.685,.35,.035',
rune:'d:.55,.22,.36,.32,.5,.38,2,1.6 d:.4,.08,.18,.14,.5,.16,2,3.2 p:.42,.72,.26,.24,.05,1.4 a:.41,.72,.18 a:.42,.07,.03',
mitternacht:'d:.68,.4,.09,.24,.67,.6,2.59,3.1 d:.2,.24,.3,.28,.5,.25,5.4,3.2 d:.8,.22,.24,.22,.75,.38,4.5,2.4 d:.2,.78,.3,.34,.36,.72,4.5,3.2,1 a:.59,.52,.04 a:.77,.52,.04',
schrat:'d:.66,.34,.36,.32,.62,.62,2,1.1 d:.26,.32,.2,.2,.46,.32,7,1.8 d:.9,.26,.16,.18,.76,.3,7,1.8,2 d:.78,.62,.22,.26,.7,.75,4,1.6 p:.4,.8,.4,.2,.04,1.5 a:.61,.29,.035 a:.74,.295,.035',
astloch:'d:0.5114,0.3495,0.3874,0.4102,0.5456,0.6913,1.62,1.9 d:0.0898,0.6913,0.2735,0.3191,-0.0014,1.0104,4.86,5 w:0.5228,0.5774,0.2735,0.2279,1,0,0.0113,2.4,12 d:0.8419,0.4976,0.1595,0.1367,0.8419,0.6685,4.05,2 a:0.4772,0.3381,0.0399 a:0.614,0.3039,0.0513',
moorlilie:'d:.56,.45,.55,.42,.5,.95,1.8,1.1 w:.2,.4,.28,.3,0,1,.0108,2,9 w:.88,.4,.24,.34,0,1,.0108,2,9 d:.55,.22,.26,.16,.5,.4,4.5,2 d:.2,.8,.28,.24,.45,.9,4.5,1.6 d:.82,.8,.28,.24,.55,.9,4.5,1.6,2 a:.63,.475,.055',
// Legendär
narr:'d:.6,.45,.34,.4,.6,.8,1.62,1.7 d:.22,.52,.24,.24,.32,.9,2.49,2.6 d:.3,.24,.2,.24,.42,.22,4.26,2 d:.85,.28,.2,.26,.72,.22,4.26,2,2 d:.65,.12,.22,.2,.55,.2,3.72,2,1 d:.7,.95,.24,.2,.9,1.05,2.66,2.6 a:.55,.48,.035 a:.66,.47,.035',
weber:'d:.62,.3,.34,.4,.62,.65,1.27,1 d:.22,.9,.16,.24,.2,.7,2.83,2.2 d:.2,.68,.24,.2,.05,.95,2.66,1.5 d:.88,.5,.2,.24,.95,.8,2.66,1.5,1.5 w:.55,.63,.4,.1,0,1,.0086,2.6,12 w:.4,.6,.14,.36,1,0,.0075,2,9 a:.685,.18,.045 a:.61,.32,.035 a:.725,.33,.035',
eibe:'d:.12,.5,.2,.34,.2,.75,3.38,1.4 d:.9,.52,.18,.28,.82,.75,3.38,1.4,2 w:.55,.25,.5,.26,1,0,.008,1.8,8 d:.7,.08,.18,.14,.66,.18,5.51,3.4 p:.61,.62,.14,.16,.081,1.6 w:.62,.7,.2,.24,1,0,.0097,2,12 a:.55,.44,.03 a:.66,.44,.03',
fresser:'d:.68,.52,.32,.24,.52,.42,3.93,1.6 d:.62,.2,.42,.28,.45,.45,1.8,1.6,3.1 w:.2,.55,.3,.4,1,0,.0092,2.4,12 d:.3,.8,.34,.2,.1,.78,1.97,2.2 w:.5,1,.6,.2,1,0,.0078,2.4,12 a:.45,.19,.035 a:.75,.38,.15,.2',
joker:'d:.5,.3,.36,.34,.52,.52,2,1.8 d:.52,.8,.42,.36,.6,1.05,5,2.2 w:.12,.72,.2,.34,1,0,.016,2.6,10 d:.8,.42,.22,.2,.7,.55,4,1.8,1 a:.385,.36,.05 a:.56,.32,.05 a:.49,.45,.1,.3',
schnitter:'d:.45,.2,.75,.36,.32,.75,1.1,1.3 d:.62,.45,.3,.34,.62,.75,2,1.1,1 w:.82,.3,.18,.3,1,0,.0131,2.8,11 w:.85,.85,.26,.4,1,0,.0102,2.2,8 p:.63,.6,.14,.1,.051,2.6 a:.565,.46,.045 a:.695,.42,.045',
puppen:'d:.25,.72,.26,.44,.28,.38,2.15,2 d:.72,.82,.24,.4,.78,.45,1.84,2,2 d:.3,.88,.14,.24,.28,.7,2.28,3.2 d:.62,.92,.14,.24,.65,.74,2.28,3.2,1.5 d:.65,.25,.32,.34,.65,.55,1.21,1.1 a:.645,.365,.035 a:.75,.35,.035',
zeit:'d:.4,.76,.1,.13,.48,.78,5.63,1.6 d:.45,.72,.4,.38,.5,1.05,2.75,1.5 d:.66,.35,.34,.34,.66,.62,1.8,1.1 d:.82,.95,.14,.24,.75,.78,3.06,2.4 d:.82,.47,.16,.08,.7,.45,3.06,3 a:.66,.32,.035 a:.77,.32,.035',
ruebe:'d:.2,.36,.24,.4,.2,.9,.99,1.8 d:.22,.16,.24,.2,.22,.34,4.59,2.6,1 d:.66,.3,.32,.34,.66,.6,.99,1 w:.58,.75,.32,.36,1,0,.0118,2.1,8 d:.37,.7,.12,.18,.35,.55,3.49,2.4 d:.8,.72,.12,.22,.78,.55,2.96,2.4,2 a:.56,.29,.035 a:.7,.27,.035 a:.155,.42,.03,.4 a:.245,.425,.03,.4',
lindwurm:'d:.6,.28,.44,.38,.28,.6,1.8,1.6 w:.82,.48,.2,.14,0,1,.0109,6,20 w:.3,.22,.28,.3,0,1,.0075,2.6,11 d:.65,.5,.16,.14,.5,.35,2.66,3.2 w:.4,1.05,.6,.24,0,1,.0063,1.8,7 a:.635,.275,.045',
esel:'d:.55,.45,.4,.45,.6,.95,1.62,2 d:.2,.42,.22,.24,.36,.35,5.26,2.4 d:.82,.2,.2,.32,.7,.42,3.13,2.8 d:.55,.65,.24,.14,.6,.42,3.1,4 w:.45,.9,.16,.4,0,1,.016,5,9 d:.53,.27,.18,.14,.53,.36,3.65,2 a:.52,.45,.035 a:.7,.445,.035',
hel:'d:.65,.4,.36,.45,.65,.8,1.39,1 d:.24,.72,.22,.32,.2,1.1,2.3,1.6 w:.45,.6,.14,.36,1,0,.0095,2,8 w:.88,.65,.16,.4,1,0,.0106,2,8 w:.6,1.08,.18,.2,1,0,.0075,2.4,10 a:.57,.41,.035 a:.73,.41,.045',
vetter:'d:.68,.42,.32,.34,.65,.72,1.46,2.3 d:.26,.26,.24,.26,.42,.24,4.78,2.3 d:.88,.2,.18,.26,.72,.15,4.07,2.3,2 d:.32,.65,.18,.3,.35,.9,2.29,1.7 d:.72,.7,.3,.2,.72,.62,1.59,2.3,1 p:.73,.53,.12,.08,.0744,4.6 a:.72,.4,.035',
zerteilt:'d:.65,.45,.5,.36,.65,.75,2,1.3 w:.65,.72,.42,.12,1,0,.024,1.8,5 w:.62,.87,.34,.14,1,0,.024,1.8,5 w:.4,.55,.16,.26,1,0,.012,2,10 p:.6,.08,.5,.1,.06,1.6 a:.68,.31,.04',
// Mythisch
kaiser:'d:.6,.32,.4,.42,.6,.65,1.8,.9 w:.45,.8,.26,.4,1,0,.0162,1.7,7 p:.55,.55,.3,.2,.054,1.4 w:.2,.6,.2,.16,0,1,.009,1.8,12 d:.8,.55,.2,.26,.8,.8,2.34,.9,1 a:.605,.2,.06 a:.55,.36,.035,.2 a:.67,.35,.035,.2',
golem:'d:.36,.88,.42,.36,.55,.75,5,1.6 d:.64,.3,.26,.32,.62,.6,2,1.1 p:.36,.88,.36,.32,.12,1.6 d:.2,.42,.26,.2,.3,.58,3,1.1 p:.8,.7,.28,.36,.05,1.1 a:.6,.29,.035 a:.7,.29,.035 a:.72,.7,.1,.3',
nornen:'d:0.1252,0.468,0.2693,0.3591,0.1588,0.8383,1.92,1.1 d:0.4955,0.2436,0.2693,0.3142,0.4618,0.5578,1.59,1.1,2 d:0.7311,0.5017,0.2693,0.3366,0.7199,0.8944,1.46,1.1,4 d:0.5965,0.8383,0.202,0.1571,0.6862,0.8944,4.07,3.2 w:0.271,0.6924,0.3142,0.1122,0,1,0.0075,2.4,14 w:0.1027,1.0066,0.2244,0.3366,1,0,0.0063,2,8 a:0.6638,0.4624,0.0393 a:0.7648,0.4624,0.0393',
jagd:'d:.25,.22,.3,.28,.5,.42,3.9,1.7 d:.66,.24,.4,.36,.66,.55,1.1,1.3 d:.25,.72,.3,.28,.45,1,1.1,2.6 w:.42,.62,.16,.2,0,1,.018,3,11 w:.86,.45,.16,.14,0,1,.0162,2.6,12 w:.8,.9,.26,.36,1,0,.0126,2,7 a:.61,.33,.035 a:.7,.33,.035 a:.22,.67,.035,.4',
loreley:'d:.68,.22,.28,.3,.62,.5,1.62,1 d:.34,.5,.28,.18,.2,.68,2.72,1.8 w:.42,.8,.26,.45,1,0,.0128,1.9,7 w:.42,.28,.2,.26,1,0,.0086,1.9,8 d:.14,.95,.18,.18,.15,1.05,4.78,1.6 w:.15,1.1,.24,.12,0,1,.0082,2.6,14 a:.785,.17,.03',
rheingold:'d:.62,.45,.45,.55,.42,1,1.1,1.3 p:.66,.32,.28,.28,.0319,1.6 w:.25,1.05,.4,.2,0,1,.0117,2.4,9 w:.75,1,.4,.24,0,1,.0128,2.4,9 d:.4,.48,.16,.3,.45,.75,1.93,2.6 d:.82,.5,.16,.26,.65,.65,2.66,2.6,2 a:.57,.25,.05 a:.74,.23,.05,.3 a:.9,.28,.04,.7',
esche:'d:.32,.16,.28,.24,.54,.3,3.81,2.6 d:.9,.16,.26,.24,.68,.3,-.99,2.6 d:.67,.14,.14,.14,.62,.28,.99,1.4 w:.2,.5,.26,.28,1,0,.0102,1.8,9 w:.86,.5,.22,.26,1,0,.0102,1.8,9 d:.7,.68,.2,.14,.52,.74,.99,2.2 w:.48,.85,.26,.18,0,1,.0087,2,10 a:.7,.13,.03 a:.71,.665,.03',
// Vermacht
uraxt:'d:.6,.45,.85,.75,.3,1.05,1.62,1.5 d:.68,.42,.28,.2,.4,.4,1.62,3 p:.68,.42,.28,.2,.0279,3 d:.68,.5,.16,.1,.55,.42,1.57,3,1 w:.8,.6,.2,.24,0,1,.0043,1.6,16 a:.64,.33,.045',
ehering:'p:.6,.14,.2,.18,.1458,3.4 d:.35,.65,.28,.22,.1,.75,2.64,1.7 d:.72,.62,.26,.24,.95,.65,3.65,1.7 w:.12,.9,.18,.4,1,0,.0146,3,9 w:.88,.9,.18,.4,1,0,.0146,3,9 d:.55,.5,.7,.65,.55,1.1,1.46,1 a:.59,.14,.1',
urholz:'w:.2,.98,.26,.3,1,0,.0095,5,11 w:.84,1,.26,.32,1,0,.0095,5,11 w:.7,.45,.26,.2,1,0,.0041,2,12 d:.36,.8,.1,.16,.4,.66,1.33,2.4 d:.54,.78,.12,.12,.54,.66,2.18,2.6,1 d:.7,.8,.1,.16,.68,.66,1.33,2.4,2 p:.7,.36,.24,.16,.0209,1.5 a:.655,.23,.04 a:.775,.24,.04',
ahnen:'d:.7,.28,.36,.34,.62,.6,1.1,1.9 d:.42,.55,.26,.24,.35,.75,1.1,1.9,1.5 d:.62,.85,.36,.26,.45,1.05,1.1,1.9,3 p:.755,.36,.1,.1,.0898,3.8 p:.52,.6,.08,.1,.1094,3.8 p:.68,.88,.1,.1,.162,3.8 w:.66,1.08,.3,.2,1,0,.0146,2.4,10 a:.72,.29,.03 a:.51,.52,.03,.3 a:.68,.77,.03,.8',
testament:'d:.62,.4,.5,.5,.85,.7,2.66,3.4 w:.72,.18,.3,.24,0,1,.0139,3,9 d:.68,.88,.2,.28,.66,.65,1.8,1.8 w:.3,.8,.4,.26,0,1,.0075,2,8 w:.63,1.08,.18,.14,1,0,.0106,3,10 a:.64,.88,.035 a:.73,.88,.035',
// Geheim
einzig:'d:.14,.6,.2,.46,.36,.36,1.71,1.8 d:.9,.62,.18,.4,.7,.38,-1.71,1.8 d:.64,.2,.28,.26,.6,.42,1.62,1.2 w:.35,1.08,.24,.2,1,0,.0118,2,8 p:.55,.55,.2,.24,.0393,1.8 a:.665,.225,.045',
boese7:'d:.18,.55,.22,.32,.2,.95,1.81,2.2 d:.55,.42,.34,.38,.55,.75,1.62,1.3 d:.85,.25,.2,.28,.72,.18,3.61,1.8 d:.48,.85,.2,.14,.35,.72,2.22,2.8 w:.82,.78,.2,.2,0,1,.0086,2.2,10 w:.62,.95,.16,.24,1,0,.0095,2.6,9 a:.49,.46,.035 a:.61,.45,.04',
kahl:'d:.52,.4,.8,.8,.52,1.12,2,1.2 p:.5,.72,.36,.24,.045,1.5 w:.53,.52,.16,.1,1,0,.006,1.8,9 a:.55,1.05,.2',
urwald:'d:.55,.25,.6,.4,.45,.6,.99,1.1 w:.6,.18,.5,.2,1,0,.0131,1.8,8 w:.42,.85,.26,.36,1,0,.019,2,8 d:.42,.6,.22,.2,.45,.5,1.8,1.1,1 w:.18,.5,.12,.16,1,0,.0106,2.4,10 d:.78,.75,.2,.3,.65,1.05,2.11,1.6 a:.47,.505,.04 a:.36,.55,.03',
atem:'d:.2,.18,.26,.24,.3,.4,2,2 w:.2,.35,.28,.2,0,1,.0175,3.2,11 d:.65,.4,.34,.4,.65,.75,2.75,1.2 d:.45,.95,.3,.22,.3,1.05,3.24,1.7 p:.5,.5,.12,.1,.1134,2.4 a:.185,.14,.035 a:.255,.14,.035 a:.67,.76,.08,.6',
niemand:'d:.68,.18,.32,.24,.68,.45,1.31,1.4 w:.68,.2,.34,.22,0,1,.0026,1.7,3 d:.57,.55,.3,.26,.6,.8,1.47,1 d:.4,.82,.22,.24,.3,1.1,1.86,2 d:.7,.82,.22,.24,.85,1.1,1.86,2,2 w:.2,.85,.2,.36,1,0,.0069,2,8 a:.55,.49,.07 a:.685,.16,.05,.3',
eisen:'p:.6,.5,.55,.55,.0788,4.4 p:.62,.6,.26,.24,.059,4.4 d:.78,.2,.26,.24,.6,.35,2.63,2.2 w:.3,.4,.2,.24,0,1,.0092,2.2,12 w:.85,.6,.2,.16,0,1,.0092,2.2,12 d:.8,.85,.24,.26,.55,1,1.97,1.1 a:.62,.62,.09',
hall:'d:.5,.75,.85,.75,.38,.12,2,2.2 d:.48,1.02,.2,.24,.52,.8,3.12,2.2,1.2 p:.6,.62,.14,.16,.13,4.4 w:.8,.4,.26,.45,1,0,.0053,6,16 a:.495,.45,.04 a:.655,.445,.04'
});
