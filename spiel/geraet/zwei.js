// ===== Zwei Bildschirme (AYN Thor) =====
// Oben das Bild, unten alles zum Antippen. Das ganze Spiel läuft weiter in der oberen Seite. Der untere Bildschirm ist ein
// zweites Fenster, das die Bedienteile laufend nachbildet und jede Berührung an das Original zurückgibt.
// Die Originale der Bedienteile liegen oben unsichtbar unter dem Bildrand (zwei.css). Spielcode muss davon nichts wissen.
// Zum Ausprobieren im Browser: index.html?zwei öffnet das zweite Fenster.
window.KB_ZWEI=(()=>{
 // Diese Teile gehören nur nach oben und werden unten nicht nachgebildet
 const OBEN='.stage,.mn-oben,.mnt-bild,#app>*>.bg,.pk-tisch,.pk-kopf,.pk-buehne,.pk-blitz,script';
 const WURZEL=['#app','#modal','#gross'];
 let U=null,D=null,mo=null,k2=new WeakMap,o2=new WeakMap;
 const E=Element.prototype,animate=E.animate,rect=E.getBoundingClientRect,insSicht=E.scrollIntoView;
 const nachbild=e=>{if(!U)return null;leeren();const c=k2.get(e);return c&&c.isConnected?c:null};

 function bilde(n){
  if(n.nodeType==1&&n.matches(OBEN)||n.nodeType==8)return null;
  const c=D.importNode(n,false);k2.set(n,c);o2.set(c,n);
  for(const x of n.childNodes){const y=bilde(x);if(y)c.append(y)}
  return c}
 // Kinder abgleichen und vorhandene Nachbilder behalten, damit laufende Animationen nicht neu anfangen
 function kinder(n){
  const c=k2.get(n);if(!c)return;let stelle=c.firstChild;
  for(const x of n.childNodes){let y=k2.get(x);if(!y||!y.isConnected||y.parentNode!=c)y=bilde(x);if(!y)continue;
   if(y==stelle)stelle=stelle.nextSibling;else c.insertBefore(y,stelle)}
  while(stelle){const w=stelle.nextSibling;stelle.remove();stelle=w}}
 function verarbeite(l){
  const eltern=new Set;
  for(const m of l){
   if(m.type=='childList')eltern.add(m.target);
   else if(m.type=='characterData'){const c=k2.get(m.target);if(c)c.data=m.target.data}
   else if(m.target==document.body||m.target==document.documentElement)rahmen();
   else{const c=k2.get(m.target),a=m.attributeName;if(c){const v=m.target.getAttribute(a);v==null?c.removeAttribute(a):c.setAttribute(a,v)}}}
  for(const n of eltern)if(n.isConnected)kinder(n);
  bildOben()}
 const leeren=()=>{const l=mo.takeRecords();if(l.length)verarbeite(l)};
 // Farben des Orts und Zustände, die an html und body hängen
 function rahmen(){if(D.body.className!=document.body.className)D.body.className=document.body.className;
  const s=document.documentElement.style;for(const v of s)if(v[0]=='-'&&v!='--uw'&&v!='--uh')D.documentElement.style.setProperty(v,s.getPropertyValue(v))}
 const masse=()=>{const s=document.documentElement.style;s.setProperty('--uw',U.innerWidth+'px');s.setProperty('--uh',U.innerHeight+'px')};

 // Für das Spiel liegt der untere Bildschirm mittig direkt unter dem oberen
 const dx=()=>(innerWidth-U.innerWidth)/2,dy=()=>innerHeight;
 E.getBoundingClientRect=function(){const c=nachbild(this);if(!c)return rect.call(this);const r=c.getBoundingClientRect();return new DOMRect(r.x+dx(),r.y+dy(),r.width,r.height)};
 E.animate=function(k,o){nachbild(this)?.animate(k,o);return animate.call(this,k,o)};
 E.scrollIntoView=function(o){const c=nachbild(this);return c?c.scrollIntoView(o):insSicht.call(this,o)};

 // Beim Pack-Öffnen ist die freie Fläche unten ein Tastfeld für das Bild oben: wischen reißt auf, tippen deckt auf.
 // Beim Aussuchen einer Karte nicht, denn blind tippen würde irgendeine nehmen.
 const tastfeld=e=>{const p=D.querySelector('.pk');return p&&D.querySelector('#gross').hidden&&D.querySelector('#modal').hidden&&!e.target.closest?.('button')&&!p.classList.contains('waehl')&&!p.querySelector('[data-pk=weiter]')};
 function beruehrung(){
  const ziel=e=>{let n=e.target;while(n&&!o2.has(n))n=n.parentNode;return n&&o2.get(n)};
  const wohin=e=>{if(!tastfeld(e))return[ziel(e),e.clientX+dx(),e.clientY+dy()];const x=e.clientX/U.innerWidth*innerWidth,y=e.clientY/U.innerHeight*innerHeight;return[document.elementFromPoint(x,y),x,y]};
  const lage=(e,x,y)=>({bubbles:true,cancelable:true,composed:true,view:window,clientX:x,clientY:y,button:e.button,buttons:e.buttons,detail:e.detail});
  for(const t of['pointerdown','pointermove','pointerup','pointercancel'])U.addEventListener(t,e=>{const[z,x,y]=wohin(e);z?.dispatchEvent(new PointerEvent(t,{...lage(e,x,y),pointerId:e.pointerId,pointerType:e.pointerType,isPrimary:e.isPrimary}))},{passive:true});
  for(const t of['click','contextmenu'])U.addEventListener(t,e=>{const[z,x,y]=wohin(e);if(z&&!z.dispatchEvent(new MouseEvent(t,lage(e,x,y))))e.preventDefault()});
  U.addEventListener('keydown',e=>{if(!document.body.dispatchEvent(new KeyboardEvent('keydown',{key:e.key,code:e.code,bubbles:true,cancelable:true})))e.preventDefault()})}

 function verbinde(){
  D=U.document;k2=new WeakMap;o2=new WeakMap;
  D.head.querySelectorAll('link').forEach(l=>l.remove());D.body.replaceChildren();
  document.querySelectorAll('link[rel=stylesheet]').forEach(l=>{const n=D.importNode(l);n.onload=()=>U&&KB_ALTSCHRIFT(D);D.head.append(n)});
  mo=new MutationObserver(verarbeite);
  document.documentElement.classList.add('zwei','oben');masse();rahmen();
  for(const q of WURZEL){const n=document.querySelector(q);D.body.append(bilde(n));mo.observe(n,{childList:true,subtree:true,attributes:true,characterData:true})}
  for(const n of[document.documentElement,document.body])mo.observe(n,{attributes:true,attributeFilter:['style','class']});
  U.addEventListener('resize',masse);U.addEventListener('pagehide',zu);beruehrung();bildOben();dispatchEvent(new Event('resize'))}

 // Bildschirme ohne eigenes Bild (Wegwahl) bekommen oben eins
 function bildOben(){let b=document.querySelector('#zwei-bild');const n=!!document.querySelector('.mn-weg');
  if(n==!!b)return;if(b)return b.remove();b=document.createElement('div');b.id='zwei-bild';
  b.innerHTML=`${ortHtml('kreuzweg',{still:1})}<img src="${foeUri('kraehe')}" alt=""><h2>Wohin gehst du?</h2>`;document.body.append(b)}

 function auf(){
  if(U)return;const w=window.open('geraet/unten.html','kb-unten','popup,width=620,height=540');if(!w)return;
  let n=0;const warte=setInterval(()=>{let ok=0;try{ok=w.document.readyState=='complete'&&w.document.documentElement.classList.contains('unten')&&w.innerWidth>0}catch{}
   if(ok){clearInterval(warte);U=w;verbinde()}else if(++n>200)clearInterval(warte)},50)}
 function zu(){if(!U)return;mo.disconnect();const w=U;U=D=null;document.documentElement.classList.remove('zwei','oben');document.querySelector('#zwei-bild')?.remove();try{w.close()}catch{}dispatchEvent(new Event('resize'))}
 if(new URLSearchParams(location.search).has('zwei'))addEventListener('load',auf);
 return{auf,zu,get an(){return!!U}}})();
