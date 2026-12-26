// ===== Controller und Tastatur =====
// Steuerkreuz, Stick oder Pfeiltasten wandern zum nächsten Knopf, A (Enter) drückt ihn, B (Escape) geht zurück.
// Im Kampf dazu: X spielt aus, Y tauscht, L sortiert, R zeigt die Karte groß, Start öffnet das Menü.
{const F=()=>document.querySelector('.fokus'),sicht=e=>{const b=e.getBoundingClientRect();return b.width>4&&b.height>4&&getComputedStyle(e).visibility!='hidden'};
 const buehne=()=>['#gross','#modal'].map(q=>document.querySelector(q)).find(e=>e&&!e.hidden)||document.querySelector('.pk')||document.querySelector('#app');
 const alle=()=>[...buehne().querySelectorAll('button:not(:disabled),[role=button]')].filter(sicht);
 const HAUPT='.opt,.weg,.tafel.rot:not(:disabled),.hand .card,[data-a=gtu],button.red:not(:disabled)';
 const setze=(e,still)=>{F()?.classList.remove('fokus');if(!e)return;document.body.classList.add('steuer');e.classList.add('fokus');e.scrollIntoView?.({block:'nearest',inline:'nearest'});
  if(!still&&e.matches('.opt:not(.an):not(.packopt)'))e.click()};
 const start=()=>{const l=alle();return l.find(e=>e.matches(HAUPT))||l[0]};
 const da=()=>{const f=F();return f&&f.isConnected&&buehne().contains(f)&&!f.disabled&&sicht(f)?f:null};
 function gehe(dx,dy){const f=da();if(!f)return setze(start());const a=f.getBoundingClientRect(),ax=a.left+a.width/2,ay=a.top+a.height/2;let best=null,w=1e9;
  for(const e of alle()){if(e==f)continue;const b=e.getBoundingClientRect(),x=b.left+b.width/2-ax,y=b.top+b.height/2-ay,vor=x*dx+y*dy;if(vor<6)continue;
   // Abstand quer zählt nur, soweit sich die beiden nicht überlappen
   const quer=dx?Math.max(0,b.top-a.bottom,a.top-b.bottom)*3+Math.abs(y)*.4:Math.max(0,b.left-a.right,a.left-b.right)*3+Math.abs(x)*.4,neben=dx?b.top<a.bottom&&b.bottom>a.top:b.left<a.right&&b.right>a.left,z=vor+quer+(neben?0:500);if(z<w){w=z;best=e}}
  if(best)setze(best)}
 const tu=(a,i)=>window.KB_TU?.(a,i),offen=id=>!document.querySelector(id).hidden;
 function zurueck(){if(offen('#gross'))return tu('gzu');if(offen('#modal'))return tu('close');if(document.querySelector('.hand .on'))return tu('ab');for(const a of['opfz','hrtz','home'])if(tu(a))return}
 const druck=()=>{const f=da();if(!f)return setze(start());f.click();setTimeout(()=>{if(!da())setze(start(),1)},420)};
 const kampf=()=>document.querySelector('.fight')&&!offen('#modal')&&!offen('#gross');
 const TASTE={0:druck,1:zurueck,2:()=>kampf()&&tu('play'),3:()=>kampf()&&tu('swap'),4:()=>offen('#gross')?tu('gprev'):kampf()&&tu('ordnen'),5:()=>offen('#gross')?tu('gnext'):kampf()&&tu('lupe'),8:()=>tu('deck'),9:()=>offen('#modal')?tu('close'):tu('menu'),12:()=>gehe(0,-1),13:()=>gehe(0,1),14:()=>gehe(-1,0),15:()=>gehe(1,0)};
 // Controller abfragen, nur solange einer angeschlossen ist
 let an=0,alt={},wieder={};
 const lies=t=>{const p=[...(navigator.getGamepads?.()||[])].find(Boolean);if(!p){an=0;document.body.classList.remove('pad');return}
  const g={};p.buttons.forEach((b,i)=>g[i]=b.pressed);const[x=0,y=0]=p.axes;if(y<-.55)g[12]=1;if(y>.55)g[13]=1;if(x<-.55)g[14]=1;if(x>.55)g[15]=1;
  for(const i in TASTE){if(g[i]&&(!alt[i]||i>11&&t>wieder[i])){wieder[i]=t+(alt[i]?130:360);document.body.classList.add('pad','steuer');TASTE[i]()}alt[i]=g[i]}requestAnimationFrame(lies)};
 const los=()=>{if(!an){an=1;requestAnimationFrame(lies)}};addEventListener('gamepadconnected',los);if([...(navigator.getGamepads?.()||[])].some(Boolean))los();
 addEventListener('keydown',e=>{const r={ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0]}[e.key];if(r){if(offen('#gross')&&r[0])return;e.preventDefault();return gehe(...r)}
  if((e.key=='Enter'||e.key==' ')&&da()){e.preventDefault();e.stopImmediatePropagation();druck()}else if(e.key=='Escape'&&!offen('#gross')&&!offen('#modal')&&!document.querySelector('.hand .on')&&document.querySelector('.top')){e.stopImmediatePropagation();tu('menu')}else if(e.key=='Escape'&&kampf()){e.stopImmediatePropagation();zurueck()}},true);
 // Sobald wieder getippt wird, verschwindet der Rahmen
 addEventListener('pointerdown',()=>{document.body.classList.remove('steuer','pad');F()?.classList.remove('fokus')},true)}
// Bilder der Menüs leise vorladen
addEventListener('load',()=>{window.menueHalt=['tafel-r','tafel-t','tafel-y','kachel','seil','balken','stock','kerbe','buch','frage','horn','laute','fahne','karten','tor','auge','axt','trophaee'].map(n=>{const i=new Image;i.src=`menue/bilder/m-${n}.webp`;return i})});
