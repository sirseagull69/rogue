// Spielstand fest auf dem Gerät. In der App liegt er als Datei im App-Ordner, der Browser-Speicher ist nur noch der Zwischenstand.
// Im Browser (iPad, Artifact) gibt es KB_GERAET nicht, dann passiert hier nichts.
if(window.KB_GERAET){
 const G=window.KB_GERAET,P=Storage.prototype,{setItem,removeItem}=P,unser=k=>String(k).startsWith('kerbholz-');
 const fest=JSON.parse(G.alle());
 for(const k in fest)setItem.call(localStorage,k,fest[k]);
 for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(unser(k)&&!(k in fest))G.schreib(k,localStorage.getItem(k))}
 // Zuerst die Datei: sie muss auch dann stimmen, wenn der Browser-Speicher voll ist
 P.setItem=function(k,v){if(this===localStorage&&unser(k))G.schreib(String(k),String(v));return setItem.call(this,k,v)};
 P.removeItem=function(k){if(this===localStorage&&unser(k))G.loesch(String(k));return removeItem.call(this,k)};
}
