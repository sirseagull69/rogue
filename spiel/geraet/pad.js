// Die App reicht Controller-Tasten hier herein. Für menue/steuer.js sieht das aus wie ein normaler Browser-Controller.
if(window.KB_GERAET){
 const pad={id:'Gerät',index:0,connected:true,mapping:'standard',axes:[0,0,0,0],buttons:Array.from({length:17},()=>({pressed:false,touched:false,value:0}))},seit={};
 let da=0;
 const an=()=>{if(da)return;da=1;const e=new Event('gamepadconnected');e.gamepad=pad;dispatchEvent(e)};
 const setze=(i,p)=>Object.assign(pad.buttons[i],{pressed:p,touched:p,value:+p});
 Object.defineProperty(navigator,'getGamepads',{configurable:true,value:()=>da?[pad]:[]});
 window.KB_PAD={
  taste(i,runter){
   if(!pad.buttons[i])return;
   clearTimeout(seit['t'+i]);
   if(runter){seit[i]=performance.now();setze(i,true);an();dispatchEvent(new Event('touchend'))} // touchend weckt den Ton
   // Ganz kurze Drücke so lange halten, dass steuer.js sie beim nächsten Bild sieht
   else seit['t'+i]=setTimeout(()=>setze(i,false),Math.max(0,50-(performance.now()-seit[i])))},
  stick(x,y){pad.axes[0]=x;pad.axes[1]=y;an()}
 };
 // Zurück-Taste. Antwort 1: Wir sind auf dem Titel, die App darf in den Hintergrund.
 window.KB_ZURUECK=()=>{
  const offen=['#gross','#modal'].some(q=>!document.querySelector(q).hidden);
  if(!offen&&document.querySelector('.mnt,.title'))return 1;
  KB_PAD.taste(1,1);KB_PAD.taste(1,0);return 0};
}
