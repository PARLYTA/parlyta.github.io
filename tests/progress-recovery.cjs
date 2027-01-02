/* PARLYTA: regressione P01/P02. Eseguire con Node: node tests/progress-recovery.cjs
   Nessun server, dipendenza npm o dato personale; date e salvataggi sintetici.
   La parte DOM usa un doppio di test, non un browser reale. */
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const root = path.resolve(__dirname, '..');
const read = f => fs.readFileSync(path.join(root, f), 'utf8');
const copy = v => JSON.parse(JSON.stringify(v));
let total = 0;
function test(name, fn) {
  try { fn(); total++; }
  catch (err) { console.error('FAIL:', name, err.message); process.exitCode = 1; }
}
const files = ['data/config.js', 'data/answers.js', 'data/valid.js', 'data/themes.js', 'data/battute.js', 'data/defs.js', 'progress.js'];
const code = read('game.js').replace(/  init\(\);\s*\}\)\(\);\s*$/, ` window.__QA = {
  D, INF, META, SK, N_TODAY, ensureShapes, migrate, restoreFromHist, syncStored, staleCheck, save,
  settle, press, packProgress, mergeProgress, doImport, shareText, ctxP, buildH, wordOfDay, evaluate,
  fillEnd, updateOver, cardBlob, recoveredResult, attemptsUsed, evalMedals, medalRestore, enterInfinite, enterDaily,
  currentMode: function () { return MODE; },
  stubUi: function () { toast = function () {}; showDefs = function () {}; playMascot = function () {}; applyExternal = function () {}; hideAll = function () {}; switchBoard = function () {}; say = function () {}; },
}; })();`);
assert(code.includes('window.__QA ='));
function setup(seed = {}, iso = '2027-01-10T10:00:00Z', search = '') {
  class Clock extends Date {
    constructor(...args) { super(...(args.length ? args : [iso])); }
    static now() { return Date.parse(iso); }
  }
  const dom = new Map(), drawing = { texts: [], arcs: 0 };
  const ctx2d = new Proxy({
    fillText: (...args) => drawing.texts.push(args[0]),
    arc: () => drawing.arcs++,
    createRadialGradient: () => ({ addColorStop() {} }),
    measureText: text => ({ width: text.length * 20 })
  }, { get(t, k) { return k in t ? t[k] : () => {}; } });
  function el() {
    return { hidden: true, textContent: '', innerHTML: '', classList: { toggle() {}, add() {}, remove() {} },
      setAttribute() {}, getAttribute(k) { return k === 'data-theme' ? 'dark' : null; },
      appendChild() {}, remove() {}, style: { setProperty() {} }, getContext() { return ctx2d; },
      toBlob(cb) { cb({ type: 'image/png' }); }
    };
  }
  const get = id => { if (!dom.has(id)) dom.set(id, el()); return dom.get(id); };
  const context = {
    console, TextDecoder, Uint8Array, atob, Intl, Date: Clock, Math: Object.create(Math),
    location: { search, reload() {} },
    localStorage: { getItem: k => seed[k] ?? null, setItem: (k, v) => { seed[k] = String(v); }, removeItem: k => { delete seed[k]; } },
    setTimeout: () => 0, clearTimeout() {}, addEventListener() {},
    document: { documentElement: el(), body: el(), getElementById: get, createElement: el, querySelector: () => null },
    getComputedStyle: () => ({ getPropertyValue: () => '', fontFamily: 'sans-serif' }),
    Image: class { set src(s) { if (this.onload) this.onload(); } },
    FileReader: class { readAsText(f) { this.result = JSON.stringify(f.payload); this.onload(); } }
  };
  context.confirm = () => true; context.window = context; vm.createContext(context);
  for (const f of files) vm.runInContext(read(f), context, { filename: f });
  vm.runInContext(code, context, { filename: 'game.js' });
  const q = context.__QA, p = context.PARLYTA_PROG;
  q.stubUi(); q.ensureShapes(); q.restoreFromHist();
  return { q, p, seed, get, drawing, n: q.N_TODAY, w: q.D.state.word };
}
const a = setup(), p = a.p, ctx = a.q.ctxP(), n = a.n, w = a.w;
const g = ['carta', 'treno', 'caffè'].find(z => z !== w && ctx.valid(z));
assert(g);
const rows = k => k === 0 ? Array(6).fill(g) : [...Array(k - 1).fill(g), w];
const payload = (k, grid, v = 2, t) => v === 1 ?
  { app: 'parlyta', v: 1, ns: ctx.ns, hist: { [n]: k } } :
  { app: 'parlyta', v: 2, ns: ctx.ns, daily: { [n]: { k, r: grid ? rows(k) : null, ...(t === undefined ? {} : { t }) } } };
function empty() { return { H: p.emptyHistory(), today: { n, word: w, rows: [], status: 'playing', counted: false } }; }
function completed(L, k, hasGrid) {
  assert.equal(L.H.daily[n].k, k);
  assert.equal(L.today.status, k ? 'won' : 'lost');
  assert.equal(L.today.counted, true);
  assert.deepEqual(copy(L.H.daily[n].r), hasGrid ? rows(k) : null);
  assert.deepEqual(copy(L.today.rows), hasGrid ? rows(k) : []);
  assert.equal(L.today.recoveredK, hasGrid ? undefined : k);
}
const records = [];
for (let k = 0; k <= 6; k++) for (const grid of [false, true]) records.push({ k, grid });
for (const A of records) for (const B of records) test('merge commutativo ' + A.k + '/' + A.grid + ' e ' + B.k + '/' + B.grid, () => {
  const x = empty(), y = empty(), pa = payload(A.k, A.grid), pb = payload(B.k, B.grid);
  p.mergeInto(x, pa, ctx); p.mergeInto(x, pb, ctx);
  p.mergeInto(y, pb, ctx); p.mergeInto(y, pa, ctx);
  const k = A.k && B.k ? Math.min(A.k, B.k) : A.k || B.k;
  const has = (A.k === k && A.grid) || (B.k === k && B.grid);
  completed(x, k, has); completed(y, k, has);
  assert.deepEqual(copy(x), copy(y));
  assert.equal(p.mergeInto(x, pa, ctx).changed, 0);
  assert.equal(p.mergeInto(x, pb, ctx).changed, 0);
});
for (const k of [0,1,2,3,4,5,6]) test('backup v1 punteggio ' + k, () => {
  const L = empty(); L.today.rows = [g]; p.mergeInto(L, payload(k, false, 1), ctx);
  completed(L, k, false);
  assert.equal(p.mergeInto(L, payload(k, false, 1), ctx).changed, 0);
  const s = p.dailyStats(L.H.daily); assert.equal(s.played, 1); assert.equal(s.wins, k ? 1 : 0);
});
test('record locale migliore anche se oggi non ha griglia', () => {
  const L = empty(); L.H.daily[n] = { k: 1, r: null, t: 10 };
  L.today.rows = rows(2); L.today.status = 'won';
  p.mergeInto(L, payload(6, true), ctx); completed(L, 1, false);
  assert.equal(L.H.daily[n].t, 10);
});
test('griglia locale migliore dello storico, nessun minuto inventato', () => {
  const L = empty(); L.H.daily[n] = { k: 3, r: rows(3), t: 10 };
  L.today.rows = rows(1); L.today.status = 'won';
  p.mergeInto(L, payload(2, false), ctx); completed(L, 1, true);
  assert.equal(L.H.daily[n].t, undefined);
});
test('ora conservata per la stessa griglia', () => {
  const L = empty(); p.mergeInto(L, payload(3, true, 2, 45), ctx);
  p.mergeInto(L, payload(3, true), ctx); assert.equal(L.H.daily[n].t, 45);
});
test('un backup con griglia incompatibile non diventa un esito senza griglia', () => {
  const L = empty(); p.mergeInto(L, { ...payload(1, true), daily: { [n]: { k: 1, r: rows(2) } } }, ctx);
  assert.equal(L.today.status, 'playing'); assert.equal(L.H.daily[n], undefined);
});
function stateOk(a, k, has) {
  const T = a.q.D.state, H = a.q.buildH();
  completed({ today: T, H }, k, has);
  assert.equal(a.q.D.stats.played, 1);
  assert.equal(a.q.D.stats.wins, k ? 1 : 0);
  assert.equal(a.q.attemptsUsed(), k || 6);
}
function importFile(a, data) {
  a.q.doImport({ size: JSON.stringify(data).length, payload: data });
}
for (const k of [0,1,3,6]) test('import reale, ricarica, export e UI simulata: k=' + k, () => {
  const z = setup(); z.q.save();
  importFile(z, payload(k, false, 1)); stateOk(z, k, false);
  assert(z.seed[z.q.SK + 'backup2']);
  const b = setup(z.seed); stateOk(b, k, false);
  const xp = b.p.xpOf(b.q.buildH()).xp, medals = copy(b.q.META.medals);
  b.q.evalMedals(); b.q.press('a'); b.q.press('Invio');
  assert.equal(b.q.D.state.rows.length, 0);
  assert.equal(b.p.xpOf(b.q.buildH()).xp, xp);
  b.q.updateOver(); b.q.fillEnd();
  assert.equal(b.get('keyboard').hidden, true);
  assert.equal(b.get('over').hidden, false);
  assert.equal(b.get('recovered-note').hidden, false);
  assert.equal(b.get('end-recovered-note').hidden, false);
  assert.match(b.get('end-kicker').textContent, k ? new RegExp('Risolto in ' + k) : /Non risolto/);
  const share = b.q.shareText();
  assert(share.includes((k || 'X') + '/6')); assert(!share.includes(w)); assert(share.includes('Griglia originale non disponibile.'));
  b.q.cardBlob(blob => assert.equal(blob.type, 'image/png'));
  assert(b.drawing.texts.includes('Griglia originale non disponibile.'));
  assert.equal(b.drawing.arcs, 0);
  const ex = copy(b.q.packProgress()); assert.equal(ex.today, null); assert.equal(ex.daily[n].k, k); assert.equal(ex.daily[n].r, null);
  importFile(b, ex); stateOk(b, k, false); assert.equal(b.p.xpOf(b.q.buildH()).xp, xp);
  for (const m of Object.keys(medals)) assert.equal(b.q.META.medals[m], medals[m]);
  importFile(b, payload(k, true)); const c = setup(b.seed); stateOk(c, k, true);
  c.q.updateOver(); c.q.fillEnd(); assert.equal(c.get('end-recovered-note').hidden, true); assert.equal(c.get('recovered-note').hidden, true);
  assert.equal(c.q.recoveredResult(c.q.D.state), false);
  assert.equal(c.q.packProgress().today.r.length, k || 6);
  assert.equal(c.p.xpOf(c.q.buildH()).xp, xp);
});
test('due schede con esiti diversi, quello migliore senza griglia blocca la scheda vecchia', () => {
  const sh = {}, x = setup(sh), y = setup(sh);
  x.q.D.state.rows = rows(3); x.q.D.state.status = 'won'; x.q.settle(true); x.q.save();
  y.q.syncStored(); stateOk(y, 3, true);
  importFile(y, payload(1, false));
  assert(x.q.staleCheck()); stateOk(x, 1, false);
  x.q.save(); stateOk(setup(sh), 1, false);
  assert(!JSON.parse(sh[x.q.SK + 'stats']).g[n]);
});
test('giorni precedenti: una griglia peggiore viene separata quando arriva un punteggio migliore', () => {
  const z = setup(), old = n - 1, ow = z.q.wordOfDay(old), og = g === ow ? 'piano' : g;
  z.q.mergeProgress({ app:'parlyta', v:2, ns:ctx.ns, daily:{[old]:{k:2,r:[og,ow]}} });
  z.q.save();
  z.q.mergeProgress({ app:'parlyta', v:1, ns:ctx.ns, hist:{[old]:1} });
  z.q.save();
  const b = setup(z.seed); assert.equal(b.q.D.stats.hist[old],1); assert.equal(b.q.D.stats.g[old],undefined);
  assert.equal(b.q.packProgress().daily[old].r,null);
});
test('riga peggiore nel salvataggio locale: ripristino dello storico + copia di sicurezza', () => {
  const z = setup(); z.q.mergeProgress(payload(1,true)); z.q.save();
  const key = z.q.SK + 'state'; const st = JSON.parse(z.seed[key]); st.rows = rows(2); z.seed[key] = JSON.stringify(st);
  const b = setup(z.seed); stateOk(b,1,true); assert(b.seed[b.q.SK + 'backup4']);
});
test('marcatore di recupero rimasto senza storico dopo scrittura interrotta', () => {
  const z = setup(); z.q.mergeProgress(payload(3,false)); z.q.save();
  delete z.seed[z.q.SK+'stats']; stateOk(setup(z.seed),3,false);
});
test('il giorno seguente è giocabile; lo storico di ieri resta integro', () => {
  const z = setup(); z.q.mergeProgress(payload(4,false)); z.q.save();
  const b = setup(z.seed,'2027-01-11T10:00:00Z'); assert.equal(b.q.D.state.status,'playing');
  assert.equal(b.q.D.stats.hist[n],4); assert.equal(b.q.D.stats.g[n],undefined);
});
test('infinita sbloccata dopo recupero; ritorno alla giornaliera intatta', () => {
  const z = setup(); z.q.mergeProgress(payload(3,false)); z.q.save();
  z.q.enterInfinite(false); assert.equal(z.q.currentMode(),'inf'); assert(z.q.INF.state);
  z.q.enterDaily(); assert.equal(z.q.currentMode(),'daily'); stateOk(z,3,false);
});
test('solo today autentico, senza voce daily, conserva la griglia', () => {
  const L = empty(); p.mergeInto(L, {app:'parlyta',v:2,ns:ctx.ns,today:{n,w,r:rows(3),s:'won'}},ctx);
  completed(L,3,true);
});
test('recupero in anteprima pre-lancio senza contaminare il gioco ufficiale', () => {
  const z = setup({},'2026-12-30T10:00:00Z','?anteprima');
  const pn=z.n;
  z.q.mergeProgress({app:'parlyta',v:1,ns:'prova',hist:{[pn]:2}});
  z.q.save();
  assert.equal(z.q.D.state.recoveredK,2);
  assert.equal(z.q.packProgress().ns,'prova');
  assert(!('parlyta-v2:stats' in z.seed));
});
test('coppia di script cache incompatibile: prima si carica la nuova logica, niente scritture', () => {
  let requested, writes=0, message;
  const c={PARLYTA_PROG:{},localStorage:{setItem(){writes++;}},document:{createElement:()=>({}),head:{appendChild(s){requested=s;}},getElementById:()=>({set textContent(v){message=v;},setAttribute(){}})}};
  c.confirm=()=>true;c.window=c; vm.createContext(c); vm.runInContext(read('game.js'),c);
  assert.equal(writes,0); assert.match(requested.src,/progress\.js\?v=/);
  requested.onerror(); assert.match(message,/Ricarica la pagina/); assert.equal(writes,0);
});
console.log(total + ' test superati' + (process.exitCode ? ' (presenti errori)' : ''));
