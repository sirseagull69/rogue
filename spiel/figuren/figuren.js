// Kerbholz: Bilder der 32 Skatkarten (figuren/bilder/skat-<Farbe><Wert>.webp, Grund durchsichtig) und Kartenrückseite.
// Braucht K,B,R,p,ln,ci,g,rays,cache aus holz.js. figUri(s,v): Bild-Adresse fürs <img>, s 0..3, v 7..14. figRueck(): SVG-Inhalt der Rückseite.
const {figUri,figBild,figRueck}=(()=>{
const figUri=(s,v)=>`figuren/bilder/skat-${s}${(''+v).padStart(2,'0')}.webp`,figBild=(s,v)=>`<image href="${figUri(s,v)}" width="100" height="140"/>`;
// alle 32 Bilder in Ruhe vorladen, damit die erste Hand sofort steht
addEventListener('load',()=>setTimeout(()=>{for(let s=0;s<4;s++)for(let v=7;v<15;v++)new Image().src=figUri(s,v)},600));
// 7 bis 10 und Ass holt cardUri aus cache
for(let s=0;s<4;s++)for(const v of[7,8,9,10,14])cache['c'+s+(''+v).padStart(2,'0')]=figUri(s,v);
// ===== Kartenrückseite: Baumscheibe mit Auge, genau mittig und auf dem Kopf gleich =====
const figRueck=()=>{const D='#7c1420',halb=s=>s+g('rotate(180 50 70)',s),ring=(r,c,w)=>`<circle cx="50" cy="70" r="${r}" fill="none" stroke="${c}" stroke-width="${w}"/>`;
 const tanne=(x,y,h,c)=>p([0,1,2].map(i=>{const t=y-h+i*h*.24,w=h*(.16+i*.08);return`M${x} ${t}L${x+w} ${t+h*.36}L${x-w} ${t+h*.36}Z`}).join('')+`M${x-h*.05} ${y-h*.2}L${x+h*.05} ${y-h*.2}L${x+h*.05} ${y}L${x-h*.05} ${y}Z`,c);
 let kerb='';for(let i=0;i<9;i++){const y=26+i*11;kerb+=`M6 ${y-3.6}L${i%4?14:19} ${y}L6 ${y+3.6}Z`}
 return `<rect x="-5" y="-5" width="110" height="150" fill="${K}"/><clipPath id="figr"><path d="M6 6L94 6L94 134L6 134Z"/></clipPath><g clip-path="url(#figr)">`
  +rays(50,70,34,96,40,D,.7)+halb(p('M0 0L100 0L100 22C80 30 66 26 50 28C34 26 20 30 0 22Z',K)+g('rotate(180 50 17)',tanne(50,30,25,R)+tanne(31,30,19,D)+tanne(69,30,19,D)+tanne(17,30,14,R)+tanne(83,30,14,R)))+`</g>`
  +ci(50,70,35,K)+rays(50,70,31,35.5,36,R,1)+ci(50,70,31.5,R)+ci(50,70,28.5,K)+ring(25.6,R,2.6)+ring(21.4,D,2.4)+ring(17.4,R,2.4)
  +halb(p('M50 41L52.2 52L50 58L47.8 52Z',K)+p('M30 52L38 58L40 62L35 59Z',K))
  +p('M27 70C36 57 64 57 73 70C64 83 36 83 27 70Z',K)+p('M31 70C39 60 61 60 69 70C61 80 39 80 31 70Z',B)+ci(50,70,8,R)+p('M50 62.5L53 70L50 77.5L47 70Z',K)
  +halb(p(kerb,B))+ln('M6 6L94 6L94 134L6 134Z',R,2.6)};
return{figUri,figBild,figRueck}})();
