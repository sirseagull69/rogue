// ===== Viel mehr Spezialkarten in fünf Stufen =====
// Lädt direkt nach regeln.js (und nach karten/da.js). Neue Karte: eine Zeile in NEU, bei Bedarf Wirkung in WIRK, Bild sp-<id>.webp.
// Stufen: Rahmen zeigt die Stufe, Fläche zeigt die Art (Punkte, Multi, Schutz, Trick)
const STUFE=[null,{n:'Gewöhnlich',f:'#d9cdb8'},{n:'Selten',f:'#8fc4ee'},{n:'Episch',f:'#a765e6'},{n:'Legendär',f:'#f0bd4d'},{n:'Vermacht',f:'#ff3d2e'},{n:'Geheim',f:'#b8ffd9'},{n:'Mythisch',f:'#6ff0ff'}];
// Reihenfolge der Seltenheit: Mythisch (7) liegt zwischen Legendär und Vermacht. rang() macht Stufen vergleichbar
const REIHE=[1,2,3,4,7,5,6],rang=s=>s==7?4.5:s;
// Chance je Karte in Prozent. lauf = Beutepack im Lauf (dort sind dazu 30 % Skatkarten mit Folie)
const CHANCE={holz:[0,60,27,9.4,2.4,.4,0,.8],eisen:[0,45,32,15.5,4.5,1,0,2],blut:[0,45,32,15.5,4.5,1,0,2],lauf:[0,50,30,13,4.5,1,1.5,2]},
 // Die sichere letzte Karte im Blutpack
 SICHER=[0,0,0,0,.68,.12,0,.2];
const ALTE={rabe:1,kohle:1,eule:1,wolf:1,sarg:1,blutmond:1,hexe:2,doppel:2,koenig:2,uhr:2,henker:2,galgen:2,scheiter:2,graeber:3,drache:3,tod:3,blitz:3,gold:3,sonne:3,narr:4,phoenix:4,weber:4,eibe:4,fresser:4,joker:4};
for(const k in ALTE){SPEC[k].st=ALTE[k];if(ALTE[k]<4)delete SPEC[k].l}
// Kennung: [Stufe, Name, Farbe, Wert, Art, [groß, Einheit, Bedingung], Erklärung, Erbe]
const NEU={
 // --- Gewöhnlich: eine einfache Idee
 spaten:[1,'Spaten',0,8,'p',['+8','Punkte','je Pik im Zug'],'+8 Punkte für jedes Pik im Zug, sie selbst zählt mit'],
 klee:[1,'Kleeblatt',1,7,'s',['+2','Schutz','je Kreuz im Zug'],'+2 Schutz für jedes Kreuz im Zug, sie selbst zählt mit'],
 beutel:[1,'Beutelschneider',2,8,'t',['+1','Münze','je Karo im Zug'],'+1 Münze für jedes Karo im Zug, sie selbst zählt mit'],
 kraut:[1,'Kräuterweib',3,12,'s',['+2','Leben','je Herz im Zug'],'Heilt 2 Leben für jedes Herz im Zug, sie selbst zählt mit'],
 kerbmesser:[1,'Kerbmesser',0,9,'p',['+6','Punkte','je Kerbe im Zug'],'+6 Punkte für jede Kerbe auf allen Karten im Zug'],
 gruen:[1,'Grünes Holz',1,10,'m',['+6','Multi','ohne Kerbe'],'+6 Multi, solange diese Karte noch keine Kerbe hat'],
 borke:[1,'Borke',1,8,'s',['+4','Schutz','je Kerbe'],'+4 Schutz für jede Kerbe auf dieser Karte'],
 splitter:[1,'Splitter',0,7,'t',['−10 %','','wenn sie bricht'],'Zerbricht sie im Kampf, verliert der Gegner ein Zehntel seines Lebens'],
 spardose:[1,'Sparschwein',2,7,'t',['+15','Münzen','wenn es bricht'],'Zerbricht es im Kampf, fallen 15 Münzen heraus'],
 verband:[1,'Wundverband',3,7,'s',['+15','Leben','wenn er reißt'],'Zerbricht er im Kampf, heilt er dich um 15 Leben'],
 laterne:[1,'Laterne',2,9,'m',['+3','Multi','auf der Hand'],'Nicht ausspielen: Solange sie auf der Hand liegt, gibt sie jedem Zug +3 Multi'],
 hund:[1,'Kettenhund',1,11,'s',['+4','Schutz','auf der Hand'],'Nicht ausspielen: Solange er auf der Hand liegt, gibt er jedem Zug 4 Schutz'],
 zwilling:[1,'Zwillinge',3,8,'m',['+4','Multi','je gleicher Wert'],'+4 Multi für jede andere Karte im Zug mit demselben Wert'],
 leiter:[1,'Galgenleiter',0,10,'p',['+40','Punkte','bei Straße'],'+40 Punkte, wenn du eine Straße spielst'],
 herold:[1,'Herold',2,11,'m',['+4','Multi','als Erste'],'+4 Multi, wenn du diese Karte als erste auswählst'],
 schluss:[1,'Nachtwächter',1,9,'p',['+30','Punkte','als Letzte'],'+30 Punkte, wenn du diese Karte als letzte auswählst'],
 einsiedler:[1,'Einsiedler',1,13,'m',['+3','Multi','je leerer Platz'],'+3 Multi für jede Karte, die zu fünf fehlt'],
 tafel:[1,'Stammtisch',3,10,'p',['+25','Punkte','zu fünft'],'+25 Punkte, wenn du fünf Karten spielst'],
 hausierer:[1,'Hausierer',2,10,'m',['+1','Multi','je Tausch übrig'],'+1 Multi für jeden Tausch, den du in diesem Kampf noch hast'],
 bettler:[1,'Bettler',2,7,'m',['+6','Multi','unter 15 Münzen'],'+6 Multi, wenn du weniger als 15 Münzen hast'],
 geizhals:[1,'Geizhals',2,13,'p',['+1','Punkt','je Münze'],'+1 Punkt für jede Münze, die du hast, höchstens 60'],
 dieb:[1,'Strauchdieb',2,11,'t',['+4','Münzen',''],'Bringt jedes Mal 4 Münzen zusätzlich'],
 schild:[1,'Holzschild',1,8,'s',['+7','Schutz',''],'+7 Schutz'],
 egel:[1,'Blutegel',3,9,'m',['+5','Multi','−2 Leben'],'+5 Multi, kostet dich 2 Leben'],
 schnecke:[1,'Schnecke',1,7,'p',['+10','Punkte','je Zug bisher'],'+10 Punkte für jeden Zug, den dieser Kampf schon dauert'],
 hase:[1,'Hase',3,8,'m',['+6','Multi','im ersten Zug'],'+6 Multi, wenn du sie im ersten Zug des Kampfs spielst'],
 kehlchen:[1,'Rotkehlchen',3,9,'m',['+1','Multi','je rote Karte'],'+1 Multi für jedes Herz und Karo im Zug, sie selbst zählt mit'],
 dohle:[1,'Dohle',0,9,'p',['+7','Punkte','je schwarze Karte'],'+7 Punkte für jedes Pik und Kreuz im Zug, sie selbst zählt mit'],
 schnitzer:[1,'Schnitzeisen',0,8,'t',['+1','Kerbe','Karte davor'],'Die Karte, die du davor gewählt hast, bekommt eine Kerbe mehr'],
 sieben:[1,'Siebenschläfer',3,7,'m',['+2','Multi','je 7 im Zug'],'+2 Multi für jede Sieben im Zug, er selbst zählt mit'],
 wirt:[1,'Wirt',3,11,'p',['+6','Punkte','je Karte auf der Hand'],'+6 Punkte für jede Karte, die auf der Hand liegen bleibt'],
 // --- Selten: eine Bedingung, um die man baut
 hobel:[2,'Hobel',1,10,'t',['−1','Kerbe','Karte davor'],'Die Karte, die du davor gewählt hast, bekommt keine Kerbe und verliert sogar eine'],
 igel:[2,'Igel',1,7,'t',['20×','zurück','beim Treffer'],'Greift der Gegner nach diesem Zug an, bekommt er seinen Schaden zwanzigfach selbst ab'],
 zoll:[2,'Fährmann',2,9,'m',['×2','Multi','−5 Münzen'],'Multi ×2, kostet dich 5 Münzen. Ohne Münzen rudert er nicht'],
 geier:[2,'Aasgeier',0,11,'m',['+2','Multi','wächst je Bruch'],'Bekommt für immer +2 Multi, wenn im selben Zug eine andere Karte zerbricht. Startet mit +2'],
 waage:[2,'Waage',2,12,'m',['×2','Multi','so viel Rot wie Schwarz'],'Multi ×2, wenn im Zug gleich viele rote und schwarze Karten sind'],
 winde:[2,'Vier Winde',0,10,'m',['×2','Multi','alle vier Farben'],'Multi ×2, wenn im Zug alle vier Farben vorkommen'],
 trommler:[2,'Trommler',2,8,'m',['×2','Multi','Kombi wie eben'],'Multi ×2, wenn du dieselbe Kombi spielst wie im Zug davor'],
 brand:[2,'Brandstifter',2,11,'m',['×2','Multi','bricht Karte davor'],'Multi ×2, dafür zerbricht die Karte, die du davor gewählt hast'],
 dachs:[2,'Dachsbau',1,9,'s',['Schutz','','hält länger'],'+4 Schutz. Der Schutz dieses Zugs gilt auch im nächsten Zug noch'],
 kuckuck:[2,'Kuckuck',3,10,'t',['Zurück','','Karte davor'],'Die Karte, die du davor gewählt hast, kommt sofort wieder auf die Hand'],
 rute:[2,'Wünschelrute',2,7,'t',['+2','Karten','nächster Zug'],'Im nächsten Zug hast du zwei Karten mehr auf der Hand'],
 keule:[2,'Nagelkeule',0,11,'t',['Bricht','','jeden Panzer'],'Panzer, halber Schaden und Abprallen gelten in diesem Zug nicht. Dazu +20 Punkte'],
 pilz:[2,'Giftpilz',3,8,'t',['Gift','','−5 % je Zug'],'Vergiftet den Gegner: Er verliert bis zum Kampfende jeden Zug 5 % seines Lebens. Mehrmals wirkt stärker'],
 amme:[2,'Amme',3,12,'s',['+3','Leben','auf der Hand'],'Nicht ausspielen: Solange sie auf der Hand liegt, heilt sie dich in jedem Zug um 3'],
 hof:[2,'Hofnarr',2,12,'m',['+2','Multi','je Bild im Zug'],'+2 Multi für jeden Buben, jede Dame und jeden König im Zug, er selbst zählt mit'],
 wetz:[2,'Wetzstein',0,9,'m',['×2','Multi','nächster Zug'],'Schärft alles: Dein nächster Zug in diesem Kampf bekommt Multi ×2'],
 muenzwurf:[2,'Münzwurf',2,10,'m',['×3','Multi','oder nichts'],'Kopf oder Zahl: Multi ×3 oder gar nichts'],
 bock:[2,'Sündenbock',1,11,'t',['Alle','Kerben','auf ihn'],'Nimmt alle Kerben dieses Zugs auf sich, die anderen Karten bekommen keine'],
 faenger:[2,'Rattenfänger',3,11,'m',['+3','Multi','je 7 und 8'],'Nicht ausspielen: Solange er auf der Hand liegt, gibt jede 7 und 8 in deinem Zug +3 Multi'],
 mahl:[2,'Henkersmahl',3,13,'s',['+12','Leben','wenn der Gegner fällt'],'Heilt dich um 12, wenn der Gegner in diesem Zug fällt'],
 // --- Episch: verändert, wie du spielst
 balg:[3,'Wechselbalg',3,99,'t',['Jeder','Wert',''],'Passt als jeder Wert in jede Kombi, ihre Farbe bleibt Herz'],
 schmied:[3,'Schmied',1,11,'t',['Kein','Bruch','Karte davor'],'Die Karte, die du davor gewählt hast, kann in diesem Zug nicht zerbrechen und behält ihre Kerben'],
 grab:[3,'Grabräuber',0,12,'t',['Holt','','letzten Bruch'],'Holt die zuletzt zerbrochene Karte heil in dein Deck zurück, auch vom Holzfäller. Er selbst zerbricht dabei'],
 mohn:[3,'Schlafmohn',3,9,'s',['½','Schaden','2 Züge lang'],'Die nächsten zwei Angriffe des Gegners sind nur halb so stark'],
 gilde:[3,'Vergolder',2,10,'t',['Folie','','Karte davor'],'Die Karte, die du davor gewählt hast, bekommt für immer eine Folie, wenn sie noch keine hat'],
 feuer:[3,'Lauffeuer',2,9,'m',['+10','Multi','je Bruch im Zug'],'+10 Multi für jede Karte, die in diesem Zug zerbricht'],
 axt:[3,'Doppelaxt',0,13,'m',['×2,5','Multi','alle 2 Kerben'],'Multi ×2,5, dafür bekommen alle Karten im Zug zwei Kerben statt einer'],
 erlkoenig:[3,'Erlkönig',1,13,'m',['×1,5','Multi','auf der Hand'],'Nicht ausspielen: Solange er auf der Hand liegt, bekommt jeder Zug Multi ×1,5'],
 spielmann:[3,'Spielmann',3,12,'m',['Kombi','','zählt doppelt'],'Die Kombi zählt zweimal: Ihre Punkte und ihr Multi kommen noch einmal dazu'],
 vielfrass:[3,'Vielfraß',1,8,'m',['+4','Multi','wächst, frisst Karte'],'Zerbricht die niedrigste Karte, die auf der Hand bleibt, und bekommt dafür für immer +4 Multi. Startet mit +4'],
 frist:[3,'Galgenfrist',0,8,'m',['×3','Multi','unter ½ Leben'],'Multi ×3, wenn du selbst weniger als die Hälfte deines Lebens hast'],
 pfand:[3,'Pfandleiher',2,11,'t',['×2','Münzen','zerbricht'],'Verdoppelt deine Münzen, höchstens 40 dazu, und zerbricht'],
 rune:[3,'Runenstein',1,10,'t',['Kombi','','wird stärker'],'Die Kombi dieses Zugs gibt für den ganzen Lauf +10 Punkte und +1 Multi mehr'],
 mitternacht:[3,'Mitternacht',0,12,'m',['×4','Multi','jeder 3. Zug'],'Multi ×4 im dritten, sechsten und neunten Zug eines Kampfs'],
 // --- Legendär: eine ganze Spielweise
 schnitter:[4,'Der Schnitter',0,13,'m',['×2','Multi','je reife Handkarte'],'Multi ×2 für jede Karte mit drei Kerben, die auf der Hand liegen bleibt'],
 puppen:[4,'Der Puppenspieler',3,13,'m',['+3','Multi','je Karte auf der Hand'],'+3 Multi für jede Karte, die auf der Hand liegen bleibt'],
 zeit:[4,'Der Zeitdieb',1,11,'t',['Nochmal','','du bist wieder dran'],'Der Gegner kommt nicht dran, du spielst gleich noch einmal'],
 ruebe:[4,'Rübezahl',2,13,'t',['Alle','','werden König'],'Alle Karten in diesem Zug zählen als König, ihre Farben bleiben'],
 lindwurm:[4,'Der Lindwurm',2,14,'m',['Wächst','','Multi je 3 Brüche'],'Multi ×1, und ×1 mehr für je drei Karten, die dir in diesem Lauf zerbrochen sind'],
 esel:[4,'Der Goldesel',2,12,'m',['+1','Multi','je 4 Münzen'],'+1 Multi für je 4 Münzen, die du hast'],
 hel:[4,'Die Totengöttin',3,14,'p',['Tote','','zählen mit'],'Jede Karte, die in diesem Gebiet zerbrochen ist, gibt ihren vollen Wert als Punkte dazu'],
 // --- Anspielungen
 schrat:[3,'Der Sumpfschrat',1,13,'m',['+4','Multi','je Schicht'],'+4 Multi, und noch einmal +4 Multi für jede Kerbe auf ihm. Kratz ruhig, darunter kommt nur mehr davon'],
 astloch:[3,'Opa Astloch',2,13,'t',['Neue','Hand','durchs Astloch'],'+30 Punkte. Danach wirft er deine restliche Hand durchs Astloch, und du ziehst lauter neue Karten'],
 vetter:[4,'Der Vetter vom anderen Tisch',0,12,'m',['+4','Multi','je Joker im Deck'],'+4 Multi, und noch einmal +4 Multi für jeden Joker in deinem Deck. Familie hält zusammen'],
 taschenvieh:[3,'Das Taschenvieh',1,7,'m',['+3','Multi','wächst je Einsatz'],'+3 Multi. Jedes Mal, wenn du es ausspielst, wird es für immer um +3 Multi stärker'],
 zerteilt:[4,'Der Zerteilte',0,11,'m',['×10','Multi','bei 5 Spezialkarten'],'Multi ×10, wenn dein ganzer Zug aus fünf Spezialkarten besteht. Sonst +2 Multi je Spezialkarte'],
 moorlilie:[3,'Die Moorlilie',0,13,'t',['+3','Tausche','+3 Karten, zerbricht'],'Drei Tausche, und im nächsten Zug drei Karten mehr auf der Hand. Danach ist sie weg. Sammler weinen'],
 vierdrauf:[2,'Vier drauf!',3,10,'t',['+4','Karten','nächster Zug'],'Im nächsten Zug hast du vier Karten mehr auf der Hand. Deine Freunde hast du dann nicht mehr'],
 // --- Vermacht: zerbricht sie im Kampf, erbst du einen Talisman für den Rest des Laufs
 uraxt:[5,'Urgroßvaters Axt',0,14,'m',['×3','Multi','vererbt'],'Multi ×3','erb_axt'],
 truhe:[5,'Großmutters Truhe',2,14,'t',['+10','Münzen','vererbt'],'Bringt jedes Mal 10 Münzen','erb_truhe'],
 ehering:[5,'Der Ehering',3,12,'s',['+10','Leben','vererbt'],'Heilt dich jedes Mal um 10 Leben','erb_ring'],
 urholz:[5,'Das erste Kerbholz',1,14,'m',['×1,2','Multi','je Kerbe im Zug'],'Multi ×1,2 für jede Kerbe auf allen Karten im Zug','erb_holz'],
 ahnen:[5,'Stimme der Ahnen',3,14,'t',['Echo','','aller Karten davor'],'Wiederholt alles, was die Karten davor in diesem Zug gebracht haben','erb_ahnen'],
 testament:[5,'Das Testament',2,13,'t',['Kombi','','2× stärker'],'Die Kombi dieses Zugs gibt für den ganzen Lauf +20 Punkte und +2 Multi mehr','erb_siegel']};
// --- Mythisch: schläft erst und kerbt doppelt so schnell. Statt zum ersten Mal zu zerbrechen, erwacht sie und wirkt viel stärker (c.wach=1, dann gilt SPEC[k].wach)
// Kennung: [Name, Farbe, Wert, Art, [schlafend], Erklärung, [wach], Erklärung wach]
const MYTH={
 kaiser:['Kaiser im Berg',0,13,'m',['+5','Multi',''],'+5 Multi',['×3','Multi',''],'Multi ×3'],
 nidhogg:['Nidhögg',1,10,'m',['+1','Multi','je Bruch im Lauf'],'+1 Multi für jede Karte, die dir in diesem Lauf zerbrochen ist',['+3','Multi','je Bruch im Lauf'],'+3 Multi für jede Karte, die dir in diesem Lauf zerbrochen ist'],
 golem:['Der Golem',2,11,'s',['+8','Schutz',''],'+8 Schutz',['Hält','','jeden Angriff'],'Kein Angriff kommt durch, solange du ihn in diesem Zug spielst'],
 nornen:['Die Nornen',3,12,'t',['×1,5','Multi','bei genau 3 Karten'],'Multi ×1,5, wenn du genau drei Karten spielst',['×4','Multi','bei genau 3 Karten'],'Multi ×4, wenn du genau drei Karten spielst'],
 jagd:['Die Wilde Jagd',0,14,'m',['+2','Multi','je Karte auf der Hand'],'+2 Multi für jede Karte, die auf der Hand liegen bleibt',['+5','Multi','je Karte auf der Hand'],'+5 Multi für jede Karte, die auf der Hand liegen bleibt'],
 loreley:['Loreley',3,13,'t',['½','Schaden','nächster Angriff'],'Der nächste Angriff des Gegners trifft nur halb so stark',['Bannt','','und heilt 10'],'Der Gegner setzt seinen nächsten Zug aus, und du bekommst 10 Leben'],
 rheingold:['Das Rheingold',2,14,'p',['+1','Punkt','je Münze'],'+1 Punkt für jede Münze, die du hast',['+4','Punkte','je Münze'],'+4 Punkte für jede Münze, die du hast'],
 esche:['Die Weltesche',1,14,'m',['+4','Multi','auf der Hand'],'Nicht ausspielen: Solange sie auf der Hand liegt, gibt sie jedem Zug +4 Multi',['×2','Multi','auf der Hand'],'Nicht ausspielen: Solange sie auf der Hand liegt, bekommt jeder Zug Multi ×2']};
const ERBE={
 erb_axt:{n:'Axtblatt',t:'Jeder Zug: Multi ×1,5'},
 erb_truhe:{n:'Truhenschlüssel',t:'In jedem Beutepack liegen 2 Karten mehr'},
 erb_ring:{n:'Trauring',t:'Fällst du im Kampf, stehst du einmal mit 30 Leben wieder auf'},
 erb_holz:{n:'Alter Span',t:'Jede Karte, die im Kampf zerbricht, nimmt dem Gegner ein Zehntel seines Lebens'},
 erb_ahnen:{n:'Flüstern',t:'Die erste Karte in jedem Zug zählt doppelt'},
 erb_siegel:{n:'Wachssiegel',t:'Alle Kombis geben +20 Punkte und +2 Multi mehr'}};
for(const k in ERBE)REL[k]={...ERBE[k],erbe:1};
for(const k in NEU){const[st,n,s,v,a,g,t,erbe]=NEU[k];
 SPEC[k]={n,s,v,a,g,t,st,u:1};if(st>3)SPEC[k].l=1;if(erbe)SPEC[k].erbe=erbe;
 // da.js nennt die Karten, deren Bild fertig ist, nur die kann man ziehen. Ohne diese Liste (Simulation) sind es alle
 if(typeof KARTEN_DA=='undefined'||KARTEN_DA.includes(k)){POOL.push(k);UNLOCK.push('c:'+k)}}
for(const k in MYTH){const[n,s,v,a,g,t,g2,t2]=MYTH[k],d={n,s,v,a,g,t,st:7,l:1,u:1};SPEC[k]={...d,wach:{...d,g:g2,t:t2}};if(typeof KARTEN_DA=='undefined'||KARTEN_DA.includes(k)){POOL.push(k);UNLOCK.push('c:'+k)}}
// ===== Geheime Karten: stehen in der Sammlung als ???, bis eine Tat im Lauf sie weckt. Nie in gekauften Packs =====
// Kennung: [Name, Farbe, Wert, Art, [groß, Einheit, Bedingung], Erklärung, Rätsel, Tat]
const GEHEIM={
 einzig:['Der Einzige',0,9,'t',['Allein','','ein Straight Flush'],'Spielst du ihn ganz allein, zählt er als Straight Flush','Manchmal reicht eine.','Du hast einen Gegner mit einer einzigen Karte gefällt'],
 boese7:['Die böse Sieben',2,7,'m',['×2','Multi','je 7 im Zug'],'Multi ×2 für jede Sieben im Zug, sie selbst zählt mit','Dreimal die Zahl, die keiner auf der Hand haben will.','Du hast drei Siebenen auf einmal gespielt'],
 kahl:['Der Kahlschlag',1,14,'t',['Fällt','','deine Hand'],'Alle Karten, die auf der Hand bleiben, zerbrechen. Jede nimmt dem Gegner 5 % seines Lebens','Vier auf einen Streich, und kein Mitleid.','In einem Zug sind dir vier Karten zerbrochen'],
 urwald:['Der Urwald',1,13,'m',['+1','Multi','je 3 Karten im Deck'],'+1 Multi für je drei Karten in deinem ganzen Deck','Fäll den Holzfäller, ohne ihm je etwas zu schenken.','Du hast den Holzfäller besiegt, ohne eine Karte zu opfern'],
 atem:['Der letzte Atemzug',0,14,'m',['1','Leben','Rest wird Multi'],'Du fällst auf 1 Leben. Je 3 verlorene Leben geben +1 Multi','Gewinn, wenn von dir kaum noch etwas übrig ist.','Du hast einen Kampf mit höchstens 5 Leben gewonnen'],
 niemand:['Niemand',0,99,'t',['Zwei','Joker','in einer'],'Zählt in jeder Kombi als zwei Joker auf einmal','Gib den her, der jeder sein kann.','Du hast einen Joker geopfert'],
 eisen:['Das Eisenherz',2,12,'t',['Härtet','','Karte davor'],'Die Karte, die du davor gewählt hast, wird unzerbrechlich. Das Eisenherz zerbricht dabei','Was nie zerbricht, soll dem Holzfäller den Rest geben.','Eine gehärtete Karte hat den Holzfäller gefällt'],
 teufel:['Der Handel',2,13,'m',['×1','Multi','je 10 Münzen'],'Verschlingt alle deine Münzen. Je 10 davon steigt der Multi um ×1','Er kommt, wenn hundert Münzen klimpern.','Du hattest 100 Münzen auf einmal'],
 hall:['Der Nachhall',3,12,'p',['Noch mal','','letzter Schaden'],'Der Schaden aus deinem letzten Zug in diesem Kampf schlägt noch einmal mit zu','Schlag zu, bis man es fünfstellig hört.','Du hast mit einem Zug 10.000 Schaden gemacht']};
for(const k in GEHEIM){const[n,s,v,a,g,t,hinweis,tat]=GEHEIM[k];SPEC[k]={n,s,v,a,g,t,st:6,l:1,u:1,geheim:1,hinweis,tat};if(typeof KARTEN_DA=='undefined'||KARTEN_DA.includes(k))POOL.push(k)}
// Ab Legendär zeigt die kleine Karte nur die erste Zeile (Rest in der großen Ansicht). Darum steht hier die Bedingung vorn: "+2 je Kerbe"
const KURZ={eibe:['+2','je Kerbe','Multi, im ganzen Zug'],esel:['+1','je 4 Münzen','Multi'],fresser:['×2','je Opfer','Multi'],hel:['Tote','zählen','als Punkte mit'],puppen:['+3','je Handkarte','Multi'],
 schnitter:['×2','je Reife','Multi, auf der Hand'],vetter:['+4','je Joker','Multi, im ganzen Deck'],zerteilt:['×10','zu fünft','Multi, nur Spezialkarten'],narr:['Echo','','der Karte davor'],ruebe:['Könige','','aus allen Karten'],
 ahnen:['Echo','von allen','Karten davor'],testament:['Kombi','stärker','im ganzen Lauf'],urholz:['×1,2','je Kerbe','Multi, im ganzen Zug'],boese7:['×2','je Sieben','Multi, im ganzen Zug'],kahl:['Fällt','die Hand',''],
 eisen:['Härtet','davor',''],teufel:['Münzen','zu Multi','×1 mehr je 10'],urwald:['+1','je 3 Karten','Multi, im ganzen Deck'],
 nidhogg:['+1','je Bruch','Multi, im ganzen Lauf'],jagd:['+2','je Handkarte','Multi'],nornen:['×1,5','zu dritt','Multi'],rheingold:['+1','je Münze','Punkte'],esche:['+4','in der Hand','Multi, nicht ausspielen']};
for(const k in KURZ){SPEC[k].g=KURZ[k];const w=SPEC[k].wach;if(w)w.g=[{nidhogg:'+3',jagd:'+5',nornen:'×4',rheingold:'+4',esche:'×2'}[k],...KURZ[k].slice(1)]}
// Eine Tat ist vollbracht. Die Oberfläche zeigt sie beim nächsten Bildschirm (mehr-ui.js) und schaltet dann frei
const tatVoll=(S,id)=>{if(S.tut||!POOL.includes(id))return;S.tat??=[];if(!S.tat.includes(id))S.tat.push(id)};
if(PACK.blut)PACK.blut.t='4 Karten, eine davon mindestens legendär';

// ===== Wirkungen =====
// z(o,q)  beim Auszählen: o.p Punkte, o.m Multi, o.b Schutz, o.h Leben, o.c Münzen, o.l Leben weg, o.t kurzer Text; Rückgabe = Faktor
// h(o,q)  dasselbe, solange die Karte auf der Hand liegen bleibt
// nach(S,c,q)  nach dem Ausspielen, br(S,c,q)  wenn sie im Kampf zerbricht. q.mehr sammelt Meldungen
// q = {c,i,cs,S,f,k (Kombi),v (Werte),rest (Handkarten, die liegen bleiben),half,steps,P,M,vor}
const zahlF=(q,...s)=>q.cs.filter(c=>c.id=='joker'||c.id=='hexe'||s.includes(def(c).s)).length;
// Mythische, die noch schlafen
const schlaeft=c=>!!SPEC[c.id]?.wach&&!c.wach;
const davor=q=>q.i>0?q.cs[q.i-1]:null;
// Mehr Karten im nächsten Zug, höchstens 4, sonst passt die Hand nicht auf den Schirm
const mehrHand=(S,n)=>{S.f.mehr=Math.min(4,(S.f.mehr||0)+n)};
const waechst=(c,n)=>{c.wm=(c.wm||0)+n};
const staerker=(S,k,n)=>{S.lv[k]=(S.lv[k]||0)+n};
const WIRK={
 spaten:{z:(o,q)=>{o.p+=8*zahlF(q,0)}},klee:{z:(o,q)=>{o.b+=2*zahlF(q,1)}},beutel:{z:(o,q)=>{o.c+=zahlF(q,2)}},kraut:{z:(o,q)=>{if(q.f.e!='pest')o.h+=2*zahlF(q,3)}},
 kerbmesser:{z:(o,q)=>{o.p+=6*q.cs.reduce((a,c)=>a+c.k,0)}},
 gruen:{z:(o,q)=>{if(!q.c.k)o.m+=6}},borke:{z:(o,q)=>{o.b+=4*q.c.k}},
 splitter:{br:(S,c,q)=>{q.zehntel('Splitter')}},spardose:{br:(S,c,q)=>{S.gold+=15}},verband:{br:(S,c,q)=>{S.hp=Math.min(S.max,S.hp+15)}},
 laterne:{h:o=>{o.m+=3}},hund:{h:o=>{o.b+=4}},
 zwilling:{z:(o,q)=>{o.m+=4*q.v.filter((x,j)=>j!=q.i&&(x==q.v[q.i]||x>98)).length}},
 leiter:{z:(o,q)=>{if(q.k=='folge'||q.k=='blut')o.p+=40}},
 herold:{z:(o,q)=>{if(!q.i)o.m+=4}},schluss:{z:(o,q)=>{if(q.i==q.cs.length-1)o.p+=30}},
 einsiedler:{z:(o,q)=>{o.m+=3*(5-q.cs.length)}},tafel:{z:(o,q)=>{if(q.cs.length>4)o.p+=25}},
 hausierer:{z:(o,q)=>{o.m+=Math.max(0,q.f.swaps)}},bettler:{z:(o,q)=>{if(q.S.gold<15)o.m+=6}},geizhals:{z:(o,q)=>{o.p+=Math.min(60,q.S.gold)}},
 dieb:{z:o=>{o.c+=4}},schild:{z:o=>{o.b+=7}},egel:{z:o=>{o.m+=5;o.l+=2}},
 schnecke:{z:(o,q)=>{o.p+=10*q.f.turn}},hase:{z:(o,q)=>{if(!q.f.turn)o.m+=6}},
 kehlchen:{z:(o,q)=>{o.m+=zahlF(q,2,3)}},dohle:{z:(o,q)=>{o.p+=7*zahlF(q,0,1)}},
 schnitzer:{z:(o,q)=>{if(davor(q))o.t='+1 Kerbe'}},
 sieben:{z:(o,q)=>{o.m+=2*q.v.filter(x=>x==7).length}},wirt:{z:(o,q)=>{o.p+=6*q.rest.length}},
 hobel:{z:(o,q)=>{if(davor(q))o.t='−1 Kerbe'}},
 igel:{z:(o,q)=>{o.t='20× zurück'},nach:S=>{S.f.dorn=1}},
 zoll:{z:(o,q)=>{if(q.S.gold>=5){o.c-=5;return 2}}},
 geier:{z:o=>{o.m+=2},nach:(S,c,q)=>{const n=q.br.filter(x=>x!==c).length;if(n&&!q.br.includes(c))waechst(c,2*n)}},
 waage:{z:(o,q)=>{const r=q.cs.filter(c=>def(c).s>1&&!def(c).w).length,w=q.cs.filter(c=>def(c).w||c.id=='hexe').length,b=q.cs.length-r-q.cs.filter(c=>def(c).w).length;if(r==b||Math.abs(r-b)<=w&&(r+b+w)%2==0)return 2}},
 winde:{z:(o,q)=>{const w=q.cs.filter(c=>def(c).w||c.id=='hexe').length,n=new Set(q.cs.filter(c=>!def(c).w&&c.id!='hexe').map(c=>def(c).s)).size;if(n+w>3)return 2}},
 trommler:{z:(o,q)=>{if(q.f.lk&&q.f.lk==q.k)return 2}},
 brand:{z:(o,q)=>{if(davor(q)&&!davor(q).fest)return 2}},
 dachs:{z:(o,q)=>{o.b+=4},nach:(S,c,q)=>{S.f.rest=q.r.bl}},
 kuckuck:{z:(o,q)=>{if(davor(q))o.t='zurück'},nach:(S,c,q)=>{const d=davor(q);if(d&&!q.br.includes(d)){S.f.disc=S.f.disc.filter(u=>u!=d.u);S.f.hand.push(d.u)}}},
 rute:{z:o=>{o.t='+2 Karten'},nach:S=>mehrHand(S,2)},
 keule:{z:o=>{o.p+=20}},
 pilz:{z:o=>{o.t='Gift'},nach:S=>{S.f.gift=(S.f.gift||0)+.05}},
 amme:{h:(o,q)=>{if(q.f.e!='pest')o.h+=3}},
 hof:{z:(o,q)=>{o.m+=2*q.v.filter(x=>x>10&&x<14).length}},
 wetz:{z:o=>{o.t='schärft'},nach:S=>{S.f.wetz=1}},
 muenzwurf:{z:(o,q)=>{q.vage();if(q.vor){o.vage=1;return 2}return Math.random()<.5?3:1}},
 bock:{z:(o,q)=>{if(q.cs.length>1)o.t='alle Kerben'}},
 faenger:{h:(o,q)=>{o.m+=3*q.v.filter(x=>x==7||x==8).length}},
 mahl:{nach:(S,c,q)=>{if(S.f.hp<=0)S.hp=Math.min(S.max,S.hp+12)}},
 schmied:{z:(o,q)=>{if(davor(q))o.t='hält'}},
 grab:{z:(o,q)=>{if(q.S.grave?.length)o.t='holt zurück'},nach:(S,c,q)=>{const id=q.grab;if(!id)return;S.grave.splice(S.grave.lastIndexOf(id),1);const n=mk(id);S.deck.push(n);S.f.disc.push(n.u);q.mehr.push(nm(def(n))+' ist wieder im Deck')}},
 mohn:{z:o=>{o.t='½ Schaden'},nach:S=>{S.f.mohn=2}},
 gilde:{z:(o,q)=>{if(davor(q)&&!davor(q).ed)o.t='Folie'},nach:(S,c,q)=>{const d=davor(q);if(d&&!d.ed&&!q.br.includes(d)){d.ed=pickR(['g','b','s']);q.mehr.push(`${nm(def(d))} hat jetzt ${ED[d.ed][0]}`)}}},
 feuer:{z:(o,q)=>{o.m+=10*q.cs.filter(c=>kerbung(c,q.cs,q.S).bruch).length}},
 axt:{z:()=>2.5},erlkoenig:{h:()=>1.5},
 spielmann:{z:(o,q)=>{const[p,m]=comboBase(q.k,q.S);o.p+=p;o.m+=m}},
 vielfrass:{z:(o,q)=>{o.m+=4;o.t=opferHand(q.rest)?'frisst':''},nach:(S,c,q)=>{const d=opferHand(S.f.hand.map(u=>byU(S,u)));if(d){q.brich(d);waechst(c,4);q.mehr.push(`Vielfraß frisst ${nm(def(d))}`)}}},
 frist:{z:(o,q)=>{if(q.S.hp<q.S.max/2)return 3}},
 pfand:{z:(o,q)=>{o.c+=Math.min(40,q.S.gold)}},
 rune:{z:(o,q)=>{o.t='Kombi +1'},nach:(S,c,q)=>{staerker(S,q.r.k,1);q.mehr.push(COMBO[q.r.k][0]+' ist jetzt stärker')}},
 mitternacht:{z:(o,q)=>{if(q.f.turn%3==2)return 4}},
 schnitter:{z:(o,q)=>2**q.rest.filter(c=>c.k>=VOLL-1&&!c.fest).length},
 puppen:{z:(o,q)=>{o.m+=3*q.rest.length}},
 zeit:{z:o=>{o.t='noch ein Zug'},nach:S=>{S.f.aus=1}},
 ruebe:{},
 lindwurm:{z:(o,q)=>1+Math.floor(q.S.broken/3)},
 esel:{z:(o,q)=>{o.m+=Math.floor(q.S.gold/4)}},
 hel:{z:(o,q)=>{o.p+=(q.S.grave||[]).reduce((a,id)=>a+PT(def({id}).v),0)}},
 uraxt:{z:()=>3},truhe:{z:o=>{o.c+=10}},ehering:{z:(o,q)=>{if(q.f.e!='pest')o.h+=10}},
 urholz:{z:(o,q)=>1.2**q.cs.reduce((a,c)=>a+c.k,0)},
 ahnen:{z:(o,q)=>{let x=1;q.steps.filter(s=>s.i<q.i).forEach(s=>{o.p+=s.p||0;o.m+=s.m||0;o.b+=s.b||0;o.h+=s.h||0;o.c+=Math.max(0,s.c||0);x*=s.x||1});return x}},
 taschenvieh:{z:o=>{o.m+=3},nach:(S,c)=>waechst(c,3)},
 zerteilt:{z:(o,q)=>{const n=q.cs.filter(c=>SPEC[c.id]).length;if(n==5)return 10;o.m+=2*n}},
 moorlilie:{z:o=>{o.t='3 und 3'},nach:S=>{S.f.swaps+=3;mehrHand(S,3)}},vierdrauf:{z:o=>{o.t='+4 Karten'},nach:S=>mehrHand(S,4)},
 schrat:{z:(o,q)=>{o.m+=4+4*q.c.k}},vetter:{z:(o,q)=>{o.m+=4+4*q.S.deck.filter(c=>c.id=='joker').length}},
 astloch:{z:(o,q)=>{o.p+=30;if(q.rest.length)o.t='neue Hand'},nach:S=>{S.f.disc.push(...S.f.hand);S.f.hand=[]}},
 kaiser:{z:(o,q)=>{if(q.c.wach)return 3;o.m+=5}},nidhogg:{z:(o,q)=>{o.m+=(q.c.wach?3:1)*q.S.broken}},
 golem:{z:(o,q)=>{if(q.c.wach)o.t='hält alles';o.b+=q.c.wach?999:8}},nornen:{z:(o,q)=>{if(q.cs.length==3)return q.c.wach?4:1.5}},
 jagd:{z:(o,q)=>{o.m+=(q.c.wach?5:2)*q.rest.length}},rheingold:{z:(o,q)=>{o.p+=(q.c.wach?4:1)*q.S.gold}},
 loreley:{z:(o,q)=>{o.t=q.c.wach?'setzt aus':'½ Schaden';if(q.c.wach&&q.f.e!='pest')o.h+=10},nach:(S,c,q)=>{if(q.wachVor.includes(c))S.f.aus=1;else S.f.mohn=Math.max(1,S.f.mohn||0)}},
 esche:{h:(o,q)=>{if(q.c.wach)return 2;o.m+=4}},
 einzig:{},niemand:{},boese7:{z:(o,q)=>2**q.v.filter(x=>x==7).length},
 kahl:{z:(o,q)=>{const n=q.rest.filter(c=>!c.fest).length;if(n)o.t=`fällt ${n}`},nach:(S,c,q)=>{const l=S.f.hand.map(u=>byU(S,u)).filter(x=>x&&!x.fest);l.forEach(x=>{q.brich(x);S.f.hp=Math.max(0,S.f.hp-Math.round(S.f.max*.05))});if(l.length)q.mehr.push(`Kahlschlag: ${l.length} ${l.length>1?'Karten':'Karte'} von der Hand gefällt`)}},
 urwald:{z:(o,q)=>{o.m+=Math.floor(q.S.deck.length/3)}},
 atem:{z:(o,q)=>{const n=Math.max(0,q.S.hp-1);o.m+=Math.floor(n/3);o.l+=n}},
 eisen:{z:(o,q)=>{if(davor(q)&&!davor(q).fest)o.t='härtet'},nach:(S,c,q)=>{const d=davor(q);if(d&&!d.fest&&!q.br.includes(d)){d.fest=1;if(schlaeft(d))d.wach=1;q.mehr.push(`${nm(def(d))} ist jetzt unzerbrechlich`)}}},
 teufel:{z:(o,q)=>{o.c-=q.S.gold;return 1+Math.floor(q.S.gold/10)}},
 hall:{z:(o,q)=>{if(q.f.ld)o.t='+'+q.f.ld}},
 testament:{z:o=>{o.t='Kombi +2'},nach:(S,c,q)=>{staerker(S,q.r.k,2);q.mehr.push(COMBO[q.r.k][0]+' ist jetzt viel stärker')}}};
// Vielfraß nimmt die niedrigste Karte, nie gehärtete
const opferHand=l=>l.filter(c=>c&&!c.fest).sort((a,b)=>def(a).v-def(b).v||a.k-b.k)[0];
// Nachhall: Schaden des letzten Zugs kommt nach Punkte mal Multi dazu
const nachhall=(cs,f)=>cs.some(c=>c.id=='hall')&&f.ld||0;
// Die drei Stellen, an denen score() hier vorbeikommt (siehe patch.py)
function wirkZug(o,q){if(q.c.wm)o.m+=q.c.wm;return WIRK[q.c.id]?.z?.(o,q)||1}
function wirkHand(q,step){for(const c of q.rest){const w=WIRK[c.id]?.h;if(!w)continue;const o={u:c.u,p:0,m:0,b:0,h:0,c:0,w:0,l:0},x=w(o,{...q,c})||1;if(x>1){o.x=x;o.xz=x}if(o.p||o.m||o.b||o.h||o.x)step(o)}}
function wirkEnde(q,step){
 if(q.f.wetz&&q.cs.length)step({i:0,x:2});
 if(q.S.rel.includes('erb_ahnen')&&q.steps[0]){const s=q.steps[0];step({r:'erb_ahnen',p:s.p||0,m:s.m||0,...(s.x>1?{x:s.x}:{})})}
 if(q.S.rel.includes('erb_axt'))step({r:'erb_axt',x:1.5})}

// ===== Regeln, die sich um die alten legen =====
{const alt={values,kerbung,applyPlay,intent,foeAct,relOffer,detect,newRun,opfern};
newRun=st=>({...alt.newRun(st),opf:0});
opfern=(S,c)=>{S.opf=(S.opf??1)+1;if(c.id=='joker')tatVoll(S,'niemand');return alt.opfern(S,c)};
detect=(cs,S)=>cs.length==1&&cs[0].id=='einzig'?'blut':alt.detect(cs.some(c=>c.id=='niemand')?cs.flatMap(c=>c.id=='niemand'?[{id:'joker'},{id:'joker'}]:[c]):cs,S);
values=cs=>{const v=alt.values(cs);return cs.some(c=>c.id=='ruebe')?v.map(x=>x>98?x:13):v};
kerbung=(c,cs,S)=>{
 const b=alt.kerbung(c,cs,S);if(c.fest)return b;const i=cs.indexOf(c),n=cs[i+1]?.id,hat=id=>cs.some(x=>x.id==id),still=hat('uhr');
 let k=b.k,zwang=c.id=='tod'||c.id=='moorlilie'||hat('fresser')&&c.id!='fresser'||n=='brand'||c.id=='grab'&&!!S.grave?.length||c.id=='pfand'||c.id=='eisen'&&i>0&&!cs[i-1].fest;
 if(b.neu)k=VOLL;
 if(!still){const d=k-c.k;
  if(d>0&&schlaeft(c))k++; // Schlafende kerben doppelt so schnell, erwachen also beim zweiten Einsatz
  if(d>0&&hat('axt'))k+=d;
  if(d>0&&n=='schnitzer')k++;
  if(hat('bock')&&cs.length>1){if(c.id=='bock')k=c.k+cs.filter(x=>!x.fest).length;else k=Math.min(k,c.k)}}
 if(n=='hobel')k=Math.max(0,Math.min(k,c.k-1));
 if(n=='schmied'&&c.id!='eisen'){k=Math.min(k,VOLL-1);zwang=false}
 if(n=='eisen'){k=Math.min(k,c.k);zwang=false}
 if(schlaeft(c)&&(zwang||k>=VOLL))return{k:0,neu:1,wach:1,bruch:false};
 if(c.id=='phoenix'&&k>=VOLL&&!zwang)return{k:0,neu:1,bruch:false};
 return{k,neu:0,bruch:zwang||k>=VOLL}};
applyPlay=(S,cs,r)=>{
 const f=S.f,grab=S.grave?.[S.grave.length-1],keule=cs.some(c=>c.id=='keule');if(keule)f.arm=0;
 f.wetz=0;f.mehr=0;f.rest=0;
 const wach=cs.filter(c=>kerbung(c,cs,S).wach),wachVor=cs.filter(c=>c.wach);
 const a=alt.applyPlay(S,cs,r),br=cs.filter(c=>a.br.includes(c.u)),mehr=[],erbt=[];S.gold=Math.max(0,S.gold);
 // Erwachen ist keine Wiedergeburt wie beim Phönix (c.pl)
 wach.forEach(c=>{c.wach=1;c.pl=0});
 const zehntel=()=>{f.hp=Math.max(0,f.hp-Math.round(f.max/10))};
 // Eine weitere Karte zerbricht durch eine Wirkung
 const brich=c=>{if(schlaeft(c)){c.wach=1;c.k=0;wach.push(c);return}S.deck=S.deck.filter(x=>x!==c);f.hand=f.hand.filter(u=>u!=c.u);S.broken++;(S.grave??=[]).push(c.id);S.holz=(S.holz||0)+1;a.weg=(a.weg||[]).concat(c.u);
  if(S.holz>=3){S.holz-=3;a.jk++;const j=mk('joker');S.deck.push(j);f.hand.push(j.u)}folgen(c)};
 const q0={wachVor,cs,r,br,mehr,grab,zehntel,brich};
 const folgen=c=>{WIRK[c.id]?.br?.(S,c,q0);if(S.rel.includes('erb_holz'))zehntel();
  const e=SPEC[c.id]?.erbe;if(e&&!S.rel.includes(e)){S.rel.push(e);erbt.push([c.id,e]);if(e=='erb_siegel')for(const k in COMBO)staerker(S,k,2)}};
 br.forEach(folgen);
 cs.forEach((c,i)=>WIRK[c.id]?.nach?.(S,c,{...q0,i}));
 f.ld=r.dmg;
 const tot=f.hp<=0,boss=f.e=='boss';
 if(tot&&cs.length==1)tatVoll(S,'einzig');if(values(cs).filter(x=>x==7).length>2)tatVoll(S,'boese7');if(a.br.length+(a.weg||[]).length>3)tatVoll(S,'kahl');
 if(tot&&S.hp<=5)tatVoll(S,'atem');if(tot&&boss&&S.opf===0)tatVoll(S,'urwald');if(tot&&boss&&cs.some(c=>c.fest))tatVoll(S,'eisen');if(a.net>=1e4)tatVoll(S,'hall');
 return{...a,mehr,erbt,wach:wach.map(c=>c.id)}};
intent=S=>{const i=alt.intent(S);if(S.f.mohn>0&&i.t=='a')i.v=Math.ceil(i.v/2);return i};
foeAct=S=>{
 const f=S.f;let g=0;if(f.gift){g=Math.min(f.hp,Math.round(f.max*f.gift));f.hp-=g;if(f.hp<=0){f.dorn=0;if(S.hp<=5)tatVoll(S,'atem');return{t:'gift',v:0,gift:g}}}
 if(f.aus){f.aus=0;f.dorn=0;f.bl=0;f.turn++;fill(S);return{t:'aus',v:0,gift:g}}
 const o=alt.foeAct(S);if(g)o.gift=g;
 if(f.mohn>0&&o.t=='a')f.mohn--;
 if(f.dorn&&o.t=='a'){o.dorn=Math.min(f.hp,o.v*20);f.hp-=o.dorn}f.dorn=0;
 if(S.hp<=0&&S.rel.includes('erb_ring')){S.rel=S.rel.filter(r=>r!='erb_ring');S.hp=30;o.auf=1}
 if(f.hp<=0&&S.hp>0&&S.hp<=5)tatVoll(S,'atem');
 return o};
relOffer=(S,meta,n)=>shuf(Object.keys(REL).filter(k=>!REL[k].erbe&&!S.rel.includes(k)&&unlocked(meta,'r:'+k))).slice(0,n)}

// ===== Packs =====
// Stufe eines Fundes: 'c:rabe', 'c:rabe|g', 'c:013', 'r:spiegel'
const echteStufe=key=>{if(key[0]=='r')return 2;const[id,ed]=key.slice(2).split('|');return SPEC[id]?.st||(ed?2:1)};
// Fürs Aufdecken im Pack: Geheime wie Legendäre, Mythische erst als 7, wenn packs.js sie kennt (patch.py setzt PACK_MYTHISCH)
const stufe=key=>{const s=echteStufe(key);return s==6||s==7&&typeof PACK_MYTHISCH!='undefined'&&!PACK_MYTHISCH?4:s};
// Würfelt eine Stufe aus, die in liste vorkommt
const wuerfleStufe=(w,da)=>{const l=REIHE.filter(s=>da.includes(s));let x=Math.random()*l.reduce((a,s)=>a+w[s],0);for(const s of l){x-=w[s];if(x<=0)return s}return l[0]};
// Eine freigeschaltete Spezialkarte für den Lauf
function pickSpez(meta,ohne=()=>false,ab=1){
 const l=POOL.filter(k=>unlocked(meta,'c:'+k)&&!ohne(k)&&SPEC[k].st>=ab&&(ab<2||!SPEC[k].geheim));if(!l.length)return null;
 const w=ab>3?SICHER:CHANCE.lauf,s=wuerfleStufe(w,l.map(k=>SPEC[k].st));return pickR(l.filter(k=>SPEC[k].st==s))}
cardOffer=function(S,meta,n,leg){
 if(S.rel.includes('erb_truhe'))n+=2;const o=new Map,weg=k=>o.has(k);
 if(leg){const k=pickSpez(meta,weg,4);if(k)o.set(k,k)}
 let sperre=0;while(o.size<n&&sperre++<200){const id=Math.random()<.7&&pickSpez(meta,weg)||rnd(4)+(''+(10+rnd(5)));if(!o.has(id))o.set(id,!SPEC[id]||Math.random()<.22?id+'|'+pickR(['g','b','s']):id)}
 const l=[...o.values()];return leg?[...l.slice(1),l[0]]:shuf(l)};
rollPack=function(meta,ty){
 const P=PACK[ty],w=CHANCE[ty],out=[],dabei=k=>out.some(o=>o.key==k),alle=()=>[...POOL.filter(k=>!SPEC[k].geheim).map(k=>'c:'+k),...UNLOCK.filter(k=>k[0]=='r')].filter(k=>!dabei(k));
 for(let i=0;i<P.c;i++){
  const zu=k=>!unlocked(meta,k),sicher=ty=='blut'&&i==P.c-1,muss=!sicher&&i<(ty=='eisen'?2:1);let l=alle();
  if(sicher)l=l.filter(k=>stufe(k)>3);
  if(muss&&l.some(zu))l=l.filter(zu);
  const s=wuerfleStufe(sicher?SICHER:w,l.map(echteStufe));l=l.filter(k=>echteStufe(k)==s);
  // Sichere Legendäre: lieber eine, die noch fehlt
  if(sicher&&l.some(zu))l=l.filter(zu);
  const key=pickR(l),o={key};if(zu(key)){o.neu=1;meta.own.push(key)}else meta.sp+=o.sp=SPAENE(key.slice(2));out.push(o)}
 return ty=='blut'?out:shuf(out)};
