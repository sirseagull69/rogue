// ===== Ton: Geräusche, Musik und Wetter =====
// ton(name, x)            Geräusch spielen
// musik(ort)              Musik und Wetter des Orts, weich überblendet. musik(null) = aus
// musikLage({leben, gegner}) Anteile 0 bis 1. Wird es für einen von beiden eng, kommen Pauken, Blech und Geigen dazu
// tonSetze({ton, musik})  beides getrennt an (1) oder aus (0)
// Jede Datei liegt als MP3 neben diesem Skript. Fehlt eine, spielt der gebaute Klang.
var ton, musik, musikLage, tonSetze;
{
const tonPfad = 'ton/';
let ac, geraeusch, hall, wetterBus, musikBus, rauschen;
let an = {ton: 1, musik: 1};
let ort = null;

// ----- Dateien -----
// name: [Dateien, Lautstärke]. Bei mehreren Dateien entscheidet der Zufall.
const DATEI = {
  'hk-ruck': [['hk-ruck'], 1.3], 'hk-knall': [['hk-knall'], 1.3], 'hk-schlag': [['hk-schlag'], 1.3], 'hk-legende': [['hk-legende'], 1.3], 'hk-spannung': [['hk-spannung'], 1.3], 'hk-selten': [['hk-selten'], 1.3], 'hk-frost': [['hk-frost'], 1.3], 'hk-eis': [['hk-eis'], 1.3], 'hk-klack': [['hk-klack', 'hk-klack2'], 1.3],
  tap: [['tap'], .5], nein: [['nein'], .8], karte: [['karte1', 'karte2', 'karte3'], .55], tausch: [['tausch'], .7],
  umdrehen: [['umdrehen'], .6], reissen: [['reissen'], .7], beben: [['beben'], .5], kerbe: [['kerbe'], .45],
  hieb: [['hieb'], 1], bruch: [['bruch1', 'bruch2'], .8], tod: [['tod'], .9], block: [['block'], .7],
  muenze: [['muenze'], .5], splitter: [['splitter'], .5], schritt: [['schritt'], .6], haerten: [['haerten'], .95], funke: [['eisen1', 'eisen2', 'eisen3'], .4], leg: [['leg'], .7],
  sieg: [['sieg'], .8], ende: [['ende'], .8], donner: [['donner1', 'donner2'], .7], saite: [['saite'], .8],
  'ruf-kraehe': [['ruf-kraehe'], .7], 'ruf-wolf': [['ruf-wolf'], .8], 'ruf-scheuche': [['ruf-scheuche'], .8],
  'ruf-licht': [['ruf-licht'], .55], 'ruf-kroete': [['ruf-kroete'], .7], 'ruf-spinne': [['ruf-spinne'], .65],
  'ruf-pest': [['ruf-pest'], .75], 'ruf-hirsch': [['ruf-hirsch'], .8], 'ruf-ritter': [['ruf-ritter'], .7],
  'ruf-boss': [['ruf-boss'], .95], 'ruf-ratten': [['ruf-ratten'], .7], 'ruf-keiler': [['ruf-keiler'], .8],
  'ruf-schlange': [['ruf-schlange'], .55], 'ruf-fledermaus': [['ruf-fledermaus'], .7], 'ruf-wurm': [['ruf-wurm'], .8],
  'ruf-wurzel': [['ruf-wurzel'], .8], 'ruf-glocke': [['ruf-glocke'], .75], 'ruf-braut': [['ruf-braut'], .65],
  'ruf-meiler': [['ruf-meiler'], .85]};

// Schleifenlänge der Musik in Sekunden. Die Datei läuft 0,4 s länger, damit der Sprung nie zu hören ist.
const LAENGE = {titel: 65.45458, kraehe: 51.42856, wolf: 54.68356, scheuche: 43.63638, licht: 48.81354, kroete: 48.81354,
  spinne: 56.84213, pest: 47.21312, hirsch: 41.14287, ritter: 40, ratten: 36.92308, keiler: 36.92308,
  schlange: 42.98508, fledermaus: 53.33331, wurm: 49.65517, wurzel: 44.30771, glocke: 46.45162, braut: 45.71429,
  meiler: 57.6, boss: 58.37929, boss2: 52.01004, haendler: 45.71429, rast: 55.38462, brunnen: 50.52633};
// Zu jeder Kampfmusik m-<ort> gehört eine gleich lange Druck-Ebene d-<ort> mit Pauken, Blech und Geigen
const OHNEDRUCK = ['titel', 'haendler', 'rast', 'brunnen'];
const WETTERLAENGE = 13.2;

// ort: [Musik, Wetter, Wetterlautstärke]
const ORTE = {
  titel: ['titel', 'wind', .4], laden: ['haendler'], haendler: ['haendler', 'feuer', .4], rast: ['rast', 'feuer', 1],
  kraehe: ['kraehe', 'wind', 1], wolf: ['wolf', 'wind', 1.1], scheuche: ['scheuche', 'wind', .6],
  licht: ['licht', 'moor', .8], kroete: ['kroete', 'regen', .8], spinne: ['spinne', 'hoehle', 1],
  pest: ['pest', 'feuer', .5], hirsch: ['hirsch', 'wind', .5], ritter: ['ritter', 'regen', 1],
  ratten: ['ratten', 'wind', .4], keiler: ['keiler', 'wind', .6], schlange: ['schlange', 'feuer', .35],
  fledermaus: ['fledermaus', 'hoehle', 1], wurm: ['wurm', 'wind', .7], wurzel: ['wurzel', 'wind', .4],
  glocke: ['glocke', 'wind', 1], braut: ['braut', 'moor', .6], meiler: ['meiler', 'feuer', 1],
  boss: ['boss', 'feuer', .7], boss2: ['boss2', 'feuer', 1.2],
  brunnen: ['brunnen', 'hoehle', 1], schnitzer: ['brunnen', 'feuer', .6], raben: ['brunnen', 'wind', .8],
  kreuzweg: ['titel']};

const geladen = {};   // Datei -> AudioBuffer, oder null wenn sie fehlt
const laufend = {};   // Datei -> Promise
let buendel;   // alle kurzen Geräusche in einer Datei
const einzeln = name => fetch(tonPfad + name + '.mp3').then(r => r.ok ? r.arrayBuffer() : Promise.reject());
const holeKlang = name => /^[mdw]-/.test(name) ? einzeln(name)
  : (buendel ||= fetch(tonPfad + 'klang.json').then(r => r.ok ? r.json() : {}).catch(() => ({})))
    .then(b => b[name] ? Uint8Array.from(atob(b[name]), z => z.charCodeAt(0)).buffer : einzeln(name));
const lade = name => laufend[name] ||= holeKlang(name)
  .then(b => new Promise((ja, nein) => ac.decodeAudioData(b, ja, nein)))
  .then(b => geladen[name] = b, () => geladen[name] = null);

// ----- Start beim ersten Tippen -----
function start() {
  ac = new (window.AudioContext || webkitAudioContext)();
  const druck = ac.createDynamicsCompressor();
  druck.threshold.value = -14; druck.ratio.value = 5;
  // weiche Decke, damit harte Treffer nicht übersteuern
  const decke = ac.createWaveShaper(), kurve = new Float32Array(2049);
  for (let i = 0; i < 2049; i++) { const x = (i / 1024 - 1) * 3, b = Math.abs(x); kurve[i] = Math.sign(x) * (b < .5 ? b : .5 + .4 * Math.tanh((b - .5) / .4)); }
  decke.curve = kurve;
  const vor = ac.createGain(); vor.gain.value = 1 / 3;
  druck.connect(vor).connect(decke).connect(ac.destination);
  const bus = ziel => { const g = ac.createGain(); g.connect(ziel); return g; };
  geraeusch = bus(druck); wetterBus = bus(druck); musikBus = bus(ac.destination);
  regler(0);
  rauschen = ac.createBuffer(1, ac.sampleRate * 1.5, ac.sampleRate);
  const d = rauschen.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  // kurzer Hall, für alle Geräusche gleich
  const n = ac.sampleRate * 1.1 | 0, antwort = ac.createBuffer(2, n, ac.sampleRate), falt = ac.createConvolver();
  for (let k = 0; k < 2; k++) {
    const e = antwort.getChannelData(k); let l = 0;
    for (let i = 0; i < n; i++) { l += ((Math.random() * 2 - 1) - l) * .35; e[i] = l * (1 - i / n) ** 3.2; }
  }
  falt.buffer = antwort;
  hall = ac.createGain(); hall.gain.value = .4;
  hall.connect(falt).connect(geraeusch);
  for (const k in DATEI) DATEI[k][0].forEach(lade);
  spieleOrt();
}
const MUSIKPEGEL = .75, WETTERPEGEL = .5;
function regler(zeit = .3) {
  if (!ac) return;
  const zu = (g, v) => { g.gain.cancelScheduledValues(ac.currentTime); g.gain.setTargetAtTime(v, ac.currentTime, zeit / 3 + .001); };
  zu(geraeusch, an.ton ? 1.1 : 0); zu(wetterBus, an.ton ? WETTERPEGEL : 0); zu(musikBus, an.musik ? MUSIKPEGEL : 0);
}
function wecken() {
  try {
    if (!ac) start();
    if (ac.state != 'running' && !document.hidden) ac.resume();
  } catch {}
}
for (const e of ['pointerdown', 'pointerup', 'touchend', 'keydown']) addEventListener(e, wecken, {capture: true, passive: true});
document.addEventListener('visibilitychange', () => { if (ac) document.hidden ? ac.suspend() : ac.resume(); });

// ----- Bausteine für gebaute Klänge -----
const huelle = (t, v, a, d, ziel) => {
  const q = ac.createGain();
  q.gain.setValueAtTime(.0001, t); q.gain.exponentialRampToValueAtTime(v, t + a); q.gain.exponentialRampToValueAtTime(.0001, t + a + d);
  q.connect(ziel || geraeusch); if (!ziel) q.connect(hall);
  return q;
};
const noi = (t, f, q, v, d, art = 'bandpass', f2 = f, a = .002, ziel) => {
  const s = ac.createBufferSource(), b = ac.createBiquadFilter();
  s.buffer = rauschen; b.type = art; b.Q.value = q;
  b.frequency.setValueAtTime(f, t); b.frequency.exponentialRampToValueAtTime(f2, t + a + d);
  s.connect(b).connect(huelle(t, v, a, d, ziel)); s.start(t, Math.random()); s.stop(t + a + d + .02);
};
const osc = (t, f, f2, v, d, art = 'sine', a = .003, ziel) => {
  const o = ac.createOscillator(); o.type = art;
  o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(f2, t + a + d);
  o.connect(huelle(t, v, a, d, ziel)); o.start(t); o.stop(t + a + d + .02);
};
const holz = (t, f, v = .5, ziel) => { osc(t, f * 1.5, f, v, .09, 'sine', .003, ziel); osc(t, f * 2.71, f * 2.6, v * .35, .045, 'sine', .003, ziel); noi(t, f * 3, 2, v * .7, .025, 'bandpass', f * 3, .002, ziel); };
const trommel = (t, v = 1, f = 52, ziel) => { osc(t, f * 3, f, v, .42, 'sine', .003, ziel); noi(t, 900, .7, v * .6, .09, 'lowpass', 160, .002, ziel); noi(t, 2400, 1, v * .25, .03, 'bandpass', 2400, .002, ziel); };
const saiten = {};
const gezupft = f => {
  const k = Math.round(f);
  if (!saiten[k]) {
    const r = ac.sampleRate, n = r * 1.3 | 0, b = ac.createBuffer(1, n, r), d = b.getChannelData(0), p = r / f | 0;
    for (let i = 0; i < n; i++) d[i] = i < p ? Math.random() * 2 - 1 : (d[i - p] + d[i - p + 1]) * .4975;
    saiten[k] = b;
  }
  return saiten[k];
};
const SAITENTON = 147.5; // Tonhöhe der aufgenommenen Saite
const saite = (t, f, v = .5, ziel) => {
  const s = ac.createBufferSource(), echt = geladen.saite && f < SAITENTON * 3.1 && !ziel;
  const l = ac.createBiquadFilter(); l.type = 'lowpass'; l.frequency.value = echt ? 6000 : 2600;
  if (echt) { s.buffer = geladen.saite; s.playbackRate.value = f / SAITENTON; } else s.buffer = gezupft(f);
  s.connect(l).connect(huelle(t, v * (echt ? 1.2 : 1), .002, 1.1, ziel)); s.start(t); s.stop(t + 1.3);
};
const LEITER = [147, 175, 196, 220, 262, 294, 349, 392, 440, 523, 587, 698, 784, 880];

// Aufnahme abspielen. Gibt false zurück, wenn sie fehlt oder noch lädt.
function datei(name, t, {v = 1, tempo = 1, streu = .05} = {}) {
  const e = DATEI[name]; if (!e) return false;
  const da = e[0].filter(n => geladen[n]); if (!da.length) return false;
  const s = ac.createBufferSource(), g = ac.createGain();
  s.buffer = geladen[da[Math.random() * da.length | 0]];
  s.playbackRate.value = tempo * (1 + (Math.random() * 2 - 1) * streu);
  g.gain.value = e[1] * v;
  s.connect(g); g.connect(geraeusch); g.connect(hall); s.start(t);
  return true;
}

// ----- Geräusche -----
const RUF = {
  kraehe: t => { for (const i of [0, .2]) { noi(t + i, 1150, 5, 1, .15, 'bandpass', 780, .015); osc(t + i, 520, 330, .16, .15, 'sawtooth', .015); } },
  wolf: t => { for (let i = 0; i < 9; i++) osc(t + i * .045, 82 - i * 2, 64, .3, .06, 'sawtooth', .012); noi(t, 420, 2, .7, .4, 'bandpass', 240, .08); },
  scheuche: t => { noi(t, 3200, 1, .4, .3, 'bandpass', 900, .06); holz(t + .12, 190, .4); },
  licht: t => { osc(t, 900, 340, .16, .45, 'sine', .08); osc(t, 911, 352, .16, .45, 'sine', .08); noi(t, 1500, 3, .35, .35, 'bandpass', 500, .08); },
  spinne: t => { for (let i = 0; i < 9; i++) noi(t + i * .034, 3800 - i * 120, 6, .6, .018); noi(t + .3, 5200, 1, .35, .2, 'bandpass', 2600, .03); },
  pest: t => { noi(t, 620, 2.5, .8, .34, 'bandpass', 300, .14); noi(t + .4, 900, 2.5, .6, .28, 'bandpass', 420, .08); },
  hirsch: t => { osc(t, 190, 88, .3, .6, 'sawtooth', .08); noi(t, 520, 3, .7, .55, 'bandpass', 260, .08); holz(t + .45, 210, .4); holz(t + .52, 180, .4); },
  kroete: t => { for (const i of [0, .19]) for (let j = 0; j < 5; j++) osc(t + i + j * .024, 138, 96, .36, .03, 'square'); },
  ritter: t => { for (const m of [1, 2.76, 5.4, 8.9]) osc(t, 310 * m, 308 * m, .3 / m ** .6, .5 / m ** .3); noi(t, 4200, 1, .4, .09); },
  ratten: t => { for (let i = 0; i < 6; i++) osc(t + i * .07, 2100 + Math.random() * 900, 1500, .14, .05, 'square', .008); noi(t, 3000, 1, .3, .4); },
  keiler: t => { for (const i of [0, .22]) { for (let j = 0; j < 5; j++) osc(t + i + j * .03, 105, 70, .34, .04, 'sawtooth'); noi(t + i, 500, 2, .6, .16, 'bandpass', 260, .03); } },
  schlange: t => { noi(t, 6200, .8, .5, .5, 'bandpass', 4200, .04); for (let i = 0; i < 10; i++) noi(t + i * .04, 3600, 6, .35, .014); },
  fledermaus: t => { osc(t, 2600, 1500, .2, .25, 'sawtooth', .02); for (const i of [.2, .38]) noi(t + i, 380, .8, .6, .12, 'lowpass', 140, .03); },
  wurm: t => { noi(t, 700, .7, .6, .3, 'lowpass', 160, .04); for (const i of [.1, .26, .4]) osc(t + i, 150, 58, .4, .1, 'sine', .02); },
  wurzel: t => { for (let i = 0; i < 12; i++) holz(t + i * .05, 95 + i * 7, .28); noi(t + .66, 2200, 1, .6, .06); },
  glocke: t => { for (const m of [.5, 1, 1.19, 1.5, 2, 2.74]) osc(t, 196 * m, 195 * m, .3 / m ** .7, 1.7 / m ** .5); holz(t, 210, .4); },
  braut: t => { osc(t, 520, 390, .2, .9, 'sine', .2); osc(t, 527, 384, .16, .9, 'triangle', .22); noi(t + .4, 1400, 1.5, .3, .6, 'bandpass', 700, .2); },
  meiler: t => { noi(t, 340, .7, .9, .7, 'lowpass', 120, .08); osc(t, 68, 46, .4, .6, 'sawtooth', .06); for (let i = 0; i < 6; i++) noi(t + Math.random() * .7, 2600, 4, .35, .015); },
  boss: t => { osc(t, 74, 44, .55, .6, 'sawtooth', .06); noi(t, 260, 2, .9, .55, 'bandpass', 120, .06); trommel(t + .05, .7, 40); }};
const TON = {
  packklack: (t, x = 1, v = .6) => { datei('hk-klack', t, {tempo: x, v, streu: .04}) || holz(t, 420 * x, v * .6); },
  packlanden: t => { datei('hk-schlag', t, {tempo: .85}) || holz(t, 300, .7); },
  packschnitt: (t, x = 0) => { datei('hk-ruck', t, {tempo: .9 + x * .3, v: .6 + x * .35}) || holz(t, 380 + x * 160, .4); },
  packstufe: (t, x) => TON.packklack(t + .03, .9 + x * .12, .3),
  packknall: (t, x = 1) => { datei('hk-knall', t, {v: .35 + x * .65}) || TON.reissen(t); },
  packstempel: (t, x = 1) => { datei('hk-schlag', t, {v: Math.min(1, x * .7)}) || holz(t, 300, .5 * x); },
  packdreh: t => { TON.packklack(t, 1.35, .3); TON.packklack(t + .09, 1.5, .22); },
  packkarte: t => TON.packklack(t, 1.1, .5),
  packnote: (t, x = 0) => TON.packklack(t, 1 + Math.min(x, 6) * .09, .75),
  packnimm: t => [1, 1.2, 1.45].forEach((f, i) => TON.packklack(t + i * .06, f, .55)),
  packselten: t => { ducken(.4, 1); datei('hk-selten', t, {v: .85, streu: 0}) || TON.packnimm(t); },
  packherz: (t, x = 0) => { ducken(.08, 1.3); TON.packklack(t, .72, .6 + x * .08); TON.packklack(t + .15, .66, .4 + x * .07); },
  packspannung: t => { ducken(.15, 1.5); datei('hk-spannung', t, {v: .75, streu: 0}); },
  packlegende: (t, x) => { ducken(.1, 2.6); datei('hk-legende', t, {streu: 0}) || TON.packnimm(t); if (x) datei('hk-schlag', t + .42, {v: .9, tempo: .8}); },
  packfrost: t => { ducken(.08, 1.6); datei('hk-frost', t, {v: .85, streu: 0}) || holz(t, 330, .4); },
  packeis: t => { datei('hk-eis', t, {v: .8, streu: 0}) || holz(t, 500, .5); },
  packspaene: (t, x = 0) => TON.packklack(t, 1.2 + Math.min(x, 5) * .13, .32),
  packkerbe: t => { datei('hk-ruck', t, {v: .55, tempo: 1.1}) || holz(t, 420, .3); },
  packbruch: (t, x) => { datei('hk-knall', t, {v: x ? .85 : .6, tempo: x ? .9 : 1.12}) || holz(t, 340, .5); },
  packwusch: t => noi(t, 420, .6, .25, .2, 'lowpass', 900, .1),
  packtipp: t => TON.packklack(t, 1.25, .28),
  tap: (t, x = 1) => datei('tap', t, {tempo: .9 + x * .07, streu: 0}) || holz(t, 300 + x * 55, .32),
  nein: t => { datei('nein', t) || (holz(t, 130, .45), holz(t + .09, 112, .4)); },
  karte: t => { datei('karte', t, {streu: .1}) || (noi(t, 2600, .8, .4, .07, 'bandpass', 5200, .012), holz(t + .06, 170, .2)); },
  umdrehen: t => { datei('umdrehen', t) || (noi(t, 1800, .8, .4, .09, 'bandpass', 5600, .02), holz(t + .1, 210, .25)); },
  tausch: t => { if (!datei('tausch', t)) for (let i = 0; i < 4; i++) noi(t + i * .045, 2200 + i * 500, .9, .32, .06, 'bandpass', 4600, .01); },
  reissen: t => { if (!datei('reissen', t)) for (let i = 0; i < 9; i++) noi(t + i * .022, 2400 + i * 330, 1.2, .4, .035); },
  beben: (t, x = 1) => { if (!datei('beben', t, {v: .6 + x * .25, tempo: .85 + x * .1})) for (let i = 0; i < 6; i++) holz(t + i * .05, 150 + Math.random() * 90, .16 + x * .06); },
  kerbe: t => { datei('kerbe', t) || (noi(t, 3000, 2, .4, .05, 'bandpass', 1400, .01), holz(t + .05, 420, .3)); },
  punkt: (t, n = 0) => { saite(t, LEITER[Math.min(n, 13)], .55); datei('tap', t, {v: .55, tempo: 1 + n * .06, streu: 0}) || holz(t, 240 + n * 22, .28); },
  mal: (t, n = 0) => { const i = Math.min(n, 9); saite(t, LEITER[i], .55); saite(t + .02, LEITER[i + 2], .5); saite(t + .04, LEITER[i + 4], .45); trommel(t, .45, 80); },
  hieb: (t, d = 100) => {
    const v = Math.min(1.7, .9 + Math.log10(d + 1) * .22);
    const echt = datei('hieb', t, {v: v * .8, tempo: d > 1000 ? .8 : 1});
    trommel(t, echt ? v * .75 : v, d > 1000 ? 38 : 50);
    if (!echt) { noi(t, 1300, .8, v * .7, .12, 'bandpass', 300); holz(t + .01, 95, v * .6); }
    if (d > 800) { datei('bruch', t + .07, {v: .5, tempo: .8}); ducken(.45, .7); }
  },
  bruch: t => {
    if (document.querySelector('.pk')) return void TON.packbruch(t); // beim Pack-Öffnen der weichere Bruch
    leiern(.09, .16); // die Drehorgel stolpert, wenn eine Karte zerbricht
    if (datei('bruch', t, {streu: .12})) return void holz(t, 180, .3);
    for (let i = 0; i < 13; i++) { const z = t + Math.random() ** 2 * .34; noi(z, 900 + Math.random() * 3500, 3, .6, .03); if (i % 3 == 0) holz(z, 260 + Math.random() * 500, .3); }
    noi(t, 1800, .7, .6, .1, 'bandpass', 400);
  },
  tod: t => { const e = datei('tod', t); osc(t, 170, 34, e ? .3 : .5, .8, 'sawtooth', .02); if (!e) noi(t, 700, 1, .6, .7, 'lowpass', 90); trommel(t + .42, .9, 40); },
  ruf: (t, e) => { if (e == 'boss2') e = 'boss'; if (!datei('ruf-' + e, t)) RUF[e]?.(t); else if (e == 'boss') { trommel(t + .05, .7, 40); ducken(.5, 1); } },
  block: t => { if (datei('block', t)) return void holz(t, 150, .3); for (const m of [1, 2.4, 4.1]) osc(t, 420 * m, 415 * m, .26 / m ** .5, .28); holz(t, 150, .5); },
  // Eisenband schließt sich um eine glühende Karte: selten, darf groß sein
  haerten: t => {
    ducken(.4, 1.1); trommel(t, .7, 44);
    if (datei('haerten', t, {streu: 0})) return;
    for (const m of [1, 2.76, 5.4]) osc(t, 330 * m, 328 * m, .4 / m ** .6, 1 / m ** .4);
    noi(t + .2, 7000, .7, .3, .8, 'bandpass', 4500, .06);
  },
  // Funke statt Kerbe: oft, darum leise und kurz
  funke: t => { if (!datei('funke', t, {streu: .03})) { const f = [1, 1.12, 1.26][Math.random() * 3 | 0]; for (const m of [1, 2.4]) osc(t, 1500 * f * m, 1490 * f * m, .13 / m, .16); } },
  muenze: t => { if (!datei('muenze', t)) for (const i of [0, .07]) for (const m of [1, 1.51, 2.66]) osc(t + i, 1900 * m * (i ? 1.19 : 1), 1890 * m * (i ? 1.19 : 1), .1, .2); },
  nimm: t => [0, 2, 4].forEach((n, i) => saite(t + i * .07, LEITER[n + 4], .5)),
  splitter: t => { datei('splitter', t); [4, 6, 8, 11].forEach((n, i) => saite(t + i * .06, LEITER[n], .4)); },
  schritt: t => { if (datei('schritt', t)) return void datei('schritt', t + .3, {v: .8, tempo: .92}); holz(t, 120, .45); noi(t + .02, 700, .8, .35, .09); holz(t + .2, 105, .4); noi(t + .22, 640, .8, .3, .09); },
  feuer: t => { noi(t, 500, .6, .35, 1, 'lowpass', 260, .15); for (let i = 0; i < 9; i++) noi(t + Math.random(), 1800 + Math.random() * 3000, 4, .35, .015); },
  leg: t => { ducken(.4, 1.1); if (datei('leg', t, {streu: 0})) return void trommel(t, .8, 36); trommel(t, 1.1, 36); [0, 4, 7, 9].forEach((n, i) => saite(t + .05 + i * .035, LEITER[n], .6)); noi(t, 600, .8, .5, .45, 'bandpass', 3600, .2); trommel(t + .3, .6, 60); },
  sieg: t => { ducken(.15, 3); if (datei('sieg', t, {streu: 0})) return; [0, 2, 4, 5, 7, 9].forEach((n, i) => saite(t + i * .11, LEITER[n], .6)); trommel(t + .66, .8); [5, 7, 9].forEach(n => saite(t + .68, LEITER[n], .45)); },
  ende: t => { leiern(.6, 2.6, .5); ducken(.3, 3.4); if (datei('ende', t, {streu: 0})) return; [7, 5, 3, 1, 0].forEach((n, i) => saite(t + i * .2, LEITER[n], .55)); trommel(t + 1, .8, 38); },
  donner: t => { datei('donner', t) || noi(t, 220, .6, .9, 2.4, 'lowpass', 50, .05); }};

ton = function (name, x) {
  if (!an.ton) return;
  try { wecken(); TON[name]?.(ac.currentTime + .005, x); } catch {}
};
// Musik kurz leiser, damit große Momente Platz haben
function ducken(auf, dauer) {
  if (!an.musik) return;
  const g = musikBus.gain, t = ac.currentTime;
  g.cancelScheduledValues(t); g.setTargetAtTime(MUSIKPEGEL * auf, t, .03); g.setTargetAtTime(MUSIKPEGEL, t + dauer, .35);
}
// Die Kurbel der Drehorgel wird kurz langsamer. Beide Ebenen bekommen genau dieselbe Kurve und bleiben im Takt
function leiern(tief, dauer, traege = .05) {
  const t = ac.currentTime;
  for (const q of spur.musik?.quellen || []) {
    const p = q.playbackRate;
    p.cancelScheduledValues(t); p.setTargetAtTime(1 - tief, t, traege); p.setTargetAtTime(1, t + dauer, .11);
  }
}
addEventListener('ortblitz', () => setTimeout(() => ton('donner'), 300 + Math.random() * 500));

// ----- Musik und Wetter -----
const spur = {musik: null, wetter: null}; // gerade klingend: {name, g, stopp}, bei Musik auch {quellen, druck}
let druck = 0;
function aus(art, dauer) {
  const s = spur[art]; spur[art] = null; if (!s) return;
  const t = ac.currentTime;
  s.g.gain.cancelScheduledValues(t); s.g.gain.setTargetAtTime(0, t, dauer / 3);
  setTimeout(() => { s.stopp?.(); s.stopp = null; s.g.disconnect(); }, dauer * 1000 + 600);
}
async function wechsle(art, name, laut, dauer) {
  const t = ac.currentTime;
  if (!name && !spur[art]) return;
  if (spur[art]?.name == name) return void spur[art].g.gain.setTargetAtTime(laut, t, .4);
  aus(art, dauer); if (!name) return;
  const g = ac.createGain(), neu = spur[art] = {name, g};
  g.gain.value = 0; g.connect(art == 'musik' ? musikBus : wetterBus);
  const d = (art == 'musik' ? 'm-' : 'w-') + name;
  const e = art == 'musik' && !OHNEDRUCK.includes(name) && 'd-' + name;
  await Promise.all([lade(d), e && lade(e)]);
  if (spur[art] != neu) return; // inzwischen woanders
  g.gain.setTargetAtTime(laut, ac.currentTime, dauer / 3);
  if (geladen[d]) {
    const los = ac.currentTime + .03;
    const schleife = (datei, ziel) => {
      const s = ac.createBufferSource(); s.buffer = geladen[datei]; s.loop = true;
      s.loopStart = .1; s.loopEnd = .1 + (art == 'musik' ? LAENGE[name] : WETTERLAENGE);
      s.connect(ziel); s.start(los, .1); return s;
    };
    const quellen = [schleife(d, g)];
    if (e && geladen[e]) {
      neu.druck = ac.createGain(); neu.druck.gain.value = druck * .75; neu.druck.connect(g);
      const q = schleife(e, neu.druck);
      quellen.push(q);
      // je länger der Kampf dauert, desto größer wird das Orchester
      const zeit = ac.createGain(); zeit.gain.value = 0; q.connect(zeit); zeit.connect(g);
      zeit.gain.setValueAtTime(0, los + 20); zeit.gain.linearRampToValueAtTime(.45, los + 90);
    }
    if (art == 'musik') neu.quellen = quellen;
    neu.stopp = () => quellen.forEach(s => s.stop());
  } else if (art == 'musik') neu.stopp = gebaut(name, g);
  if (art == 'musik') raeumeAuf(name);
}
// Entpackte Musik braucht rund 30 MB je Ort: nur die letzten zwei behalten
let zuletzt = [];
function raeumeAuf(name) {
  zuletzt = [name, ...zuletzt.filter(x => x != name)];
  for (const x of zuletzt.splice(2)) for (const d of ['m-' + x, 'd-' + x]) { delete geladen[d]; delete laufend[d]; }
}
function spieleOrt() {
  if (!ac) return;
  const [m, w, laut = 1] = ORTE[ort] || [], dauer = ort == 'boss2' ? .7 : 1.6;
  wechsle('musik', m, 1, dauer); wechsle('wetter', w, laut, dauer);
  if (ort == 'boss') { lade('m-boss2'); lade('d-boss2'); }
}
musik = function (key) {
  key = key || null;
  if (key == ort) return;
  ort = key; if (key != 'boss2') druck = 0;
  try { spieleOrt(); } catch {}
};
musikLage = function ({leben = 1, gegner = 1}) {
  const eng = (x, ab, bis) => Math.max(0, Math.min(1, (ab - x) / (ab - bis)));
  druck = Math.max(eng(leben, .6, .25), .8 * eng(gegner, .55, .15));
  if (ac && spur.musik?.druck) spur.musik.druck.gain.setTargetAtTime(druck * .75, ac.currentTime, .6);
};
tonSetze = function (o) {
  an = {ton: +(o.ton ?? an.ton), musik: +(o.musik ?? an.musik)};
  regler();
};

// ----- Gebaute Musik, falls eine Datei fehlt -----
// [Tempo, Grundton, Zupfmuster (Stufen der Leiter, . = Pause), Trommelmuster (x schwer, o leicht, k Holz)]
const MOLL = [0, 2, 3, 5, 7, 8, 10, 12, 14, 15];
const STUECK = {
  titel: [72, 147, '0.4.7.4.6.4.2...', 'x.......o.......'], kraehe: [96, 147, '0.040.2.0.040.6.', 'x..kx...x..kx.k.'],
  wolf: [92, 123, '0...0.1.0...4.3.', 'x.k...x.x.k.....'], scheuche: [104, 110, '0.42.40.53.4', 'x...k.k...k.'],
  licht: [88, 92, '7.4.8.4.9.4.8.6.', 'o.......o.......'], kroete: [84, 82, '0..0..1.0..0....', 'x..o....x.o.....'],
  spinne: [112, 131, '0123210.0124210.', 'k.k.k.kkk.k.k.k.'], pest: [80, 98, '7.......5.......', 'x.......x...o...'],
  hirsch: [108, 147, '0..0..4.0..0..5.', 'x..xx...x..xx.o.'], ritter: [120, 147, '0.0.3.0.0.4.3.1.', 'x.k.x.k.x.k.xxk.'],
  boss: [100, 73, '0...0.1.0...3.1.', 'x...k...x.x.k...'], boss2: [150, 73, '0.0.0.1.0.0.3.1.', 'x.xkx.xkx.xkxxxk'],
  ratten: [126, 110, '0.2.3.2.0.2.4.3.', 'x.kkx.k.x.kkx.kk'], keiler: [112, 73, '0..0..3.0..0..1.', 'x.x.x.x.x.x.x.xx'],
  schlange: [90, 82, '0..1..0.3..1....', 'k...o...k...o...'], fledermaus: [118, 65, '0.0.3.0.0.0.5.4.', 'x..k..k.x..k..k.'],
  wurm: [78, 87, '0.....1.0.......', 'x.......x..o....'], wurzel: [80, 98, '0...2...3...0...', 'x..kk...x..k.k..'],
  glocke: [88, 73, '0.......0...4...', 'x.......o...o...'], braut: [96, 123, '0.4.7.4.2.4.', 'x.....o.....'],
  meiler: [104, 65, '0.0...0.3.0...1.', 'x.x.k.x.x.x.k.xx'], haendler: [92, 175, '0.2.4.6.5.4.2.1.', 'o..ko...o..ko.k.'], rast: [60, 147, '0.2.4.7.4.2.4...', '................'],
  brunnen: [66, 110, '0.....4.....6...', 'o...............']};
function gebaut(name, ziel) {
  const [tempo, grund, zupf, schlag] = STUECK[name], schritt = 60 / tempo / 2;
  const bordun = [1, 1.5, 2.003].map((m, i) => {
    const o = ac.createOscillator(), f = ac.createBiquadFilter(), g = ac.createGain();
    o.type = 'sawtooth'; o.frequency.value = grund / 2 * m; f.type = 'lowpass'; f.frequency.value = 320; g.gain.value = [.16, .08, .05][i];
    o.connect(f).connect(g).connect(ziel); o.start(); return o;
  });
  let n = 0, t = ac.currentTime + .1;
  const uhr = setInterval(() => {
    if (t < ac.currentTime) t = ac.currentTime + .05;
    for (; t < ac.currentTime + .35; t += schritt, n++) {
      const z = zupf[n % zupf.length], s = schlag[n % schlag.length], ruhig = (n / zupf.length | 0) % 4 == 3 && n % 2;
      if (z != '.' && !ruhig) saite(t, grund * 2 ** (MOLL[z] / 12) * (grund < 100 ? 2 : 1), .42, ziel);
      if (s == 'x') trommel(t, .5, 50, ziel); if (s == 'o') trommel(t, .22, 80, ziel); if (s == 'k') holz(t, 320, .16, ziel);
    }
  }, 100);
  return () => { clearInterval(uhr); bordun.forEach(o => o.stop()); };
}
}
