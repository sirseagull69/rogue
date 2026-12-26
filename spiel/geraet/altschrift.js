// Vor Chrome 123 malt Android den dicken Schriftrand über die Buchstaben statt dahinter, Überschriften wären fast schwarz.
// Dort bekommt die Schrift den Rand als Schatten. Auf neueren Geräten und in anderen Browsern passiert nichts.
window.KB_ALTSCHRIFT=(d=document)=>{
 const chrome=+(/Chrome\/(\d+)/.exec(navigator.userAgent)||[])[1];
 if(!(chrome<123)&&!new URLSearchParams(location.search).has('altschrift'))return;
 const geh=l=>{for(const r of l){
  const s=r.style,w=s?.webkitTextStrokeWidth||s?.webkitTextStroke?.replace(/ (var\(.*?\)|#\w+)$/,'');
  if(w&&w!='0px'){const f=/(var\(--\w+\)|#\w+)$/.exec(s.webkitTextStroke)?.[1]||s.webkitTextStrokeColor||'#150c10',teile=[];
   for(let i=0;i<16;i++){const a=i*Math.PI/8;teile.push(`calc(${w}*${(Math.cos(a)/2).toFixed(3)}) calc(${w}*${(Math.sin(a)/2).toFixed(3)}) 0 ${f}`)}
   s.webkitTextStroke='0px';s.textShadow=teile.join(',')}
  if(r.cssRules?.length)geh(r.cssRules)}};
 for(const b of d.styleSheets)try{geh(b.cssRules)}catch(e){console.warn('Altschrift',e)}};
KB_ALTSCHRIFT();
