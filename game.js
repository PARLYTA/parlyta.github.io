/* Parlyta — parola italiana del giorno. Nessun server: tutto gira nel browser. */
(function boot() {
  'use strict';

  /* Le due parti del salvataggio devono avere la stessa API. Se il browser ha ancora
     una vecchia pagina in cache, ritenta il caricamento senza toccare i progressi. */
  if (!window.PARLYTA_PROG || typeof window.PARLYTA_PROG.recoveredRecord !== 'function') {
    var ps = document.createElement('script');
    ps.src = 'progress.js?v=20270102-1';
    function unavailable() {
      var b = document.getElementById('board');
      if (b) { b.textContent = 'Aggiornamento non completato. Ricarica la pagina per giocare.'; b.setAttribute('role', 'status'); }
    }
    ps.onload = function () { if (window.PARLYTA_PROG && typeof window.PARLYTA_PROG.recoveredRecord === 'function') boot(); else unavailable(); };
    ps.onerror = unavailable; document.head.appendChild(ps); return;
  }

  var LEN = 5, TRIES = 6;
  var EPOCH = Date.UTC(2027, 0, 1); // giorno n° 1 = 1 gennaio 2027 (lancio)
  var KEY = 'parly-2026-lessico';
  var ACUTE = { 'é': 'è', 'á': 'à', 'í': 'ì', 'ó': 'ò', 'ú': 'ù' };
  var ACCENTS = ['à', 'è', 'ì', 'ò', 'ù'];
  // 4 file: le lettere accentate stanno in basso, a fianco del tasto Invio ('_' = spazio vuoto per centrare)
  var LAYOUT = [
    'q w e r t y u i o p'.split(' '),
    'a s d f g h j k l'.split(' '),
    ['Invio'].concat('z x c v b n m'.split(' ')).concat(['Canc']),
    ACCENTS
  ];

  /* ---------- utilità ---------- */
  var $ = function (id) { return document.getElementById(id); };
  function store(k, v) {
    try {
      if (v === undefined) { var s = localStorage.getItem(k); return s ? JSON.parse(s) : null; }
      localStorage.setItem(k, JSON.stringify(v));
    } catch (e) { return null; }
  }
  var SND = window.PSND || (function () { var o = {}; ['enable', 'unlock', 'hold', 'key', 'del', 'nope', 'tile', 'near', 'win', 'lose', 'chime', 'rain', 'heart', 'fire'].forEach(function (n) { o[n] = function () { }; }); return o; })();
  var INF_SVG = '<svg class="inf" viewBox="0 0 32 16" aria-hidden="true" focusable="false"><path d="M16 8C13 3 9 2.5 6.5 3.5C3.5 4.7 3 11 6.5 12.5C9 13.5 13 13 16 8C19 3 23 2.5 25.5 3.5C28.5 4.7 29 11 25.5 12.5C23 13.5 19 13 16 8Z" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  function chars(s) { return Array.prototype.slice.call(s); }
  function reducedOf(a) {   // animazioni: 'on' (predefinito) | 'auto' (segue il sistema) | 'off'
    if (a === 'off') return true;
    return a === 'auto' && !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  }
  function reduced() { return reducedOf((settings && settings.anim) || 'on'); }
  function vibeOn() { return !(settings && settings.vibe === false); }      // vibrazioni: impostazione propria, indipendente dalle animazioni (predefinito: accese)

  /* ---------- dati ---------- */
  function decodeAnswers() {
    var bin = atob(window.PARLYTA_ANS), bytes = new Uint8Array(bin.length);
    for (var i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i) ^ KEY.charCodeAt(i % KEY.length);
    var cs = chars(new TextDecoder('utf-8').decode(bytes)), out = [];
    for (var j = 0; j + LEN <= cs.length; j += LEN) out.push(cs.slice(j, j + LEN).join(''));
    return out;
  }
  var ANS = decodeAnswers();
  var VALID = {};
  window.PARLYTA_VALID.split(' ').forEach(function (w) { VALID[w] = 1; });

  /* ---------- giorno e parola (senza il problema dell'ora legale) ---------- */
  function dayNumber(y, m, d) { return Math.round((Date.UTC(y, m, d) - EPOCH) / 864e5) + 1; }

  function easter(y) { // Pasqua, calendario gregoriano → [mese 0-11, giorno]
    var a = y % 19, b = Math.floor(y / 100), c = y % 100, d = Math.floor(b / 4), e = b % 4,
      f = Math.floor((b + 8) / 25), g = Math.floor((b - f + 1) / 3), h = (19 * a + b - d - g + 15) % 30,
      i = Math.floor(c / 4), k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7,
      m = Math.floor((a + 11 * h + 22 * l) / 451), mo = Math.floor((h + l - 7 * m + 114) / 31),
      da = ((h + l - 7 * m + 114) % 31) + 1;
    return [mo - 1, da];
  }
  function themeFor(y, m, d) {
    var T = window.PARLYTA_THEMES, key = ('0' + (m + 1)).slice(-2) + '-' + ('0' + d).slice(-2);
    if (T.fixed[key]) return T.fixed[key];
    var em = easter(y), e = Date.UTC(y, em[0], em[1]), t = Date.UTC(y, m, d);
    for (var i = 0; i < T.easter.length; i++) if (e + T.easter[i][0] * 864e5 === t) return [T.easter[i][1], T.easter[i][2]];
    if (m === 4) { // seconda domenica di maggio
      var first = new Date(Date.UTC(y, 4, 1)).getUTCDay();
      if (d === 1 + ((7 - first) % 7) + 7) return T.mamma;
    }
    return null;
  }
  // Finito il giro delle parole, l'ordine viene rimescolato (un ordine nuovo per ogni giro)
  function mulberry32(a) {
    return function () {
      a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  var orders = {};
  function orderFor(c) {
    if (c === 0) return ANS;
    if (orders[c]) return orders[c];
    var s = 2166136261, str = 'parlyta-giro:' + c;
    for (var i = 0; i < str.length; i++) { s ^= str.charCodeAt(i); s = Math.imul(s, 16777619); }
    var rnd = mulberry32(s >>> 0), a = ANS.slice();
    for (var j = a.length - 1; j > 0; j--) { var k = Math.floor(rnd() * (j + 1)), x = a[j]; a[j] = a[k]; a[k] = x; }
    return (orders[c] = a);
  }
  function solutionFor(y, m, d) {
    var t = themeFor(y, m, d);
    if (t) return { word: t[0] };
    var n = dayNumber(y, m, d), N = ANS.length;
    return { word: orderFor(Math.floor((n - 1) / N))[(((n - 1) % N) + N) % N] };
  }
  /* il giorno di gioco cambia a mezzanotte del fuso ufficiale (config: Europe/Rome), ovunque sia il dispositivo */
  var TZF = null;
  try { var TZN = window.PARLYTA_CFG && window.PARLYTA_CFG.tz; if (TZN && window.Intl && Intl.DateTimeFormat) TZF = new Intl.DateTimeFormat('en-CA', { timeZone: TZN, hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit' }); } catch (e) { TZF = null; }
  function zparts(ts) {        // [anno, mese 0-11, giorno, ore, minuti, secondi] nel fuso ufficiale
    if (TZF) { var o = {}; TZF.formatToParts(new Date(ts)).forEach(function (q) { o[q.type] = q.value; }); return [+o.year, +o.month - 1, +o.day, (+o.hour) % 24, +o.minute, +o.second]; }
    var d = new Date(ts); return [d.getFullYear(), d.getMonth(), d.getDate(), d.getHours(), d.getMinutes(), d.getSeconds()];
  }
  function zoneMidnight(y, m, d) {   // istante (ms) in cui, nel fuso ufficiale, comincia il giorno y-m-d
    if (!TZF) return new Date(y, m, d).getTime();
    var guess = Date.UTC(y, m, d), off = function (ts) { var q = zparts(ts); return Date.UTC(q[0], q[1], q[2], q[3], q[4], q[5]) - Math.floor(ts / 1000) * 1000; };
    var t = guess - off(guess); return guess - off(t);
  }
  // anteprima: ogni "nuova partita di prova" sposta la data indietro di un giorno (solo con ?anteprima prima del lancio)
  var TOFF = 0;
  try {
    var rd = zparts(Date.now());
    if (/[?&]anteprima(&|=|$)/.test(location.search) && dayNumber(rd[0], rd[1], rd[2]) < 1) TOFF = Math.max(0, parseInt(localStorage.getItem('parlyta-prova:off'), 10) || 0);
  } catch (e) { }
  function nowMinute() { var q = zparts(Date.now() - TOFF * 864e5); return q[3] * 60 + q[4]; }
  function nowParts() { var q = zparts(Date.now() - TOFF * 864e5); return [q[0], q[1], q[2]]; }
  function isoToday() { var q = zparts(Date.now() - TOFF * 864e5); return q[0] + '-' + ('0' + (q[1] + 1)).slice(-2) + '-' + ('0' + q[2]).slice(-2); }

  var P = nowParts();
  var N_TODAY = dayNumber(P[0], P[1], P[2]);
  var SOL = solutionFor(P[0], P[1], P[2]);
  // prima del lancio il gioco è chiuso; con ?anteprima si può provare, ma niente conta
  var PRELAUNCH = N_TODAY < 1;
  var TEST = PRELAUNCH && /[?&]anteprima(&|=|$)/.test(location.search);
  var LOCKED = PRELAUNCH && !TEST;
  var SK = TEST ? 'parlyta-prova:' : 'parlyta-v2:'; // partita e statistiche (le impostazioni sono a parte)

  /* ---------- valutazione ---------- */
  function evaluate(guess, answer) {
    var g = chars(guess), a = chars(answer), res = ['a', 'a', 'a', 'a', 'a'], left = {}, i;
    for (i = 0; i < LEN; i++) { if (g[i] === a[i]) res[i] = 'c'; else left[a[i]] = (left[a[i]] || 0) + 1; }
    for (i = 0; i < LEN; i++) { if (res[i] !== 'c' && left[g[i]] > 0) { res[i] = 'p'; left[g[i]]--; } }
    return res;
  }
  var CLS = { c: 'correct', p: 'present', a: 'absent', x: 'half' };
  /* accento: la vocale senza accento, provata dove la soluzione ha la stessa vocale accentata, e' "mezza giusta" (stato 'x',
     solo nell'aspetto: per punteggio, tensione, medaglie e reazioni resta una lettera assente) */
  var ACCM = { a: ['à'], e: ['è', 'é'], i: ['ì', 'í'], o: ['ò', 'ó'], u: ['ù', 'ú'] };
  function accentView(ev, guess, word) {
    if (!flag('accentHalf')) return ev;
    var g = chars(guess), a = chars(word || SOL.word), left = {}, out = ev.slice(), i, k;
    for (i = 0; i < LEN; i++) if (g[i] !== a[i]) left[a[i]] = (left[a[i]] || 0) + 1;
    for (i = 0; i < LEN; i++) if (ev[i] === 'p') left[g[i]]--;
    // Prima la sede esatta: anche se la vocale liscia risultava gialla per una seconda
    // occorrenza senza accento altrove, la tessera deve segnalare l'accento mancante.
    // La valutazione effettiva (ev) non cambia mai.
    var displaced = [];
    for (i = 0; i < LEN; i++) {
      var vs = ACCM[g[i]];
      if (ev[i] === 'c' || !vs || vs.indexOf(a[i]) < 0 || !(left[a[i]] > 0)) continue;
      if (out[i] === 'p') displaced.push(g[i]);
      out[i] = 'x'; left[a[i]]--;
    }
    // Se c'e' un'altra occorrenza libera della vocale liscia, conserva anche la
    // presenza normale su quella tessera. Non aggiungere mai un giallo in piu'.
    displaced.forEach(function (ch) {
      for (var j = 0; j < LEN; j++) if (g[j] === ch && out[j] === 'a') { out[j] = 'p'; break; }
    });
    // Altrove l'aiuto usa soltanto tessere assenti: un giallo normale ha priorita'.
    for (i = 0; i < LEN; i++) {
      var vs = ACCM[g[i]]; if (out[i] !== 'a' || !vs) continue;
      for (k = 0; k < vs.length; k++) {
        if ((left[vs[k]] || 0) > 0) { out[i] = 'x'; left[vs[k]]--; break; }
      }
    }
    return out;
  }
  var baseState = function (e) { return e === 'x' ? 'p' : e; };
  var plainState = function (e) { return e === 'x' ? 'a' : e; };      // suono e reazione della mascotte: la mezza tessera conta come assente
  /* partita coerente con la parola: vittoria alla prima riga giusta (dopo non si gioca piu'), sconfitta a sei righe sbagliate.
     Ripara gli stati lasciati da una ricarica durante la rivelazione (versioni precedenti); copia di sicurezza prima di toccare */
  function reconcile(st) {
    if (!st || !Array.isArray(st.rows) || typeof st.word !== 'string') return st;
    var i = st.rows.indexOf(st.word), want = null, rows = st.rows;
    if (i >= 0) { want = 'won'; rows = rows.slice(0, i + 1); }
    else if (rows.length >= TRIES) { want = 'lost'; rows = rows.slice(0, TRIES); }
    if (!want || (st.status === want && rows.length === st.rows.length)) return st;
    try { if (localStorage.getItem(SK + 'backup3') === null) localStorage.setItem(SK + 'backup3', JSON.stringify({ at: new Date().toISOString(), state: st })); } catch (e) { }
    if (rows.length !== st.rows.length || (st.status !== 'playing' && st.status !== want)) st.counted = false;      // da registrare di nuovo con l'esito giusto
    st.rows = rows; st.status = want;
    return st;
  }

  /* ---------- stato ---------- */
  var settings = store('parlyta:settings');
  if (!settings || typeof settings !== 'object' || Array.isArray(settings)) settings = {};
  if (settings.theme === undefined && settings.dark !== undefined) settings.theme = settings.dark ? 'dark' : 'light';
  if (settings.vibe === undefined) {      // prima le vibrazioni dipendevano dalle animazioni: chi le aveva spente (o era in Zen) le ritrova spente, da ora per scelta propria
    var zpv = settings.zenPrev && typeof settings.zenPrev === 'object' ? settings.zenPrev : null;
    if (zpv && 'anim' in zpv) { settings.vibe = false; if (!('vibe' in zpv)) zpv.vibe = !reducedOf(zpv.anim); }      // in Zen da prima: tornando a «Originale» tornano come erano
    else if (reduced()) settings.vibe = false;
  }
  var state = store(SK + 'state');
  if (!state || state.n !== N_TODAY || state.word !== SOL.word) state = { n: N_TODAY, word: SOL.word, rows: [], status: 'playing', counted: false };
  else if (!Array.isArray(state.rows)) state.rows = [];
  reconcile(state);
  var stats = store(SK + 'stats') || { played: 0, wins: 0, streak: 0, max: 0, lastWin: 0, dist: [0, 0, 0, 0, 0, 0] };
  if (!stats.hist || typeof stats.hist !== 'object') stats.hist = {};   // giorno -> tentativi usati (1..6), 0 = persa
  function recompute(st) {
    var days = Object.keys(st.hist).map(Number).sort(function (a, b) { return a - b; });
    st.played = 0; st.wins = 0; st.streak = 0; st.max = 0; st.lastWin = 0; st.dist = [0, 0, 0, 0, 0, 0];
    days.forEach(function (n) {
      var r = st.hist[n]; st.played++;
      if (r > 0) { st.wins++; st.dist[r - 1]++; st.streak = (st.lastWin === n - 1) ? st.streak + 1 : 1; st.lastWin = n; if (st.streak > st.max) st.max = st.streak; }
      else st.streak = 0;
    });
  }
  var cur = [], draftTimer = null, draftPending = null, draftOwner = null;
  function draftIdentity() { return [MODE, state.n, state.id || '', state.word, state.rows.join(',')].join('|'); }
  function draftSlot() { return SK + 'draft:' + MODE; }
  // Il diario della singola scheda è immediato e minuscolo: non dipende da pagehide,
  // che durante un refresh molto rapido non sempre viene eseguito. La copia locale
  // condivisa resta differita, così non blocca la digitazione con operazioni più grandi.
  function readDraftSession(k) {
    try { var raw = sessionStorage.getItem(k); return raw ? JSON.parse(raw) : null; } catch (e) { return null; }
  }
  function validDraft(d, identity) {
    return d && d.identity === identity && typeof d.text === 'string' && /^[a-zàèìòù]{0,5}$/.test(d.text);
  }
  function draftTime(d) { return d && typeof d.at === 'number' && isFinite(d.at) ? d.at : 0; }
  function flushDraft() {
    clearTimeout(draftTimer); draftTimer = null;
    var d = draftPending; draftPending = null;
    if (!d || LOCKED || (d.mode === 'daily' && !TEST && dayStale())) return;
    // Un'altra scheda puo' avere gia' avanzato la partita: non sovrascrivere la sua bozza.
    var obj = store(SK + (d.mode === 'daily' ? 'state' : 'inf'));
    var st = d.mode === 'daily' ? obj : obj && obj.state;
    if (st && (!Array.isArray(st.rows) || st.status !== 'playing' || [d.mode, st.n, st.id || '', st.word, st.rows.join(',')].join('|') !== d.identity)) return;
    var k = SK + 'draft:' + d.mode, prev = store(k);
    if (validDraft(prev, d.identity) && draftTime(prev) > d.at) return;
    store(k, { identity: d.identity, text: d.text, at: d.at });
  }
  function queueDraft() {
    if (LOCKED || state.status !== 'playing') return;
    draftOwner = draftIdentity();
    draftPending = { mode: MODE, identity: draftOwner, text: cur.join(''), at: Date.now() };
    clearTimeout(draftTimer);
    try {
      sessionStorage.setItem(draftSlot(), JSON.stringify(draftPending));
      draftTimer = setTimeout(flushDraft, 120);
    } catch (e) {
      // Storage di sessione bloccato: tenta direttamente la piccola copia locale.
      flushDraft();
    }
  }
  function restoreDraft() {
    draftOwner = draftIdentity();
    if (LOCKED || state.status !== 'playing') return;
    var k = draftSlot(), d = store(k), own = readDraftSession(k);
    if (!validDraft(d, draftOwner)) d = null;
    if (validDraft(own, draftOwner) && (!d || draftTime(own) >= draftTime(d))) d = own;
    if (d) {
      cur = chars(d.text); paintRow(state.rows.length, cur); markCursor();
    }
  }
  var busy = false;
  var keyState = {};
  var rowEls = [], keyEls = {}, heatEls = [], cursorTile = null, enterKey = null;

  /* modalità infinita: dopo la parola del giorno si può continuare con parole a caso.
     Ordine proprio di ogni dispositivo (seme casuale), senza le parole dei prossimi 400 giorni. Statistiche a parte. */
  var D = { state: state, stats: stats, sol: SOL };          // partita del giorno: resta qui mentre si gioca all'infinito
  var MODE = 'daily', dateChanged = false;
  var INF = store(SK + 'inf');
  if (!INF || !INF.seed) INF = { seed: (Math.random() * 4294967296) >>> 0, i: 0, k: 0, state: null, stats: { played: 0, wins: 0, streak: 0, max: 0, dist: [0, 0, 0, 0, 0, 0] } };
  if (INF.state) reconcile(INF.state);
  /* ---------- progressi: storico canonico, migrazione, XP, livelli, medaglie (logica in progress.js, configurazione in data/config.js) ---------- */
  var PG = window.PARLYTA_PROG || null, XCFG = window.PARLYTA_CFG || { flags: {} };
  function on(f) { return !!PG && !!(XCFG.flags && XCFG.flags[f]); }
  function flag(f) { return !(XCFG.flags && XCFG.flags[f] === false); }        // interruttori attivi di default (si spengono con false)
  function newId() {            // ID univoco di ogni partita infinita: ora in base 36 (ordina nel tempo) + casuale
    var t = Date.now().toString(36); while (t.length < 8) t = '0' + t;
    var r = ''; for (var i = 0; i < 6; i++) r += Math.floor(Math.random() * 36).toString(36);
    return t + r;
  }
  var META = store(SK + 'meta');       // medaglie sbloccate (permanenti) e contatori degli obiettivi segreti
  if (!META || typeof META !== 'object' || typeof META.medals !== 'object' || META.medals === null) META = { v: 2, medals: {}, counters: { mad: 0, idle: 0, wall: 0, quip: 0 } };
  if (!META.counters || typeof META.counters !== 'object') META.counters = { mad: 0, idle: 0, wall: 0, quip: 0 };
  /* migrazione non distruttiva: prima copia di sicurezza del testo originale, poi si AGGIUNGE soltanto (nessun campo vecchio viene tolto) */
  function migrate() {
    if (LOCKED) return;
    var sc = store(SK + 'schema');
    if (sc && sc >= 2) return;
    try {
      var raw = {}; ['state', 'stats', 'inf'].forEach(function (k) { var v = localStorage.getItem(SK + k); if (v !== null) raw[k] = v; });
      if (Object.keys(raw).length && localStorage.getItem(SK + 'backup1') === null) localStorage.setItem(SK + 'backup1', JSON.stringify({ at: new Date().toISOString(), raw: raw }));
    } catch (e) { }
    if (!stats.g || typeof stats.g !== 'object') stats.g = {};          // griglie dei giorni conclusi (solo da ora in poi)
    if (!stats.t || typeof stats.t !== 'object') stats.t = {};          // minuto del giorno in cui e' finita ogni partita (medaglie dell'ora)
    if (!INF.games || typeof INF.games !== 'object') {
      INF.games = {};
      // le partite infinite vecchie esistono solo come contatori: restano a parte, senza inventare partite singole
      INF.legacy = INF.stats && INF.stats.played > 0 ? { played: INF.stats.played, wins: INF.stats.wins, max: INF.stats.max || 0, dist: INF.stats.dist.slice() } : null;
    }
    if (INF.state && !INF.state.id) INF.state.id = newId();
    store(SK + 'stats', stats); store(SK + 'inf', INF); store(SK + 'schema', 2);
  }
  function ensureShapes() {
    if (!D.stats.g || typeof D.stats.g !== 'object') D.stats.g = {};      // sempre le statistiche della parola del giorno (stats puo' essere quella dell'infinita)
    if (!D.stats.t || typeof D.stats.t !== 'object') D.stats.t = {};
    if (!INF.games || typeof INF.games !== 'object') INF.games = {};
    if (INF.legacy === undefined) INF.legacy = null;
  }
  function copyObj(o) { return JSON.parse(JSON.stringify(o || {})); }
  /* giorni diversi: una scheda rimasta aperta dal giorno prima non deve mai rimpiazzare la partita del giorno nuovo */
  function dayStale() { var q = nowParts(); return q[0] !== P[0] || q[1] !== P[1] || q[2] !== P[2]; }
  function curDay() { var q = nowParts(); return dayNumber(q[0], q[1], q[2]); }      // il giorno di adesso (N_TODAY e' quello di quando la scheda e' stata aperta)
  function stateWritable(st) {           // la chiave della partita del giorno si scrive solo se questa scheda e' ancora nel giorno giusto e nessuna scheda piu' nuova l'ha gia' sostituita
    if (TEST || LOCKED) return true;
    if (dayStale()) return false;
    var cur = store(SK + 'state');
    return !(cur && typeof cur.n === 'number' && cur.n > st.n);
  }
  function historyRecord(n, word) {
    var g = (D.stats.g || {})[n];
    return PG.dailyRecord(D.stats.hist[n], g, (D.stats.t || {})[n], word || (Array.isArray(g) ? wordOfDay(+n) : ''));
  }
  function backupRecovery() {      // conserva lo stato originale se si ripara un disallineamento
    try {
      if (localStorage.getItem(SK + 'backup4') !== null) return;
      var raw = {}; ['state', 'stats'].forEach(function (k) { var v = localStorage.getItem(SK + k); if (v !== null) raw[k] = v; });
      if (Object.keys(raw).length) localStorage.setItem(SK + 'backup4', JSON.stringify({ at: new Date().toISOString(), raw: raw }));
    } catch (e) { }
  }
  function setHistoryRecord(n, rec) {
    D.stats.hist[n] = rec.k;
    if (rec.r) D.stats.g[n] = rec.r.slice(); else delete D.stats.g[n];
    if (rec.t !== undefined) D.stats.t[n] = rec.t; else delete D.stats.t[n];
  }
  function restoreFromHist() {
    if (!PG) return false;
    ensureShapes();
    var T = D.state, n = T.n, hist = historyRecord(n, T.word), recovered = PG.recoveredRecord(T), local = PG.todayRecord(T) || recovered;
    if (!hist && !recovered) { if (T.status !== 'playing') T.counted = false; return false; }
    var best = local && PG.recCmp(local, hist) > 0 ? local : hist;
    var same = T.status === (best.k > 0 ? 'won' : 'lost') && T.rows.join(',') === (best.r || []).join(',') && T.recoveredK === (best.r ? undefined : best.k);
    var repairHist = PG.recCmp(best, hist) !== 0 || (!best.r && D.stats.g[n] !== undefined);
    if (!same || repairHist) backupRecovery();
    if (repairHist) setHistoryRecord(n, best);
    var changed = PG.applyDailyResult(T, best);
    if (changed || repairHist) recompute(D.stats);
    return changed;
  }
  function recoveredResult(st) { return !!(PG && PG.recoveredRecord(st)); }
  function attemptsUsed() { return recoveredResult(state) ? (state.recoveredK || TRIES) : state.rows.length; }
  function wordOfDay(n) { var dt = new Date(EPOCH + (n - 1) * 864e5); return solutionFor(dt.getUTCFullYear(), dt.getUTCMonth(), dt.getUTCDate()).word; }
  function ctxP() { return { epoch: EPOCH, wordOf: wordOfDay, evaluate: evaluate, today: N_TODAY, todayDone: D.state.status !== 'playing', ns: TEST ? 'prova' : 'v2', nowIso: isoToday(), valid: function (w) { return !!VALID[w]; } }; }
  function buildH(deep) {       // storico canonico ricostruito dal salvataggio
    var H = PG.emptyHistory(), hist = D.stats.hist || {};
    Object.keys(hist).forEach(function (n) { var rec = historyRecord(n); if (rec) H.daily[n] = rec; });
    H.inf = deep ? copyObj(INF.games) : (INF.games || {});
    H.infLegacy = INF.legacy ? copyObj(INF.legacy) : null;
    H.medals = deep ? copyObj(META.medals) : META.medals;
    H.counters = deep ? copyObj(META.counters) : META.counters;
    return H;
  }
  function refreshInf() {       // statistiche infinita = storico delle partite + contatori vecchi (in place: `stats` puo' essere INF.stats)
    var s = PG.infStats(buildH());
    Object.keys(s).forEach(function (k) { INF.stats[k] = s[k]; });
  }
  function evalMedals() {       // rivaluta e sblocca (una sola volta); restituisce gli ID nuovi
    if (!on('medals')) return [];
    var ms = PG.medalStatus(buildH(), ctxP()), d = isoToday();
    ms.newly.forEach(function (id) { META.medals[id] = d; });
    if (ms.newly.length) putMeta();
    return ms.newly;
  }
  function medalRestore() {     /* Le medaglie sono PERMANENTI: qui (e altrove) non se ne toglie nessuna.
       Una sola volta rimette quelle tolte dalla pulizia della build del 1 gennaio (salvata in `backup_medaglie`): unione con la data piu' vecchia, solo ID e date valide,
       senza avvisi, senza XP. Il backup non si tocca. La versione del salvataggio passa a 4 solo dopo che l'unione e' riuscita. */
    if (LOCKED || !on('medals')) return;
    var v = META.v || 0;
    if (v >= 4) return;
    if (v === 3) {      // stato lasciato dalla build con la pulizia: solo li' puo' esserci un backup da recuperare
      var bk = null;
      try { var raw = localStorage.getItem(SK + 'backup_medaglie'); bk = raw ? JSON.parse(raw) : null; } catch (e) { return; }      // backup illeggibile: si riprova al prossimo avvio, niente e' perso
      var src = bk && typeof bk === 'object' && bk.medals && typeof bk.medals === 'object' ? bk.medals : null, back = 0;
      if (src) Object.keys(src).forEach(function (id) {
        var d = src[id];
        if (!medalById(id) || typeof d !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(d) || isNaN(Date.parse(d + 'T12:00:00Z'))) return;
        if (!META.medals[id]) back++;
        if (!META.medals[id] || d < META.medals[id]) META.medals[id] = d;
      });
      if (back) store(SK + 'meta', META);      // subito nel salvataggio, prima dell'unione con le altre schede
    }
    META.v = 4; putMeta();
  }
  function xpNow() { return on('xp') ? PG.xpOf(buildH()).xp : 0; }
  function medalLines(ids) {     // righe dell'avviso per le medaglie appena sbloccate (al massimo due nomi, poi "altre N")
    var L = [], m;
    ids.slice(0, 2).forEach(function (id) { m = medalById(id); if (m) L.push('Medaglia sbloccata: ' + m.icon + ' ' + m.name); });
    if (ids.length > 2) L.push('… e altre ' + (ids.length - 2) + ' medaglie');
    return L;
  }
  function bumpCounter(key) {    // contatori delle reazioni del peperoncino (obiettivi segreti): conta, salva, sblocca
    if (!on('medals') || !PG) return;
    META.counters[key] = (META.counters[key] || 0) + 1; putMeta();
    var ids = evalMedals(); if (ids.length) setTimeout(function () { SND.chime(); toastLines(medalLines(ids), 3200); }, 600);
  }
  window.__parlytaBump = function (k) { bumpCounter(k); };
  function medalById(id) { for (var i = 0; i < PG.MEDALS.length; i++) if (PG.MEDALS[i].id === id) return PG.MEDALS[i]; return null; }

  var infOrder = null;
  function infList() {
    if (infOrder) return infOrder;
    var rnd = mulberry32(INF.seed), a = ANS.slice();
    for (var j = a.length - 1; j > 0; j--) { var k = Math.floor(rnd() * (j + 1)), x = a[j]; a[j] = a[k]; a[k] = x; }
    return (infOrder = a);
  }
  function soonWords() {   // parole del giorno dei prossimi 400 giorni (non si regalano in anticipo)
    var d0 = Date.UTC(P[0], P[1], P[2]) + Math.max(0, 1 - N_TODAY) * 864e5, skip = {};
    for (var k = 0; k < 400; k++) { var dt = new Date(d0 + k * 864e5); skip[solutionFor(dt.getUTCFullYear(), dt.getUTCMonth(), dt.getUTCDate()).word] = 1; }
    return skip;
  }
  function newInfWord() {
    var order = infList(), skip = soonWords();
    if (INF.state) INF.i++;
    var guard = 0; while (skip[order[INF.i % order.length]] && guard++ < order.length) INF.i++;
    INF.k = (INF.k || 0) + 1;
    INF.state = { n: INF.k, word: order[INF.i % order.length], rows: [], status: 'playing', counted: false, id: newId() };
    store(SK + 'inf', INF);
  }

  /* ---------- piu' schede dello stesso browser ----------
     Prima di scrivere si rilegge il salvataggio e lo si unisce a cio' che c'e' in memoria con le stesse regole dell'importazione
     (risultato migliore del giorno, partite infinite per ID, medaglia piu' antica, contatore piu' alto): una scheda rimasta indietro
     non cancella mai i progressi fatti in un'altra. Se cambia la partita che si sta guardando, la scheda si aggiorna. */
  var extDirty = false;
  function sigVis() { return MODE + '|' + state.word + '|' + state.status + '|' + state.rows.join(',') + '|' + state.recoveredK; }
  function adoptToday(dst, src) { dst.rows = src.rows.slice(); dst.status = src.status; dst.counted = !!src.counted; delete dst.recoveredK; }
  function todayBetter(a, b) {
    var ra = PG.recoveredRecord(a), rb = PG.recoveredRecord(b);
    if (ra || rb) return PG.recCmp(ra || PG.todayRecord(a), rb || PG.todayRecord(b)) > 0;
    return PG.todayCmp({ s: a.status, rows: a.rows }, { s: b.status, rows: b.rows }) > 0; }
  function goodToday(t) { return !!t && typeof t.word === 'string' && Array.isArray(t.rows) && PG.todayOk({ n: t.n, w: t.word, r: t.rows, s: t.status }, t.word, t.n); }
  function syncStored() {       // vero se la partita visibile e' cambiata
    if (LOCKED || !PG) return false;
    var before = sigVis(), chInf = false, i, maxN = Math.max(N_TODAY, curDay()) + 1;      // una scheda rimasta aperta piu' giorni non deve scartare i giorni giocati altrove
    ensureShapes();
    /* 1. storico del giorno: per ogni giorno il record migliore */
    var ss = store(SK + 'stats');
    if (ss && ss.hist && typeof ss.hist === 'object') {
      var sg = ss.g && typeof ss.g === 'object' ? ss.g : {}, stt = ss.t && typeof ss.t === 'object' ? ss.t : {}, chD = false;
      Object.keys(ss.hist).forEach(function (key) {
        var n = +key, k = ss.hist[key];
        if (!(n >= -100000 && n <= maxN) || n !== Math.floor(n) || typeof k !== 'number' || k < 0 || k > TRIES || k !== Math.floor(k)) return;
        var rec = PG.dailyRecord(k, sg[key], stt[key], Array.isArray(sg[key]) ? wordOfDay(n) : '');
        var m = historyRecord(n);
        if (!m || PG.recCmp(rec, m) > 0) { if (D.stats.g[key] && !rec.r) backupRecovery(); setHistoryRecord(key, rec); chD = true; }
        else if (!m.r && D.stats.g[key] !== undefined) { backupRecovery(); delete D.stats.g[key]; }
      });
      if (chD) recompute(D.stats);
    }
    /* 2. partita di oggi (parola del giorno) */
    var st = store(SK + 'state');
    if (st && st.n === D.state.n && st.word === D.state.word && Array.isArray(st.rows)) {
      reconcile(st);
      if ((goodToday(st) || PG.recoveredRecord(st)) && todayBetter(st, D.state)) { adoptToday(D.state, st); if (PG.recoveredRecord(st)) D.state.recoveredK = st.recoveredK; }
    }
    restoreFromHist();
    /* 3. modalita' infinita: partite per ID, contatori vecchi, cursore, partita in corso */
    var si = store(SK + 'inf');
    if (si && typeof si === 'object') {
      if (si.games && typeof si.games === 'object') Object.keys(si.games).forEach(function (id) {
        var g = si.games[id];
        if (!g || typeof g !== 'object' || g.id !== id || typeof g.w !== 'string' || typeof g.d !== 'string' || typeof g.k !== 'number' || g.k < 0 || g.k > TRIES || !PG.gridOk(g.r, g.w, g.k)) return;
        if (!INF.games[id] || PG.recCmp(g, INF.games[id]) > 0) { INF.games[id] = g; chInf = true; }
      });
      if (si.legacy && typeof si.legacy === 'object' && (!INF.legacy || si.legacy.played > INF.legacy.played)) { INF.legacy = si.legacy; chInf = true; }
      var sk = si.k || 0, mk = INF.k || 0;
      if (si.seed && sk > mk && si.state) { INF.seed = si.seed; INF.i = si.i || 0; INF.k = sk; infOrder = null; reconcile(si.state); INF.state = si.state; chInf = true; }      // un'altra scheda e' andata avanti
      else if (si.state && INF.state && si.state.id === INF.state.id && si.seed === INF.seed) {
        reconcile(si.state);
        if (goodToday({ n: si.state.n, word: si.state.word, rows: si.state.rows, status: si.state.status }) && todayBetter(si.state, INF.state)) { adoptToday(INF.state, si.state); chInf = true; }
      }
      if (INF.state && INF.state.status !== 'playing' && INF.state.id) INF.state.counted = !!INF.games[INF.state.id];
      if (MODE === 'inf') { state = INF.state; stats = INF.stats; SOL = { word: state.word }; }
    }
    if (chInf) refreshInf();
    /* 4. medaglie (la piu' antica) e contatori (il piu' alto) */
    var sm = store(SK + 'meta');
    if (sm && typeof sm === 'object') {
      if (sm.medals && typeof sm.medals === 'object') Object.keys(sm.medals).forEach(function (id) { if (medalById(id) && typeof sm.medals[id] === 'string' && (!META.medals[id] || sm.medals[id] < META.medals[id])) META.medals[id] = sm.medals[id]; });
      if (sm.counters && typeof sm.counters === 'object') PG.COUNTER_KEYS.forEach(function (k) { if (typeof sm.counters[k] === 'number' && sm.counters[k] > (META.counters[k] || 0)) META.counters[k] = sm.counters[k]; });
    }
    return sigVis() !== before;
  }
  function flushExt() { if (extDirty && !busy) { extDirty = false; applyExternal(); } }
  function staleCheck() {      // prima di inviare una riga: un'altra scheda e' gia' andata avanti? Allora ci si aggiorna e la riga non parte
    if (LOCKED || !PG) return false;
    if (MODE === 'daily' && dayStale()) { location.reload(); return true; }       // e' cambiato il giorno: la riga non parte, si riparte dalla partita di oggi
    if (syncStored()) extDirty = true;
    if (!extDirty) return false;
    flushExt(); return true;
  }
  function applyExternal() {
    var keep = draftOwner === draftIdentity() ? cur.slice() : null;
    hideBubble(); stopRain(); resetBoard(); restoreGame(); modeUI(); updateStreak();
    if (state.status === 'playing') { if (keep) { cur = keep.slice(0, LEN); paintRow(state.rows.length, cur); markCursor(); } else restoreDraft(); }
    else {
      finish(state.status === 'won', state.rows.length - 1, true);
      evalMedals();
      if (MODE === 'daily' && !anyOpen()) setTimeout(openStats, 300);
    }
    if (!$('modal-stats').hidden) { var tab = statTab; openStats(); setTab(tab); }
    save();
    toast('Partita aggiornata in un\u2019altra scheda', 2800);
  }
  function putMeta() { if (!LOCKED && PG && syncStored()) extDirty = true; store(SK + 'meta', META); }
  window.addEventListener('storage', function (e) {
    if (LOCKED || !PG || (e.key && e.key.indexOf(SK) !== 0) || e.key === SK + 'backup1' || e.key === SK + 'backup2' || e.key === SK + 'backup3' || e.key === SK + 'backup4' || (e.key && (e.key.indexOf(SK + 'draft:') === 0 || e.key.indexOf(SK + 'quip') === 0))) return;
    if (syncStored()) extDirty = true;
    flushExt();
  });

  function save() {
    if (syncStored()) extDirty = true;         // mai scrivere sopra cio' che un'altra scheda ha salvato nel frattempo
    if (MODE === 'daily') {
      if (stateWritable(state)) store(SK + 'state', state);
      else if (!LOCKED && dayStale()) setTimeout(countdown, 400);      // scheda del giorno prima: si ricarica, senza scrivere sul giorno nuovo
      store(SK + 'stats', stats);
    }
    else { INF.state = state; INF.stats = stats; store(SK + 'inf', INF); }
    if (extDirty && !busy) setTimeout(flushExt, 0);
  }

  /* ---------- aspetto ---------- */
  var mq = window.matchMedia ? matchMedia('(prefers-color-scheme: dark)') : null;
  function resolvedTheme() {
    var t = settings.theme || 'auto';
    if (t === 'auto') return (mq && mq.matches) ? 'dark' : 'light';
    return t;
  }
  /* ombra delle lettere sulle tessere: chiara se la lettera e' scura (rilievo), scura se la lettera e' chiara */
  function inkShadows() {
    var h = document.documentElement, p = document.createElement('i');
    p.style.cssText = 'position:absolute;visibility:hidden;pointer-events:none;width:0;height:0;transition:none!important;animation:none!important';   // niente transizioni: con animazioni spente (.01ms) la lettura subito dopo il cambio darebbe ancora il colore precedente
    document.body.appendChild(p);
    var DARK = '0 1px 0 rgb(0 0 0 / .26), 0 2px 5px rgb(0 0 0 / .24)', LIGHT = '0 1px 0 rgb(255 255 255 / .42), 0 -1px 0 rgb(0 0 0 / .08)';
    var KDARK = '0 1px 0 rgb(255 255 255 / .22)', KLIGHT = '0 1px 1px rgb(0 0 0 / .3)';   // tasti: testo scuro = rilievo chiaro sotto; testo chiaro = ombra sotto
    function lin(v) { v /= 255; return v <= .04045 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); }
    /* colore calcolato -> [r,g,b] in sRGB, qualunque formato restituisca il browser (rgb, oklch, oklab, color()...) */
    function okRgb(L, a, b) {
      var l = L + .3963377774 * a + .2158037573 * b, m = L - .1055613458 * a - .0638541728 * b, s = L - .0894841775 * a - 1.291485548 * b;
      l = l * l * l; m = m * m * m; s = s * s * s;
      var lr = [4.0767416621 * l - 3.3077115913 * m + .2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - .3413193965 * s, -.0041960863 * l - .7034186147 * m + 1.707614701 * s];
      return lr.map(function (v) { v = Math.max(0, Math.min(1, v)); return 255 * (v <= .0031308 ? 12.92 * v : 1.055 * Math.pow(v, 1 / 2.4) - .055); });
    }
    var cvx;
    function toRgb(s, fb) {
      var m = /^rgba?\(([^)]*)\)/.exec(s), n;
      if (m) { n = m[1].match(/[\d.]+/g); if (n && n.length >= 3) return n.slice(0, 3).map(Number); }
      try {      // canvas: converte in sRGB qualunque colore che il browser sa leggere; se lo rifiuta la tinta resta quella di controllo
        if (!cvx) { var cv = document.createElement('canvas'); cv.width = cv.height = 1; cvx = cv.getContext('2d', { willReadFrequently: true }); }
        if (cvx) {
          cvx.clearRect(0, 0, 1, 1); cvx.fillStyle = '#010203'; cvx.fillStyle = s;
          if (cvx.fillStyle !== '#010203') { cvx.fillRect(0, 0, 1, 1); var d = cvx.getImageData(0, 0, 1, 1).data; return [d[0], d[1], d[2]]; }
        }
      } catch (e) { /* si prova a mano */ }
      m = /^ok(lch|lab)\(([^)]*)\)/.exec(s);      // a mano, per i browser senza colori in canvas
      if (m) {
        n = m[2].split('/')[0].trim().split(/[\s,]+/).map(parseFloat);
        if (n.length >= 3 && n.every(isFinite)) { if (m[1] === 'lch') { var hh = n[2] * Math.PI / 180; n = [n[0], n[1] * Math.cos(hh), n[1] * Math.sin(hh)]; } return okRgb(n[0], n[1], n[2]); }
      }
      return fb;
    }
    [['correct', '--on-correct'], ['present', '--on-present'], ['absent', '--on-absent'], ['base', '--fg'], ['lk-correct', '--k-correct-fg'], ['lk-present', '--k-present-fg'], ['lk-base', '--k-unused-fg']].forEach(function (x) {
      p.style.color = 'var(' + x[1] + ')';
      var c = toRgb(getComputedStyle(p).color, [255, 255, 255]);
      var L = .2126 * lin(c[0]) + .7152 * lin(c[1]) + .0722 * lin(c[2]);
      h.style.setProperty(x[0].indexOf('lk-') === 0 ? '--' + x[0] : '--ls-' + x[0], L > .4 ? (x[0].indexOf('lk-') === 0 ? KDARK : DARK) : (x[0].indexOf('lk-') === 0 ? KLIGHT : LIGHT));
      var hk = { correct: '--hk-c', present: '--hk-p', 'lk-correct': '--hk-kc', 'lk-present': '--hk-kp' }[x[0]]; if (hk) h.style.setProperty(hk, L > .4 ? '.3' : '1');   // inchiostro chiaro: meno luce sopra
    });
    /* tessera e tasto "mezzi colori": l'inchiostro e' quello che resta piu' leggibile su tutte e due le meta' */
    function rgbOf(css) { p.style.color = css; return toRgb(getComputedStyle(p).color, [128, 128, 128]); }
    function lumOf(c) { return .2126 * lin(c[0]) + .7152 * lin(c[1]) + .0722 * lin(c[2]); }
    function crOf(a, b) { var x = lumOf(a), y = lumOf(b); if (x < y) { var t = x; x = y; y = t; } return (x + .05) / (y + .05); }
    function mixC(c, t, k) { return c.map(function (v, i) { return v + (t[i] - v) * k; }); }
    function pickInk(f1, f2, cands) {      // contrasto peggiore su entrambe le meta', anche con la luce e l'ombra della sfumatura
      var A = rgbOf(f1), B = rgbOf(f2), fills = [A, B, mixC(A, [255, 255, 255], .14), mixC(B, [255, 255, 255], .14), mixC(A, [0, 0, 0], .12), mixC(B, [0, 0, 0], .12)], best = null, bs = -1;
      cands.forEach(function (cd) { var c = rgbOf(cd), m = Math.min.apply(null, fills.map(function (f) { return crOf(c, f); })); if (m > bs) { bs = m; best = cd; } });
      return { ink: best, score: bs };
    }
    [['half', 'var(--m-c, var(--correct-bg, var(--correct)))', 'var(--m-p, var(--present-bg, var(--present)))', ['var(--on-correct)', 'var(--on-present)', '#10101a', '#ffffff'], '--on-half', '--ls-half', '--hk-h', DARK, LIGHT],
     ['khalf', 'var(--m-kc, var(--k-correct, var(--correct-bg, var(--correct))))', 'var(--m-kp, var(--k-present, var(--present-bg, var(--present))))', ['var(--k-correct-fg, var(--on-correct))', 'var(--k-present-fg, var(--on-present))', '#10101a', '#ffffff'], '--k-half-fg', '--lk-half', '--hk-kh', KDARK, KLIGHT]
    ].forEach(function (x) {
      var pk = pickInk(x[1], x[2], x[3]), L = lumOf(rgbOf(pk.ink));
      h.style.setProperty(x[4], pk.ink); h.style.setProperty(x[5], L > .4 ? x[7] : x[8]); h.style.setProperty(x[6], L > .4 ? '.3' : '1');
      if (x[0] === 'half') {       // se nessun inchiostro basta su tutte e due le meta', la lettera prende un contorno sottile del tono opposto
        h.style.setProperty('--half-sw', pk.score < 4 ? '2.4px' : '0px'); h.style.setProperty('--half-sc', L > .4 ? 'rgb(0 0 0 / .5)' : 'rgb(255 255 255 / .6)');
      }
    });
    p.remove();
  }
  function applySettings() {
    var th = resolvedTheme(), h = document.documentElement;
    h.setAttribute('data-theme', th);
    h.setAttribute('data-palette', settings.palette || 'tramonto');
    h.setAttribute('data-contrast', settings.contrast ? '1' : '0');
    h.setAttribute('data-marks', settings.marks ? '1' : '0');
    h.setAttribute('data-halo', settings.halo || 'auto');
    Array.prototype.forEach.call(document.querySelectorAll('#seg-halo button'), function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-v') === (settings.halo || 'auto'))); });
    h.setAttribute('data-anim', reduced() ? 'off' : 'on');
    Array.prototype.forEach.call(document.querySelectorAll('#seg-anim button'), function (b) {
      b.setAttribute('aria-pressed', String(b.getAttribute('data-v') === (settings.anim || 'on')));
    });
    var m = document.querySelector('meta[name=theme-color]'); if (m) m.content = (getComputedStyle(h).getPropertyValue('--bg') || '').trim() || (th === 'dark' ? '#170a12' : '#fffcfa');
    Array.prototype.forEach.call(document.querySelectorAll('#seg-theme button'), function (b) {
      b.setAttribute('aria-pressed', String(b.getAttribute('data-v') === (settings.theme || 'auto')));
    });
    Array.prototype.forEach.call(document.querySelectorAll('#pal button'), function (b) {
      b.setAttribute('aria-pressed', String(b.getAttribute('data-p') === (settings.palette || 'tramonto')));
    });
    var lk = lookOf(); h.setAttribute('data-font', lk.font); h.setAttribute('data-shape', lk.shape); h.setAttribute('data-effects', lk.effects);
    if (lk.muted) h.setAttribute('data-muted', '1'); else h.removeAttribute('data-muted');
    inkShadows();
    syncLook(lk);
    $('set-contrast').checked = !!settings.contrast;
    $('set-marks').checked = !!settings.marks;
    $('set-sound').checked = !!settings.sound;
    $('set-vibe').checked = vibeOn(); $('row-vibe').hidden = !navigator.vibrate;      // senza vibrazione sul dispositivo (iPhone, computer) la riga non si mostra
    SND.enable(!!settings.sound);
  }
  function setSetting(k, v) {
    settings[k] = v;
    if ((k === 'anim' || k === 'halo' || k === 'sound' || k === 'vibe') && settings.zenPrev) {      // scelta a mano: quel campo non viene piu' ripristinato, gli altri si
      delete settings.zenPrev[k]; if (!Object.keys(settings.zenPrev).length) delete settings.zenPrev;
    }
    store('parlyta:settings', settings); applySettings();
  }

  /* ---------- personalizzazione dell'aspetto (carattere, caselle, effetti, toni; preset «Modalità Zen») ---------- */
  var LOOK_FONTS = [
    { id: 'fraunces', lab: 'Originale', sub: 'Fraunces · serif pieno e morbido (quello di oggi)' },
    { id: 'source-serif', lab: 'Elegante', sub: 'Source Serif 4 · serif classico, molto meno pesante' },
    { id: 'atkinson', lab: 'Lineare', sub: 'Atkinson Hyperlegible · senza grazie, pensato per leggere bene' },
    { id: 'space-grotesk', lab: 'Creativo', sub: 'Space Grotesk · sobrio, con un tocco creativo' },
    { id: 'plex-mono', lab: 'Mono', sub: 'IBM Plex Mono · ogni lettera larga uguale' }
  ];
  var LOOK_SHAPES = [
    { id: 'pebble', lab: 'Ciottoli', sub: 'Ciottoli · come oggi' },
    { id: 'circle', lab: 'Cerchi', sub: 'Cerchi regolari' },
    { id: 'squircle', lab: 'Morbido', sub: 'Quadrato arrotondato · angoli morbidi, forma pulita' },
    { id: 'square', lab: 'Quadrato', sub: 'Quadrati · angoli quasi vivi' },
    { id: 'mineral', lab: 'Minerali', sub: 'Minerali · sfaccettati e irregolari, ma sempre uguali (non casuali)' }
  ];
  var LOOK_EFFECTS = [
    { id: 'original', lab: 'Originali', sub: 'Sfumature, luci, ombre e aloni come oggi.' },
    { id: 'reduced', lab: 'Ridotti', sub: 'Niente aloni (neanche ai bordi dello schermo), lucido né ombre sulle lettere: resta una sfumatura leggera.' },
    { id: 'flat', lab: 'Piatti', sub: 'Colori pieni: nessuna sfumatura, ombra o alone (neanche ai bordi dello schermo).' }
  ];
  var LOOK_ORIG = { font: 'fraunces', shape: 'pebble', effects: 'original', muted: false };
  var LOOK_ZEN = { font: 'atkinson', shape: 'squircle', effects: 'flat', muted: true };
  function lookId(list, v, d) { for (var i = 0; i < list.length; i++) if (list[i].id === v) return v; return d; }
  function lookClean(o) {        // valori sconosciuti o rovinati -> quelli originali
    o = (o && typeof o === 'object') ? o : {};
    return { font: lookId(LOOK_FONTS, o.font, 'fraunces'), shape: lookId(LOOK_SHAPES, o.shape, 'pebble'), effects: lookId(LOOK_EFFECTS, o.effects, 'original'), muted: o.muted === true };
  }
  function lookOf() { return lookClean(settings); }
  function lookSame(a, b) { return a.font === b.font && a.shape === b.shape && a.effects === b.effects && a.muted === b.muted; }
  function lookSet(o) { o = lookClean(o); settings.font = o.font; settings.shape = o.shape; settings.effects = o.effects; settings.muted = o.muted; }
  function lookCommit() {
    var lk = lookOf();
    if (!lookSame(lk, LOOK_ORIG) && !lookSame(lk, LOOK_ZEN)) settings.custom = lk;     // ultimo stile personalizzato: ci si torna dal preset
    store('parlyta:settings', settings); applySettings();
  }
  var FEEDBACK = { anim: ['on', 'auto', 'off'], halo: ['auto', 'soft', 'full', 'off'] };
  function lookLeaveZen() {        // uscendo da Zen con «Originale» o «Personalizzato» si rimettono animazioni, alone, suoni e vibrazioni di prima, campo per campo
    var zp = settings.zenPrev;
    if (zp && typeof zp === 'object') {
      if ('anim' in zp) settings.anim = FEEDBACK.anim.indexOf(zp.anim) < 0 ? 'on' : zp.anim;
      if ('halo' in zp) settings.halo = FEEDBACK.halo.indexOf(zp.halo) < 0 ? 'auto' : zp.halo;
      if ('sound' in zp) settings.sound = zp.sound === true;
      if ('vibe' in zp) settings.vibe = zp.vibe === true;
    }
    delete settings.zenPrev;
  }
  function lookPreset(id) {
    var lk = lookOf();
    if (id === 'zen') {
      var zp = (settings.zenPrev && typeof settings.zenPrev === 'object') ? settings.zenPrev : {};
      if (!('anim' in zp)) zp.anim = settings.anim || 'on';         // si ricorda solo cio' che non e' gia' ricordato (le scelte fatte a mano dopo Zen valgono)
      if (!('halo' in zp)) zp.halo = settings.halo || 'auto';
      if (!('sound' in zp)) zp.sound = !!settings.sound;
      if (!('vibe' in zp)) zp.vibe = vibeOn();
      settings.zenPrev = zp;
      lookSet(LOOK_ZEN); settings.anim = 'off'; settings.halo = 'off'; settings.sound = false; settings.vibe = false;     // Zen: niente animazioni, alone, suoni e vibrazioni
    } else if (id === 'orig') { lookSet(LOOK_ORIG); lookLeaveZen(); }
    else if (id === 'custom' && settings.custom) { lookSet(settings.custom); lookLeaveZen(); }
    lookCommit();
  }
  var MUTED_OK = !!(window.CSS && CSS.supports && CSS.supports('color', 'oklch(from red l c h)'));      // toni attenuati: serve il colore relativo OKLCH
  var lookBuilt = false;
  function lookBuild() {
    lookBuilt = true;
    var live = '<div class="grid" role="presentation">';
    function tl(ch, st, cur) { return '<div class="tile' + (cur ? ' cursor' : '') + '"' + (st ? ' data-s="' + st + '"' : '') + '>' + ch + '</div>'; }
    function rw(w, s, cur) { var h = '<div class="row">'; for (var i = 0; i < 5; i++) h += tl(w[i] || '', s[i] || '', cur === i); return h + '</div>'; }
    live += rw('piano', ['absent', 'present', 'absent', 'absent', 'absent']) + rw('caffè', ['correct', 'correct', 'half', 'absent', 'present']) + rw('cam', ['filled', 'filled', 'filled'], 3) + '</div><div class="krow">';
    'qwertyuiop'.split('').forEach(function (c) { var st = { r: 'absent', t: 'present', i: 'present', o: 'absent', p: 'absent' }[c]; live += '<button type="button" class="key' + (st ? ' ' + st : '') + '" tabindex="-1" disabled>' + c + '</button>'; });
    $('look-live').innerHTML = live + '</div>';
    function sw(host, list, dim, inner) {
      var el = $(host);
      list.forEach(function (o) {
        var b = document.createElement('button'); b.type = 'button'; b.className = dim === 'effects' ? '' : 'swb'; b.setAttribute('data-dim', dim); b.setAttribute('data-id', o.id);
        b.innerHTML = inner(o) + '<span class="lab">' + o.lab + '</span>';
        b.onclick = function () { settings[dim] = o.id; lookCommit(); };
        el.appendChild(b);
      });
    }
    sw('look-g-font', LOOK_FONTS, 'font', function (o) { return '<span class="aa" aria-hidden="true" data-font="' + o.id + '">Aa</span>'; });
    sw('look-g-shape', LOOK_SHAPES, 'shape', function (o) { return '<span class="shp pv" aria-hidden="true" data-shape="' + o.id + '"><span class="grid"><span class="row"><span class="tile" data-s="correct">A</span></span></span></span>'; });
    sw('look-g-eff', LOOK_EFFECTS, 'effects', function () { return ''; });
    $('look-p-orig').onclick = function () { lookPreset('orig'); };
    $('look-p-zen').onclick = function () { lookPreset('zen'); };
    $('look-p-custom').onclick = function () { lookPreset('custom'); };
    $('look-muted').onchange = function () { settings.muted = this.checked; lookCommit(); };
  }
  var lookBound = false;
  function lookBind() {
    lookBound = true;
    $('btn-look').onclick = function () {      // da Impostazioni alla schermata dell'aspetto, senza perdere il punto dove tornare col focus
      if (!lookBuilt) { lookBuild(); syncLook(lookOf()); }       // l'anteprima si costruisce solo alla prima apertura
      var lf = lastFocus; $('modal-settings').hidden = true; show('modal-look'); lastFocus = lf;
    };
    $('look-back').onclick = function () {
      $('modal-look').hidden = true; $('modal-settings').hidden = false;
      try { $('btn-look').focus({ preventScroll: true }); } catch (e) { }
    };
  }
  function lookName(lk) { return lookSame(lk, LOOK_ORIG) ? 'Originale' : lookSame(lk, LOOK_ZEN) ? 'Modalità Zen' : 'Personalizzato'; }
  function syncLook(lk) {
    var now = $('look-now'); if (now) now.textContent = lookName(lk);
    if (!lookBound && $('btn-look')) lookBind();
    var hf = $('halo-fx'); if (hf) hf.hidden = lk.effects === 'original';      // la nota sta nelle Impostazioni: va aggiornata anche se la schermata «Personalizza» non è ancora stata aperta
    if (!lookBuilt) return;
    var isO = lookSame(lk, LOOK_ORIG), isZ = lookSame(lk, LOOK_ZEN), cu = settings.custom && lookClean(settings.custom);
    Array.prototype.forEach.call(document.querySelectorAll('#modal-look button[data-dim]'), function (b) {
      var dim = b.getAttribute('data-dim'), id = b.getAttribute('data-id');
      b.setAttribute('aria-pressed', String(lk[dim] === id));
      var sp = b.querySelector('.shp');
      if (sp) { sp.setAttribute('data-font', lk.font); sp.setAttribute('data-effects', lk.effects); if (lk.muted) sp.setAttribute('data-muted', '1'); else sp.removeAttribute('data-muted'); }
    });
    $('look-p-orig').setAttribute('aria-pressed', String(isO)); $('look-p-zen').setAttribute('aria-pressed', String(isZ));
    $('look-p-custom').setAttribute('aria-pressed', String(!isO && !isZ)); $('look-p-custom').disabled = !cu && (isO || isZ);
    $('look-muted').checked = lk.muted; $('look-muted').disabled = !MUTED_OK;
    $('look-muted-note').textContent = MUTED_OK ? 'colori un po’ meno accesi, stessa leggibilità' : 'non disponibile su questo browser (serve un browser più recente)';
    $('look-h-preset').textContent = isO ? 'Come il gioco è oggi.' : isZ ? 'Carattere lineare, caselle morbide, colori pieni e attenuati. Spegne animazioni, alone, suoni e vibrazioni: con «Originale» o «Personalizzato» tornano come prima.' : 'Le tue scelte qui sotto.';
    function sub(list, id) { for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i].sub; return ''; }
    $('look-h-font').textContent = sub(LOOK_FONTS, lk.font); $('look-h-shape').textContent = sub(LOOK_SHAPES, lk.shape); $('look-h-eff').textContent = sub(LOOK_EFFECTS, lk.effects);
  }

  function toastLines(lines, ms) {      // un solo avviso coordinato (serie, livello...) senza clic obbligatori
    var t = document.createElement('div'); t.className = 'toast rich';
    lines.forEach(function (l) { var d = document.createElement('div'); d.textContent = l; t.appendChild(d); });
    $('toasts').insertBefore(t, $('toasts').firstChild);
    setTimeout(function () { t.classList.add('out'); setTimeout(function () { t.remove(); }, 300); }, ms || 2800);
  }
  function toast(msg, ms) {
    var t = document.createElement('div'); t.className = 'toast'; t.textContent = msg;
    $('toasts').insertBefore(t, $('toasts').firstChild);
    setTimeout(function () { t.classList.add('out'); setTimeout(function () { t.remove(); }, 300); }, ms || 1600);
  }

  /* la prima volta che compare una tessera "mezza giusta" (vocale senza accento) spieghiamo cosa significa, una volta sola */
  function accentTip(ev) {
    if (ev.indexOf('x') < 0) return;
    var seen = false; try { seen = !!localStorage.getItem('parlyta:accent-tip'); localStorage.setItem('parlyta:accent-tip', '1'); } catch (e) { }
    if (!seen) toast("Metà e metà: vocale con l'accento (à è ì ò ù), forse altrove", 4200);
  }

  /* ---------- griglia e tastiera ---------- */
  function buildBoard() {
    var g = document.createElement('div'); g.className = 'grid'; g.setAttribute('role', 'grid'); g.setAttribute('aria-label', 'Griglia di gioco, sei tentativi');
    for (var r = 0; r < TRIES; r++) {
      var row = document.createElement('div'); row.className = 'row';
      row.setAttribute('role', 'row');
      for (var c = 0; c < LEN; c++) { var t = document.createElement('div'); t.className = 'tile'; t.setAttribute('role', 'gridcell'); setTileLabel(t, r, c, '', null); row.appendChild(t); }
      var hm = document.createElement('img'); hm.className = 'heat future'; hm.alt = ''; hm.src = 'img/neutral.webp'; hm.width = 24; hm.height = 24; hm.draggable = false; hm.setAttribute('aria-hidden', 'true');
      row.appendChild(hm); heatEls.push(hm);
      g.appendChild(row); rowEls.push(row);
    }
    $('board').appendChild(g);
  }
  function buildKeyboard() {
    var kb = $('keyboard');
    LAYOUT.forEach(function (keys) {
      var row = document.createElement('div'); row.className = 'krow';
      keys.forEach(function (k) {
        if (k === '_') { var sp = document.createElement('div'); sp.className = 'kspace'; row.appendChild(sp); return; }
        var b = document.createElement('button'); b.type = 'button'; b.className = 'key';
        b.setAttribute('data-k', k);
        if (k === 'Invio') { enterKey = b; b.className += ' enter'; b.textContent = 'Invio'; b.setAttribute('aria-label', 'Invio'); }
        else if (k === 'Canc') { b.className += ' del'; b.innerHTML = '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path fill="currentColor" d="M22 3H7c-.7 0-1.2.3-1.6.9L0 12l5.4 8.1c.4.6.9.9 1.6.9h15c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm-3 12.6L17.6 17 14 13.4 10.4 17 9 15.6l3.6-3.6L9 8.4 10.4 7 14 10.6 17.6 7 19 8.4 15.4 12l3.6 3.6z"/></svg>'; b.setAttribute('aria-label', 'Cancella'); }
        else { b.textContent = k; if (ACCENTS.indexOf(k) >= 0) b.className += ' accent'; keyEls[k] = b; }
        b.addEventListener('click', function (e) { press(k); if (e.detail !== 0) b.blur(); });
        row.appendChild(b);
      });
      kb.appendChild(row);
    });
  }
  function tilesOf(r) { return rowEls[r].querySelectorAll('.tile'); }
  var SRTXT = { c: 'giusta, al posto giusto', p: 'presente, ma in un altro posto', a: 'assente', x: "vocale presente ma con l'accento, forse in un altro posto" };
  function setTileLabel(t, r, i, letter, ev) {
    t.setAttribute('aria-label', 'Tentativo ' + (r + 1) + ', lettera ' + (i + 1) + ': ' + (letter ? letter.toUpperCase() + (ev ? ', ' + SRTXT[ev] : '') : 'vuota'));
  }
  function say_sr(text) { var el = $('sr'); if (!el) return; el.textContent = ''; setTimeout(function () { el.textContent = text; }, 40); }
  function paintTile(t, r, i, letter, ev) {
    var value = letter || '', visual = ev ? CLS[ev] : value ? 'filled' : null;
    // Non riscrivere il DOM (e non riavviare animazioni) se non e' cambiato niente.
    if (t.textContent === value && t.getAttribute('data-s') === visual) return;
    if (t.textContent !== value) t.textContent = value;
    setTileLabel(t, r, i, value, ev);
    if (t.getAttribute('data-s') !== visual) {
      if (visual) t.setAttribute('data-s', visual); else t.removeAttribute('data-s');
    }
  }
  function paintRow(r, letters, evals) {
    var tiles = tilesOf(r);
    for (var i = 0; i < LEN; i++) paintTile(tiles[i], r, i, letters[i], evals && evals[i]);
  }
  function paintKeys() {
    Object.keys(keyEls).forEach(function (k) {
      keyEls[k].classList.remove('correct', 'present', 'absent', 'half');
      if (keyState[k]) keyEls[k].classList.add(CLS[keyState[k]]);
      keyEls[k].setAttribute('aria-label', k.toUpperCase() + (keyState[k] ? ', ' + SRTXT[keyState[k]] : ''));
    });
  }
  var RANK = { a: 1, x: 1.5, p: 2, c: 3 };
  function noteKeys(guess, ev) {
    chars(guess).forEach(function (ch, i) { if (!keyState[ch] || RANK[ev[i]] > RANK[keyState[ch]]) keyState[ch] = ev[i]; });
  }

  /* ---------- input ---------- */
  function normKey(k) {
    k = (k || '').toLowerCase();
    if (ACUTE[k]) k = ACUTE[k];
    return k;
  }
  function press(k) {
    if (LOCKED || busy || state.status !== 'playing') return;
    if (k === 'Invio') return submit();
    var r = state.rows.length;
    if (k === 'Canc') {
      if (!cur.length) return;
      cur.pop(); paintTile(tilesOf(r)[cur.length], r, cur.length, '', null);
      markCursor(); queueDraft(); SND.del(); return;
    }
    if (cur.length < LEN) {
      var i = cur.length;
      cur.push(k); paintTile(tilesOf(r)[i], r, i, k, null); markCursor(); queueDraft(); SND.key();
      if (r === TRIES - 1) buzz(7);   // ultimo tentativo: ogni tasto "batte"
    }
  }
  /* cursore lampeggiante sulla prossima tessera e Invio che pulsa quando la parola e' completa */
  function markCursor() {
    var r = state.rows.length, playing = !LOCKED && state.status === 'playing' && r < TRIES;
    var t = playing ? tilesOf(r)[cur.length] || null : null;
    if (cursorTile !== t) {
      if (cursorTile) cursorTile.classList.remove('cursor');
      if (t) t.classList.add('cursor');
      cursorTile = t;
    }
    if (enterKey) enterKey.classList.toggle('ready', playing && cur.length === LEN);
  }
  /* peperoncino accanto a ogni riga: prende il colore del nostro peperoncino (blu = lontano, grigio, giallo, rosso = caldo) */
  function heatId(r) {
    var ev = evaluate(state.rows[r], SOL.word), nc = ev.filter(function (e) { return e === 'c'; }).length;
    if (nc === LEN) return 'victory';
    if (r === TRIES - 1) return 'defeat';
    return mascotFor(ev, 1);
  }
  function setHeat(el, id, cls) {
    var src = 'img/' + id + '.webp';
    if (el.getAttribute('data-m') !== id) { el.setAttribute('data-m', id); el.src = src; }
    el.className = 'heat ' + cls;
  }
  function updateHeat(justDone) {
    var rows = state.rows.length;
    for (var r = 0; r < TRIES; r++) {
      var el = heatEls[r];
      if (r < rows) {
        var nc = evaluate(state.rows[r], SOL.word).filter(function (e) { return e === 'c'; }).length;
        setHeat(el, heatId(r), 'past' + (nc >= 4 ? ' hot' : '') + (justDone === r ? ' pop' : ''));
      } else if (r === rows && state.status === 'playing') setHeat(el, rows === TRIES - 1 ? 'grimace' : 'neutral', 'now' + (rows === TRIES - 1 ? ' last hot' : ''));
      else setHeat(el, 'neutral', 'future');
    }
  }
  /* tensione: alone ai bordi con una fase per tentativo; suoni di battito/crepitio negli ultimi due */
  function setTension() {
    var left = TRIES - state.rows.length, playing = state.status === 'playing' && !LOCKED, lvl = !playing ? 0 : left <= 1 ? 2 : left === 2 ? 1 : 0;
    var h = document.documentElement;
    h.setAttribute('data-tension', String(lvl));
    var heat = 0;      // lettere giuste nell'ultimo tentativo: 3 = acceso, 4 = manca una sola lettera
    if (playing && state.rows.length) {
      var nc = evaluate(state.rows[state.rows.length - 1], SOL.word).filter(function (e) { return e === 'c'; }).length;
      heat = nc >= LEN - 1 ? 2 : nc >= 3 ? 1 : 0;
    }
    // fase dell'alone = numero del tentativo in corso (1..6); fuori partita nessun alone
    var phase = playing ? Math.min(TRIES, state.rows.length + 1) : 0, prev = h.getAttribute('data-phase');
    if (phase) h.setAttribute('data-phase', String(phase)); else h.removeAttribute('data-phase');
    h.setAttribute('data-heat', String(heat));
    if (phase && prev && prev !== String(phase) && !reduced()) {   // nuova fase: lampo breve
      var t = document.getElementById('tension'); if (t) { t.classList.remove('pf'); void t.offsetWidth; t.classList.add('pf'); }
    }
    SND.heart(lvl === 2); SND.fire(lvl >= 1);
  }
  /* scintille dalle tessere */
  var FX = null;
  function fxCanvas() {
    if (!FX) { var cv = document.createElement('canvas'); cv.id = 'fx'; cv.setAttribute('aria-hidden', 'true'); document.body.appendChild(cv); FX = { cv: cv, ctx: cv.getContext('2d'), ps: [], run: false }; }
    return FX;
  }
  function cssVar(n, fb) { return (getComputedStyle(document.documentElement).getPropertyValue(n) || '').trim() || fb; }
  function fxBurst(el, color, n, power) {
    if (reduced() || !el) return;
    var f = fxCanvas(), dpr = Math.min(2, window.devicePixelRatio || 1), W = window.innerWidth, H = window.innerHeight;
    if (f.cv.width !== Math.round(W * dpr) || f.cv.height !== Math.round(H * dpr)) { f.cv.width = Math.round(W * dpr); f.cv.height = Math.round(H * dpr); }
    f.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    var b = el.getBoundingClientRect(), x = b.left + b.width / 2, y = b.top + b.height / 2;
    for (var i = 0; i < n; i++) {
      var a = Math.random() * 6.283, v = (60 + Math.random() * 170) * power;
      f.ps.push({ x: x, y: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 40, life: 1, d: .5 + Math.random() * .5, r: 2 + Math.random() * 3.2, c: Math.random() < .3 ? '#ffd23f' : color });
    }
    if (!f.run) { f.run = true; var t0 = performance.now(); requestAnimationFrame(function loop(t) {
      var dt = Math.min(.05, (t - t0) / 1000); t0 = t; f.ctx.clearRect(0, 0, W, H);
      f.ps = f.ps.filter(function (p) { return p.life > 0; });
      f.ps.forEach(function (p) {
        p.life -= dt / p.d; p.vy += 260 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= .985;
        f.ctx.globalAlpha = Math.max(0, p.life); f.ctx.fillStyle = p.c; f.ctx.beginPath(); f.ctx.arc(p.x, p.y, p.r * Math.max(.3, p.life), 0, 6.283); f.ctx.fill();
      });
      if (f.ps.length) requestAnimationFrame(loop); else { f.run = false; f.ctx.clearRect(0, 0, W, H); }
    }); }
  }
  function submit() {
    var r = state.rows.length, guess = cur.join('');
    if (cur.length < LEN) { nope(r); return say(line(Q.corta, 'corta') || 'Lettere insufficienti'); }
    if (!VALID[guess]) { nope(r); return say(line(Q.inesistente, 'inesistente') || 'Parola non presente nel dizionario'); }
    if (staleCheck()) return;           // un'altra scheda ha fatto avanzare la partita: si riparte da quella
    var ev = evaluate(guess, SOL.word), evV = accentView(ev, guess), won = guess === SOL.word;
    clearTimeout(draftTimer); draftPending = null; draftTimer = null; draftOwner = null;
    state.rows.push(guess); cur = [];
    if (won) state.status = 'won'; else if (state.rows.length >= TRIES) state.status = 'lost';
    var news = state.status !== 'playing' ? settle(won) : null;     // l'esito si decide e si registra adesso: la rivelazione e' solo grafica, ricaricare non cambia nulla
    save(); markCursor();
    reveal(r, guess, evV, function () {
      noteKeys(guess, evV); paintKeys();
      say_sr('Tentativo ' + (r + 1) + ': ' + chars(guess).map(function (ch, q) { return ch.toUpperCase() + ' ' + SRTXT[evV[q]]; }).join('; ') + '.');
      accentTip(evV);
      if (!won && ev.filter(function (e) { return e === 'c'; }).length === LEN - 1) SND.near();
      setMascot(mascotFor(ev, TRIES - state.rows.length));
      if (!won) rowEffect(r, ev);
      updateHeat(r); setTension();
      var mid = mascotId;
      if (state.status === 'won') say(endSpeech(), 2200);
      else if (state.status === 'lost') say(endSpeech(), 1800);
      else if (eggWordQuip(guess) || eggWallMaybe()) { }     // easter egg: battuta sulla parola giocata, o (rarissima) la quarta parete
      else if (TRIES - state.rows.length === 1 && Math.random() < .65) say(line(Q.ultima, 'ultima'), 3400);   // dopo il quinto tentativo: "ultima chance" al posto della reazione (65%)
      else say(situationLine(guess, ev, evV) || reactionLine(ev, mid), 2800);
      if (state.status !== 'playing') finish(won, r, false, news);
      markCursor(); save();
      flushExt();
    });
  }
  function nope(r) {
    var el = rowEls[r]; buzz([20, 30, 20]); SND.nope();
    el.classList.remove('nope'); void el.offsetWidth; el.classList.add('nope');
    setTimeout(function () { el.classList.remove('nope'); }, 700);
  }
  // le tessere si girano una dopo l'altra; negli ultimi tentativi o con tante lettere giuste la rivelazione rallenta (suspense)
  function reveal(r, guess, ev, done, instant) {
    var tiles = tilesOf(r), L = chars(guess), nc = ev.filter(function (e) { return e === 'c'; }).length;
    var tense = !reduced() && (r >= 3 || nc >= 3);
    var OFF = reduced() ? [0, 0, 0, 0, 0] : tense ? [0, 250, 540, 900, 1420] : [0, 230, 460, 690, 920];
    var MID = reduced() ? 0 : 330, END = reduced() ? 60 : 900;
    if (instant) { paintRow(r, L, ev); return done && done(); }
    busy = true;
    for (var i = 0; i < LEN; i++) (function (i) {
      if (tense && i === LEN - 1) setTimeout(function () { tiles[i].classList.add('hold'); buzz([28, 70, 28]); }, OFF[i] - 430);   // l'ultima tessera trema prima di girarsi
      setTimeout(function () { tiles[i].classList.remove('hold'); tiles[i].classList.add('reveal', 'r-' + CLS[baseState(ev[i])]); }, OFF[i]);   // inizia il giro
      setTimeout(function () {                                                                                                      // a meta' giro cambia colore
        tiles[i].setAttribute('data-s', CLS[ev[i]]); setTileLabel(tiles[i], r, i, L[i], ev[i]); SND.tile(plainState(ev[i]), i); tickMascot(plainState(ev[i]));
        if (ev[i] === 'c') { fxBurst(tiles[i], cssVar('--correct-bg', '') || cssVar('--correct', '#ff3d6e'), 8, 1); buzz(12); }
        else if (ev[i] === 'p') fxBurst(tiles[i], cssVar('--present-bg', '') || cssVar('--present', '#fbbf24'), 3, .7);
        else if (ev[i] === 'x') fxBurst(tiles[i], cssVar('--present-bg', '') || cssVar('--present', '#fbbf24'), 4, .8);
      }, OFF[i] + MID);
    })(i);
    setTimeout(function () {
      busy = false;
      for (var j = 0; j < LEN; j++) tiles[j].classList.remove('reveal', 'r-correct', 'r-present', 'r-absent', 'r-half', 'hold');
      done && done();
    }, OFF[LEN - 1] + END);
  }

  /* ---------- fine partita ---------- */
  var MILES = [3, 7, 14, 30, 50, 100];
  function settle(won) {        // registra l'esito (storico, XP, medaglie): una sola volta per partita, senza nessuna parte grafica
    var news = { level: null, medals: [], newDay: 0 };
    if (!state.counted) {
      var lv0 = on('xp') ? PG.levelOf(xpNow()) : null;
      state.counted = true;
      if (MODE === 'daily') {
        var kk = won ? state.rows.length : 0;
        if (PG) {       // griglia, risultato e ora di fine dello stesso giorno restano insieme; un risultato migliore gia' registrato non si peggiora
          ensureShapes();
          var old = historyRecord(state.n, state.word);
          if (!old || PG.recCmp({ k: kk, r: state.rows.slice() }, old) >= 0) { stats.hist[state.n] = kk; stats.g[state.n] = state.rows.slice(); stats.t[state.n] = nowMinute(); }
        } else stats.hist[state.n] = kk;
        recompute(stats);
      }
      else if (PG) {     // infinita: ogni partita ha un ID e resta nello storico; le statistiche si ricavano da li'
        ensureShapes(); if (!state.id) state.id = newId();
        INF.games[state.id] = { id: state.id, d: isoToday(), w: state.word, r: state.rows.slice(), k: won ? state.rows.length : 0, t: nowMinute() };
        refreshInf();
      }
      else {
        stats.played++;
        if (won) { stats.wins++; stats.dist[state.rows.length - 1]++; stats.streak = (stats.streak || 0) + 1; if (stats.streak > stats.max) stats.max = stats.streak; }
        else stats.streak = 0;
      }
      if (lv0) { var lv1 = PG.levelOf(xpNow()); if (lv1.index > lv0.index || lv1.stars > lv0.stars) news.level = lv1; }
      news.medals = evalMedals();
      if (won && MODE === 'daily') news.newDay = stats.streak;
    }
    return news;
  }
  function finish(won, r, quiet, news) {
    news = news || settle(won);
    var newDay = quiet ? 0 : news.newDay;
    updateOver(); updateStreak(newDay > 0);
    if (quiet) return;
    var lines = [];                       // una sola celebrazione coordinata: serie, nuovo livello, medaglie
    if (newDay > 0 && MILES.indexOf(newDay) >= 0) lines.push('Serie di ' + newDay + ' giorni di fila!');
    if (news.level) lines.push('Nuovo livello di piccantezza: ' + news.level.name + (news.level.stars ? ' ★' + news.level.stars : ''));
    medalLines(news.medals).forEach(function (l) { lines.push(l); });
    if (lines.length) setTimeout(function () { SND.chime(); toastLines(lines, 2800 + 700 * (lines.length - 1)); }, 3400);
    if (won) {
      SND.win();
      var tiles = tilesOf(r);
      for (var i = 0; i < LEN; i++) (function (i) {
        tiles[i].style.animationDelay = (i * 110) + 'ms'; tiles[i].classList.add('wave');
        setTimeout(function () { fxBurst(tiles[i], cssVar('--correct-bg', '') || cssVar('--correct', '#ff3d6e'), 16, 1.5); }, 140 + i * 110);
      })(i);
      chiliRain(); SND.rain(6);
    } else { SND.lose(); }      // la parola non esce piu' in una notifica: la mostra il pannello finale (lettere grandi + definizione)
    var ended = draftIdentity();
    setTimeout(function () { if (draftIdentity() === ended && !anyOpen()) openStats(); }, won ? 2200 : 1800);
  }
  /* fiamma della serie giornaliera: cresce e cambia colore con i giorni; a PC accanto al logo, su telefono in linea prima della coppa */
  var TIERS = [100, 50, 30, 21, 14, 10, 7, 5, 3, 1];      // giorni di fila per ciascun livello di colore (10 = il piu' alto)
  function streakTier(n) { for (var i = 0; i < TIERS.length; i++) if (n >= TIERS[i]) return TIERS.length - i; return 1; }
  function updateStreak(bump) {
    var s = D.stats, n = s.streak || 0, alive = !LOCKED && n > 0 && s.lastWin >= N_TODAY - 1, risk = alive && s.lastWin < N_TODAY;
    ['streak', 'sflame'].forEach(function (id) {
      var el = $(id); if (!el) return;
      el.classList.toggle('on', alive); el.classList.toggle('risk', risk); el.setAttribute('data-tier', String(streakTier(n)));
      if (bump && alive) { el.classList.remove('bump'); void el.offsetWidth; el.classList.add('bump'); }
    });
    var header = document.querySelector('header');
    if (header) header.classList.toggle('has-streak', alive);
    var shortN = n > 9999 ? '9999+' : String(n);
    $('streak-n').textContent = String(n); $('streak').setAttribute('data-d', String(Math.min(3, String(n).length)));
    $('sflame-n').textContent = shortN; $('sflame').setAttribute('data-d', String(shortN.length));
    var innerN = $('sflame-inner-n'); if (innerN) innerN.textContent = shortN;
    var msg = alive ? 'Serie: ' + n + (n === 1 ? ' giorno' : ' giorni') + ' di fila' + (risk ? '. Gioca oggi per non perderla' : '') : '';
    $('streak').setAttribute('aria-label', msg || 'Serie di vittorie'); $('streak').title = msg;
    $('btn-stats').setAttribute('aria-label', 'Risultati e statistiche' + (msg ? '. ' + msg : ''));
  }
  function displayWord() { return (window.PARLYTA_DISP && window.PARLYTA_DISP[SOL.word]) || SOL.word; }
  function updateOver() {
    var over = state.status !== 'playing';
    $('keyboard').hidden = over; $('over').hidden = !over;
    if ($('recovered-note')) $('recovered-note').hidden = !recoveredResult(state);
    $('btn-inf-over').innerHTML = INF_SVG + (MODE === 'inf' ? ' Prossima parola' : ' Continua a giocare');
  }

  /* ---------- effetti sulla riga ---------- */
  function buzz(p) { try { if (vibeOn() && navigator.vibrate) navigator.vibrate(p); } catch (e) { } }
  function rowEffect(r, ev) {
    var row = rowEls[r], n = { c: 0, p: 0, a: 0 };
    ev.forEach(function (e) { n[e]++; });
    if (n.c === 0 && n.p === 0) { addTemp(row, 'cold', 1200); buzz([45, 35, 45]); }   // nessuna lettera: la riga trema
    else if (n.c === 4) { addTemp(row, 'near', 1500); buzz(25); }                  // quasi!: la riga si scalda
    else if (n.c === 0 && n.p === LEN) shuffleRow(r);                                       // anagramma: le tessere si scambiano
  }
  function addTemp(el, cls, ms) {
    if (reduced()) return;
    el.classList.add(cls); setTimeout(function () { el.classList.remove(cls); }, ms);
  }
  function shuffleRow(r) {
    var tiles = tilesOf(r);
    if (reduced() || !tiles[0].animate) return;
    var step = tiles[1].getBoundingClientRect().left - tiles[0].getBoundingClientRect().left;
    busy = true;
    for (var i = 0; i < LEN; i++) {
      var dx = (((i + 1) % LEN) - i) * step;
      tiles[i].style.zIndex = i === LEN - 1 ? 2 : 1;
      tiles[i].animate([
        { transform: 'translate(0,0) scale(1)' },
        { transform: 'translate(' + dx / 2 + 'px,-8px) scale(1.04)', offset: .2 },
        { transform: 'translate(' + dx + 'px,0) scale(1)', offset: .4 },
        { transform: 'translate(' + dx + 'px,0) scale(1)', offset: .55 },
        { transform: 'translate(' + dx / 2 + 'px,-8px) scale(1.04)', offset: .75 },
        { transform: 'translate(0,0) scale(1)' }
      ], { duration: 1000, easing: 'ease-in-out' });
    }
    setTimeout(function () { busy = false; for (var j = 0; j < LEN; j++) tiles[j].style.zIndex = ''; }, 1020);
  }

  /* ---------- mascotte: il peperoncino reagisce all'ultimo tentativo valido ---------- */
  // punteggio S = 2*C + P (C lettere al posto giusto, P presenti altrove), calcolato solo su ciò che la griglia mostra già
  var MASCOT = {
    victory: { label: 'felicissimo', msgs: ['Piccantissimo! Parola trovata!', 'Che fuoco! Bravo!', 'Hai acceso la miccia: è lei!'] },
    happy:   { label: 'contento', msgs: ['Sento odore di fuoco: ci sei vicino!', 'Mi sto scaldando!', 'Bel tentativo, bello piccante!'] },
    neutral: { label: 'neutro', msgs: ['Mmh… non mi scaldo ancora.', 'Tiepidino. Riprova!'] },
    grimace: { label: 'preoccupato', msgs: ['Brrr… qui si gela.', 'Uh, siamo ancora lontani…'] },
    furious: { label: 'arrabbiato', msgs: ['Grrr! Fuori strada!', 'Così mi spegni la fiamma!'] },
    defeat:  { label: 'stecchito', msgs: ['Sono cotto… domani mi rifaccio!', 'Stecchito! Ma domani si riprova.'] },
    start:   { msgs: ['Pronto a prendere fuoco? Prova una parola!', 'Scegli la prima parola: io tifo per te.'] }
  };
  var mascotId = 'neutral';
  function mascotFor(ev, remaining) {
    var n = { c: 0, p: 0, a: 0 }; ev.forEach(function (e) { n[e]++; });
    if (n.c === LEN) return 'victory';
    if (remaining <= 0) return 'defeat';
    var s = 2 * n.c + n.p;
    return s >= 6 ? 'happy' : s >= 4 ? 'neutral' : s >= 2 ? 'grimace' : 'furious';
  }
  function playMascot(img, id, quiet) {
    img.className = 'mimg' + (img.id === 'end-mascot' ? ' end-mascot' : '');
    void img.offsetWidth;
    if (quiet && id !== 'neutral') return;
    if (reduced()) return;
    img.classList.add(id === 'neutral' ? 'idle' : 'a-' + id);
  }
  /* durante la rivelazione la mascotte reagisce a ogni tessera: giusta = salto, altro posto = tentenna, assente = smorfia */
  function tickMascot(e) {
    if (reduced()) return;
    var img = $('mascot-img'), id = e === 'c' ? 'happy' : e === 'p' ? 'neutral' : 'grimace'; mascotTok++;
    img.setAttribute('data-m', id); img.src = 'img/' + id + '.webp';
    img.className = 'mimg'; void img.offsetWidth; img.classList.add('tk-' + e);
  }
  var mascotTok = 0;     // cambia a ogni cambio di faccia: i ripristini programmati con timer non sovrascrivono una faccia piu' recente
  function setMascot(id, quiet) {
    var img = $('mascot-img'); mascotId = id; mascotTok++;
    img.setAttribute('data-m', id); img.src = 'img/' + id + '.webp';
    $('mascot').setAttribute('aria-label', 'Peperoncino: ' + MASCOT[id].label);
    playMascot(img, id, quiet);
  }
  /* fumetto: frasi in data/battute.js */
  var Q = window.PARLYTA_QUIPS || {}, bubbleT = null;
  /* ogni frase esce una volta prima che qualunque altra si ripeta; mai due uguali di fila */
  var BAGS = typeof WeakMap === 'function' ? new WeakMap() : null;
  var quipRecent = store(SK + 'quip-recent');
  if (!Array.isArray(quipRecent)) quipRecent = [];
  quipRecent = quipRecent.filter(function (x) { return typeof x === 'string'; }).slice(-40);
  function quipId(t) { var h = 2166136261; for (var i = 0; i < t.length; i++) h = Math.imul(h ^ t.charCodeAt(i), 16777619); return (h >>> 0).toString(36); }
  function rememberQuip(t) {
    var id = quipId(t); quipRecent = quipRecent.filter(function (v) { return v !== id; }); quipRecent.push(id);
    quipRecent = quipRecent.slice(-40); if (!LOCKED) store(SK + 'quip-recent', quipRecent); return t;
  }
  function pick(list) {
    if (!list || !list.length) return '';
    if (list.length === 1 || !BAGS) return rememberQuip(list[Math.floor(Math.random() * list.length)]);
    var b = BAGS.get(list); if (!b) { b = { rest: [], last: -1 }; BAGS.set(list, b); }
    if (!b.rest.length) {
      for (var i = 0; i < list.length; i++) b.rest.push(i);
      for (var j = b.rest.length - 1; j > 0; j--) { var k = Math.floor(Math.random() * (j + 1)), t = b.rest[j]; b.rest[j] = b.rest[k]; b.rest[k] = t; }
      if (b.rest[b.rest.length - 1] === b.last) { var q = b.rest.shift(); b.rest.splice(Math.floor(b.rest.length / 2), 0, q); }
    }
    var ix = -1;
    for (var j = b.rest.length - 1; j >= 0; j--) if (quipRecent.indexOf(quipId(list[b.rest[j]])) < 0) { ix = j; break; }
    if (ix < 0) {
      // Quando il gruppo è piccolo, scegli la meno recente tra quelle del sacchetto.
      var oldest = Infinity;
      for (var j = 0; j < b.rest.length; j++) { var age = quipRecent.indexOf(quipId(list[b.rest[j]])); if (age < oldest) { oldest = age; ix = j; } }
    }
    b.last = b.rest.splice(ix, 1)[0]; return rememberQuip(list[b.last]);
  }
  function hideBubble() { clearTimeout(bubbleT); var b = $('bubble'); if (b) b.hidden = true; document.querySelector('header').classList.remove('talk'); }
  /* contorno del fumetto: ovale irregolare (commenti) o scoppio a punte (insulti), con la codina verso il peperoncino */
  var BOOM = ['corta', 'inesistente', 'zero', 'furioso', 'sconfitta', 'eggClick'], BOOMSET = {};
  BOOM.forEach(function (k) { (Q[k] || []).concat((Q.rare && Q.rare[k]) || []).forEach(function (t) { BOOMSET[t] = 1; }); });
  function isBoom(text) { return !!BOOMSET[text]; }
  function tailDown() { return !!(window.matchMedia && matchMedia('(min-width: 1360px) and (min-height: 700px)').matches); }
  function bubbleShape(w, h, text, boom, down) {
    var seed = 7, i; for (i = 0; i < text.length; i++) seed = (seed * 31 + text.charCodeAt(i)) % 99991;
    function rnd(k) { var x = Math.sin(seed * 12.9898 + k * 78.233) * 43758.5453; return x - Math.floor(x); }
    var cx = w / 2, cy = h / 2, A = cx - 2 + (boom ? 2 : 0), B = cy - 2 + (boom ? 2 : 0), N = boom ? 2.3 : 2.5, M = 240, D = [], t, k;
    var ph = [rnd(1) * 6.28, rnd(2) * 6.28, rnd(3) * 6.28], am = [rnd(4) * .012 + .014, rnd(5) * .01 + .01, rnd(6) * .01 + .008];
    function sg(v) { return v < 0 ? -1 : 1; }
    for (k = 0; k < M; k++) {
      t = -Math.PI / 2 + 2 * Math.PI * k / M;
      var wob = boom ? 1 : 1 + am[0] * Math.sin(3 * t + ph[0]) + am[1] * Math.sin(5 * t + ph[1]) + am[2] * Math.sin(2 * t + ph[2]);
      var c = Math.cos(t), sn = Math.sin(t);
      D.push([cx + A * wob * sg(c) * Math.pow(Math.abs(c), 2 / N), cy + B * wob * sg(sn) * Math.pow(Math.abs(sn), 2 / N)]);
    }
    // la codina parte dal lato sinistro, all'altezza della faccia del peperoncino
    var ty = Math.max(14, Math.min(h - 14, 27)), by = Math.max(h * .36, Math.min(h * .5, ty)), gap = Math.min(8, h * .14), j0 = -1, j1 = -1, bx = w * .36;
    ty = by - (by - ty) * .6;
    if (down) { gap = Math.min(10, w * .05); for (k = 0; k < M; k++) if (D[k][1] > cy && Math.abs(D[k][0] - bx) <= gap) { if (j0 < 0) j0 = k; j1 = k; } }
    else for (k = 0; k < M; k++) if (D[k][0] < cx && Math.abs(D[k][1] - by) <= gap) { if (j0 < 0) j0 = k; j1 = k; }
    var E = D.slice(j1 + 1).concat(D.slice(0, j0));
    // ricampiono a distanze uguali lungo il contorno
    var L = [0]; for (k = 1; k < E.length; k++) L.push(L[k - 1] + Math.hypot(E[k][0] - E[k - 1][0], E[k][1] - E[k - 1][1]));
    var tot = L[L.length - 1], n = boom ? Math.max(18, Math.round(tot / 9.5)) : Math.max(14, Math.round(tot / 15)), R = [], j = 0;
    if (boom && n % 2) n++;
    for (k = 0; k <= n; k++) {
      var d = tot * k / n; while (j < L.length - 2 && L[j + 1] < d) j++;
      var u = (d - L[j]) / ((L[j + 1] - L[j]) || 1), p = [E[j][0] + (E[j + 1][0] - E[j][0]) * u, E[j][1] + (E[j + 1][1] - E[j][1]) * u];
      if (boom && k > 0 && k < n) {
        var vx = p[0] - cx, vy = p[1] - cy, len = Math.hypot(vx, vy) || 1, off = (k % 2 ? -1 : 1) * 3.2 + (rnd(10 + k) - .5) * 2.2;
        p = [p[0] + vx / len * off, p[1] + vy / len * off];
      }
      R.push(p);
    }
    var tip = down ? [bx - 6, h + 20] : [-15, ty + 5], f = function (q) { return q[0].toFixed(1) + ' ' + q[1].toFixed(1); }, a = R[0], z = R[R.length - 1], d2 = 'M' + f(a);
    if (boom) {
      for (k = 1; k < R.length; k++) d2 += 'L' + f(R[k]);
      d2 += 'L' + f(tip) + 'Z';
    } else {
      for (k = 0; k < R.length - 1; k++) {
        var p0 = R[Math.max(0, k - 1)], p1 = R[k], p2 = R[k + 1], p3 = R[Math.min(R.length - 1, k + 2)];
        d2 += 'C' + f([p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6]) + ' ' + f([p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6]) + ' ' + f(p2);
      }
      d2 += down ? 'Q' + f([z[0] - 2, z[1] + 8]) + ' ' + f(tip) + 'Q' + f([a[0] + 1, a[1] + 8]) + ' ' + f(a) + 'Z'
        : 'Q' + f([z[0] - 7, z[1] + 3]) + ' ' + f(tip) + 'Q' + f([a[0] - 6, a[1] + 2]) + ' ' + f(a) + 'Z';
    }
    return { d: d2, rot: (rnd(7) - .5) * 3 };
  }
  function drawBubble(b, text, boom) {
    var w = b.offsetWidth, h = b.offsetHeight, sh = bubbleShape(w, h, text, boom, tailDown()), sv = $('bsvg');
    sv.setAttribute('viewBox', '0 0 ' + w + ' ' + h);
    sv.innerHTML = '<path class="bs" transform="translate(2.5 3.2)" d="' + sh.d + '"/><path class="bp" d="' + sh.d + '"/>';
    b.style.setProperty('--rot', sh.rot.toFixed(2) + 'deg');
  }
  function say(text, ms) {
    if (!text) return;
    var b = $('bubble'), boom = isBoom(text);
    $('btxt').textContent = text; b.setAttribute('data-k', boom ? 'boom' : 'round'); b.classList.toggle('long', text.length > 46); b.hidden = false; document.querySelector('header').classList.add('talk');
    drawBubble(b, text, boom);
    b.classList.remove('pop'); void b.offsetWidth; b.classList.add('pop');
    /* il fumetto resta il tempo di leggerlo con calma: almeno 3,2 s piu' 55 ms a lettera (max 8,5 s); le durate piu' lunghe richieste restano */
    var need = Math.min(8500, 3200 + text.length * 55);
    clearTimeout(bubbleT); bubbleT = setTimeout(hideBubble, ms >= 600000 ? ms : Math.max(ms || 0, need));
  }
  function winKey(n) { return n <= 1 ? 'vittoria1' : n <= 3 ? 'vittoria3' : n <= 5 ? 'vittoria5' : 'vittoria6'; }
  /* elenchi uniti (la vittoria generica si somma a quella del numero di tentativi; zero/una si sommano alle reazioni furiose o di smorfia) */
  function cat() { var o = []; for (var i = 0; i < arguments.length; i++) o = o.concat(arguments[i] || []); return o; }
  var QM = {
    zero: cat(Q.zero, Q.furioso), unaF: cat(Q.una, Q.furioso), unaS: cat(Q.una, Q.smorfia),
    vittoria1: cat(Q.vittoria1, Q.vittoria), vittoria3: cat(Q.vittoria3, Q.vittoria), vittoria5: cat(Q.vittoria5, Q.vittoria), vittoria6: cat(Q.vittoria6, Q.vittoria)
  };
  var RARE = Q.rare || {};
  function endSpeech() {
    var key = draftIdentity() + '|' + state.status + '|' + (state.recoveredK || ''), k = SK + 'quip-end:' + MODE, prev = store(k);
    if (prev && prev.key === key && typeof prev.text === 'string') return prev.text;
    var text = state.status === 'won' ? line(QM[winKey(attemptsUsed())], 'vittoria') : line(Q.sconfitta, 'sconfitta');
    if (!LOCKED) store(k, {key:key, text:text}); return text;
  }
  // Solo informazioni già visibili al momento della rivelazione, mai indizi nuovi.
  function situationKey(guess, ev, visual, previous) {
    var c = ev.filter(function (e) { return e === 'c'; }).length, p = ev.filter(function (e) { return e === 'p'; }).length;
    if (previous.indexOf(guess) >= 0) return 'ripetuta';
    if (visual.indexOf('x') >= 0) return 'accento';
    if (previous.length) {
      var last = evaluate(previous[previous.length-1], SOL.word), pc = last.filter(function (e) { return e === 'c'; }).length, pp = last.filter(function (e) { return e === 'p'; }).length;
      if (c >= pc + 2) return 'rimonta';
      if (c < pc) return 'passoIndietro';
      if (c === pc && p === pp) return 'stallo';
    }
    if (previous.length === 0) return 'apertura';
    if (/(.).*\1/.test(guess)) return 'doppie';
    return '';
  }
  function situationLine(guess, ev, visual) {
    var k = situationKey(guess, ev, visual, state.rows.slice(0,-1)), pool = Q.situazioni && Q.situazioni[k];
    if (!pool || (ev.filter(function(e){return e==='c';}).length === 4 && k !== 'accento' && k !== 'ripetuta') || Math.random() >= .65) return '';
    return line(pool, 'situazione');
  }
  /* ordinarie 80%, rare 20% (se per quell'occasione ce ne sono) */
  function line(pool, rareKey) {
    var r = rareKey && RARE[rareKey];
    if (r && r.length && Math.random() < .2) return pick(r);
    return pick(pool);
  }
  function reactionLine(ev, id) {
    var n = { c: 0, p: 0, a: 0 }; ev.forEach(function (e) { n[e]++; });
    if (n.c === 4) return line(Q.quasi, 'quasi');
    if (n.c === 0 && n.p === LEN) return line(Q.anagramma, 'anagramma');
    if (n.c + n.p === 0) return line(QM.zero, 'zero');
    if (n.c + n.p === 1) return line(n.c ? QM.unaS : QM.unaF, 'una');
    var k = { happy: 'contento', neutral: 'neutro', grimace: 'smorfia', furious: 'furioso' }[id] || 'neutro';
    return line(Q[k], k === 'furioso' ? 'zero' : 'reazione');
  }
  function moodLine() {
    if (state.status === 'won') return line(QM[winKey(state.rows.length)], 'vittoria');
    if (state.status === 'lost') return line(Q.sconfitta, 'sconfitta');
    if (!state.rows.length) return line(Q.inizio, 'inizio');
    return reactionLine(evaluate(state.rows[state.rows.length - 1], SOL.word), mascotId);
  }
  function mascotSays() {
    // toccandolo: spesso risponde il troll, altrimenti commenta l'ultima situazione
    say(Math.random() < .45 ? line(Q.troll, 'troll') : moodLine(), 3200);
  }

  /* ---------- easter egg del peperoncino (interruttore flags.eggs, parametri in config.eggs) ----------
     1) tanti clic ravvicinati lo fanno arrabbiare; 2) dopo qualche minuto senza toccare nulla si addormenta e si sveglia al primo tasto o tocco;
     3) di notte commenta (una volta a sessione); 4) alcune parole giocate hanno una battuta (mai la soluzione, mai indizi); 5) rarissima animazione "quarta parete".
     Nessuna finestra, nessun focus rubato, tutti i timer annullabili, animazioni solo se concesse, suoni solo se attivi. */
  var ECFG = XCFG.eggs || {};
  var EGGS = { clicks: [], last: -1e9, sleeping: false, idleT: null, night: false, wallBusy: false, hiddenAt: 0 };
  function eggOn() { return on('eggs') && !LOCKED; }
  function eggClickCheck() {
    if (!eggOn()) return false;
    var now = Date.now(), c = EGGS.clicks, win = ECFG.clickWindowMs || 8000;
    c.push(now); while (c.length && now - c[0] > win) c.shift();
    if (c.length >= (ECFG.clicks || 10) && now - EGGS.last >= (ECFG.cooldownMs || 60000)) { EGGS.last = now; c.length = 0; eggAnnoyed(); return true; }
    return false;
  }
  function eggAnnoyed() {
    var prev = mascotId; setMascot('furious'); var tok = mascotTok;
    say(line(Q.eggClick, 'eggClick'), 3400); bumpCounter('mad');
    setTimeout(function () { if (mascotTok === tok && state.status === 'playing') setMascot(prev, true); }, 2800);
  }
  function eggArmIdle(ms) {
    clearTimeout(EGGS.idleT); EGGS.idleT = null;
    if (!eggOn()) return;
    EGGS.idleT = setTimeout(eggIdleFire, ms || ECFG.idleMs || 180000);
  }
  function eggIdleFire() {
    EGGS.idleT = null;
    if (state.status !== 'playing' || EGGS.sleeping) return;                      // a partita finita non serve: il prossimo tocco riarma il timer
    if (document.hidden || anyOpen() || busy) return eggArmIdle(30000);          // scheda in background, finestra aperta o rivelazione in corso: riprova piu' tardi
    EGGS.sleeping = true; mascotTok++;
    $('mascot-img').className = 'mimg' + (reduced() ? '' : ' sleep');
    $('mascot').setAttribute('aria-label', 'Peperoncino: dorme');
    say(line(Q.eggIdle, 'eggIdle'), 3600000);
    bumpCounter('idle');
  }
  function eggWake() {
    if (!EGGS.sleeping) return;
    EGGS.sleeping = false; mascotTok++;
    $('mascot-img').classList.remove('sleep');
    $('mascot').setAttribute('aria-label', 'Peperoncino: ' + MASCOT[mascotId].label);
    say(line(Q.eggWake, 'eggWake'), 2400);
  }
  function eggActivity() { if (!eggOn()) return; if (EGGS.sleeping) eggWake(); eggArmIdle(); }
  function eggNight() {
    if (!eggOn() || EGGS.night) return;
    try { if (sessionStorage.getItem('parlyta:night')) { EGGS.night = true; return; } } catch (e) { }
    var h = zparts(Date.now() - TOFF * 864e5)[3], a = ECFG.nightFrom === undefined ? 0 : ECFG.nightFrom, b = ECFG.nightTo === undefined ? 5 : ECFG.nightTo;
    if (h < a || h >= b || anyOpen() || state.status !== 'playing') return;
    EGGS.night = true; try { sessionStorage.setItem('parlyta:night', '1'); } catch (e) { }
    say(line(Q.eggNight, 'eggNight'), 4200);
  }
  function eggWordQuip(guess) {
    if (!eggOn() || ECFG.wordQuips === false) return false;
    var e = Q.parole && Q.parole[guess], group = Q.argomenti && Q.argomenti.find(function (g) { return g.words.indexOf(guess) >= 0; });
    if ((!e && !group) || guess === SOL.word || state.rows.slice(0,-1).indexOf(guess) >= 0 || Math.random() >= .72) return false;
    var chosen = e ? ((e[1] && e[1].length && Math.random() < .2) ? pick(e[1]) : pick(e[0])) : line(group.lines, 'tema');
    say(chosen, 3400); bumpCounter('quip');
    return true;
  }
  function eggWallMaybe() {      // a ogni interazione con la mascotte (tocco o reazione a un tentativo) c'e' una piccola probabilita'
    if (!eggOn() || EGGS.sleeping || EGGS.wallBusy) return false;
    if (Math.random() >= (ECFG.wallChance === undefined ? 0.02 : ECFG.wallChance)) return false;
    eggWall(); return true;
  }
  function eggWall() {
    EGGS.wallBusy = true; mascotTok++;
    var img = $('mascot-img'), board = $('board');
    say(line(Q.eggWall, 'eggWall'), 3600); bumpCounter('wall');
    if (reduced()) { setTimeout(function () { EGGS.wallBusy = false; }, 3600); return; }
    img.className = 'mimg a-wall'; $('mascot').classList.add('wall');
    setTimeout(function () { board.classList.add('knock'); }, 760);
    setTimeout(function () { board.classList.remove('knock'); }, 1380);
    setTimeout(function () { $('mascot').classList.remove('wall'); if (img.classList.contains('a-wall')) { img.className = 'mimg'; playMascot(img, mascotId, true); } EGGS.wallBusy = false; }, 2000);
  }
  function eggInit() {
    if (!eggOn()) return;
    ['keydown', 'pointerdown', 'touchstart'].forEach(function (ev) { document.addEventListener(ev, eggActivity, true); });
    document.addEventListener('visibilitychange', function () {
      if (document.hidden) { EGGS.hiddenAt = Date.now(); return; }
      if (EGGS.hiddenAt && Date.now() - EGGS.hiddenAt > 30 * 60 * 1000) eggNight();   // tornando dopo mezz'ora, a notte fonda
      eggArmIdle();
    });
    eggArmIdle(); setTimeout(eggNight, 1800);
  }
  window.__parlytaEgg = { annoyed: eggAnnoyed, wall: eggWall, night: eggNight, idle: eggIdleFire, wake: eggWake, state: EGGS };


  /* pioggia di peperoncini: tutti i nostri peperoncini colorati (canvas, nessuna libreria), su tre piani di profondità */
  var RAIN = null, RAIN_NAMES = ['victory', 'happy', 'neutral', 'grimace', 'furious', 'defeat'], RAIN_W = [.28, .2, .1, .16, .16, .1];
  function rainImgs(cb) {
    if (RAIN) return cb(RAIN);
    var out = [], left = RAIN_NAMES.length;
    RAIN_NAMES.forEach(function (n, i) {
      var im = new Image(); im.onload = im.onerror = function () { if (--left === 0) { RAIN = out; cb(out); } };
      out[i] = im; im.src = 'img/' + n + '.webp';
    });
  }
  var rainRun = 0;
  function stopRain() { rainRun++; var cv = $('confetti'); cv.getContext('2d').clearRect(0, 0, cv.width, cv.height); }
  function chiliRain() {
    if (reduced()) return;
    var myRun = ++rainRun;
    rainImgs(function (imgs) {
      if (myRun !== rainRun) return;
      var cv = $('confetti'), ctx = cv.getContext('2d'), dpr = Math.min(2, window.devicePixelRatio || 1);
      var W = window.innerWidth, H = window.innerHeight;
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      var K = Math.max(1, Math.min(2.2, Math.min(W, H) / 520)), darkTheme = document.documentElement.getAttribute('data-theme') === 'dark';
      var N = Math.round(Math.min(160, Math.max(80, W * H / 8500))), ps = [], i, j;
      function pickImg() { var x = Math.random(), acc = 0; for (var q = 0; q < RAIN_W.length; q++) { acc += RAIN_W[q]; if (x < acc) return imgs[q]; } return imgs[0]; }
      for (i = 0; i < N; i++) {
        var z = Math.random();    // 0 = lontano (piccolo, lento, sbiadito) ... 1 = vicino (grande, veloce)
        ps.push({
          im: pickImg(), z: z, s: (30 + z * 56 + Math.random() * 12) * K,
          x: Math.random() * W, y: -60 - Math.random() * H * .9, vy: (150 + z * 300 + Math.random() * 60) * Math.sqrt(K),
          ph: Math.random() * 6.28, sw: 14 + Math.random() * 26, r: Math.random() * 6.28, vr: (Math.random() - .5) * 1.8, a: .6 + .4 * z
        });
      }
      ps.sort(function (p, q) { return p.z - q.z; });
      var t0 = null, last = null, DUR = 6800;
      function frame(t) {
        if (t0 === null) { t0 = t; last = t; }
        var dt = Math.min(.05, (t - last) / 1000); last = t;
        ctx.clearRect(0, 0, W, H);
        var alive = false, fade = Math.max(0, Math.min(1, (DUR - (t - t0)) / 1100));
        for (j = 0; j < ps.length; j++) {
          var p = ps[j]; p.y += p.vy * dt; p.ph += dt * 2.2; p.r += p.vr * dt;
          if (p.y < H + p.s) alive = true; else continue;
          ctx.save(); ctx.globalAlpha = p.a * fade; ctx.translate(p.x + Math.sin(p.ph) * p.sw, p.y); ctx.rotate(p.r);
          if (p.im === imgs[5] && darkTheme) { ctx.shadowColor = 'rgba(255,255,255,.75)'; ctx.shadowBlur = 9 * dpr; }
          ctx.drawImage(p.im, -p.s / 2, -p.s / 2, p.s, p.s);
          ctx.restore();
        }
        if (alive && t - t0 < DUR && myRun === rainRun) requestAnimationFrame(frame); else ctx.clearRect(0, 0, W, H);
      }
      requestAnimationFrame(frame);
    });
  }

  /* ---------- definizioni (caricate a parte, e in anticipo) ---------- */
  var defsState = 'idle', defsWaiters = [];
  function flushDefs(err) { var w = defsWaiters; defsWaiters = []; w.forEach(function (f) { f(err); }); }
  function loadDefs(cb, force) {
    if (window.PARLYTA_DEFS) return cb();
    defsWaiters.push(cb);
    if (defsState === 'loading') return;
    defsState = 'loading';
    var s = document.createElement('script');
    s.src = 'data/defs.js' + (force ? '?r=' + Date.now() : '');
    s.onload = function () { defsState = 'done'; flushDefs(!window.PARLYTA_DEFS); };
    s.onerror = function () { defsState = 'error'; s.remove(); flushDefs(true); };
    document.body.appendChild(s);
  }
  function showDefs(force) {
    var main = $('end-main'), more = $('end-more'), src = $('end-src'), identity = draftIdentity(), word = SOL.word;
    main.className = 'msg'; main.textContent = 'Carico la definizione…'; more.innerHTML = ''; src.hidden = true;
    loadDefs(function (err) {
      if (identity !== draftIdentity() || state.status === 'playing') return;
      var d = !err && window.PARLYTA_DEFS && window.PARLYTA_DEFS[word];
      main.innerHTML = '';
      if (!d) {
        main.className = 'msg'; main.appendChild(document.createTextNode('Definizione non disponibile.'));
        var b = document.createElement('button'); b.type = 'button'; b.textContent = 'Riprova';
        b.onclick = function () { defsState = 'idle'; showDefs(true); };
        main.appendChild(b); return;
      }
      main.className = '';
      var w = document.createElement('b'); w.textContent = displayWord(); main.appendChild(w);
      main.appendChild(document.createTextNode(' — ' + d[0]));
      d.slice(1).forEach(function (t) { var li = document.createElement('li'); li.textContent = t; more.appendChild(li); });
      var ed = window.PARLYTA_ED && window.PARLYTA_ED.indexOf(SOL.word) >= 0;
      var mix = window.PARLYTA_MIX && window.PARLYTA_MIX.indexOf(SOL.word) >= 0;
      src.hidden = false;
      src.textContent = ed ? 'Definizione redazionale.' : mix ? 'Fonte: Wikizionario (CC BY-SA 4.0), con adattamenti redazionali.' : 'Fonte: Wikizionario (CC BY-SA 4.0).';
    }, force);
  }
  function fillEnd() {
    var done = state.status !== 'playing', n = attemptsUsed();
    $('end').hidden = !done;
    if (!done) return;
    var em = $('end-mascot'), eid = state.status === 'won' ? 'victory' : 'defeat';
    $('end-quip').textContent = endSpeech();
    em.hidden = false; em.setAttribute('data-m', eid); em.src = 'img/' + eid + '.webp'; playMascot(em, eid, false);
    $('end-kicker').textContent = state.status === 'won' ? 'Risolto in ' + n + (n === 1 ? ' tentativo' : ' tentativi') : 'Non risolto';
    if ($('end-recovered-note')) $('end-recovered-note').hidden = !recoveredResult(state);
    $('end').classList.toggle('won', state.status === 'won');
    var wd = displayWord(), ew = $('end-word'); ew.textContent = ''; ew.setAttribute('role', 'img'); ew.setAttribute('aria-label', wd);
    chars(wd).forEach(function (ch, i, a) {
      var sp = document.createElement('span'); sp.className = 'wl'; sp.setAttribute('aria-hidden', 'true'); sp.textContent = ch;
      sp.style.setProperty('--i', String(i)); sp.style.setProperty('--n', String(a.length)); sp.style.setProperty('--nm', String(Math.max(1, a.length - 1))); ew.appendChild(sp);
    });
    $('end-streak').innerHTML = (MODE === 'inf' ? 'Serie infinita: ' : 'Serie giornaliera: ') + '<b>' + stats.streak + '</b>';
    $('next-box').hidden = MODE === 'inf';
    $('btn-inf').innerHTML = INF_SVG + (MODE === 'inf' ? ' Prossima parola' : ' Continua a giocare');
    $('btn-share').hidden = $('btn-card').hidden = MODE === 'inf';        // l'infinita è solo per divertirsi: non si condivide
    $('btn-inf').className = MODE === 'inf' ? 'primary' : 'ghost';
    showDefs();
  }

  /* ---------- livello di piccantezza, schede del trofeo, statistiche avanzate ---------- */
  var statTab = 'over', statMode = 'daily';
  function fmtN(n) { try { return n.toLocaleString('it-IT'); } catch (e) { return String(n); } }
  function fmtAvg(x) { return x === null || x === undefined ? '—' : x.toFixed(2).replace('.', ','); }
  var PEPPER_SVG = '<svg viewBox="0 0 32 32" width="30" height="30" aria-hidden="true" focusable="false"><path class="pb" d="M20 8C25 8 28 11.500 27 16.500C26 22 19 28 8.500 28.500C5.800 28.600 5.200 26.500 7 25.200C12.500 21.500 13 17 14.500 13C15.800 9.800 17.600 8 20 8Z"/><path class="ph" d="M22.500 12.500C24.300 13.500 24.800 15.300 24.200 17.300"/><path class="ps" d="M19.600 8.600C18.800 5.600 20.300 3.300 23.600 2.400L24.700 4.600C22.900 5.200 22.400 6.500 22.900 8.500Z"/></svg>';
  function renderLevel() {
    var el = $('lvl-card'); el.innerHTML = '';
    if (!on('xp')) { el.hidden = true; return; }
    el.hidden = false;
    var xp = xpNow(), lv = PG.levelOf(xp), dots = '';
    el.style.setProperty('--lc', lv.color);
    for (var i = 0; i < lv.count; i++) dots += '<i' + (i <= lv.index ? ' class="on"' : '') + '></i>';
    el.innerHTML = '<div class="lvl-top"><span class="lvl-ico">' + PEPPER_SVG + '</span><div class="lvl-id"><small>Livello di piccantezza ' + (lv.index + 1) + ' di ' + lv.count + '</small><b class="lvl-name"></b></div><span class="lvl-xp"></span></div>' +
      '<div class="lvl-bar" role="progressbar" aria-valuemin="0" aria-valuemax="100"><i></i></div><p class="lvl-next"></p><div class="lvl-dots" aria-hidden="true">' + dots + '</div>';
    el.querySelector('.lvl-name').textContent = lv.name + (lv.stars ? ' ★' + lv.stars : '');
    el.querySelector('.lvl-xp').textContent = fmtN(xp) + ' XP';
    var bar = el.querySelector('.lvl-bar'); bar.setAttribute('aria-valuenow', String(lv.pct));
    bar.setAttribute('aria-label', lv.max ? 'Avanzamento verso la prossima stella' : 'Avanzamento verso ' + lv.next);
    bar.firstChild.style.width = lv.pct + '%';
    el.querySelector('.lvl-next').textContent = lv.max ? 'Livello massimo raggiunto · prossima stella a ' + fmtN(lv.to) + ' XP (mancano ' + fmtN(lv.to - xp) + ')' : 'Prossimo: ' + lv.next + ' a ' + fmtN(lv.to) + ' XP · mancano ' + fmtN(lv.to - xp);
  }
  function fmtDate(iso) { return iso && /^\d{4}-\d{2}-\d{2}$/.test(iso) ? iso.slice(8) + '/' + iso.slice(5, 7) + '/' + iso.slice(0, 4) : ''; }
  function medalCard(m, today) {
    var got = !!(m.unlocked || m.satisfied), hide = m.secret && !got, li = document.createElement('li');
    li.className = 'mcard ' + (got ? 'on' : 'off') + (hide ? ' secret' : '') + (got && m.unlocked === today ? ' new' : '');
    var ic = document.createElement('span'); ic.className = 'mic'; ic.setAttribute('aria-hidden', 'true'); ic.textContent = hide ? '❔' : m.icon;
    var nm = document.createElement('b'); nm.className = 'mname'; nm.textContent = hide ? '???' : m.name;
    var ds = document.createElement('span'); ds.className = 'mdesc'; ds.textContent = hide ? 'Medaglia segreta' : m.desc;
    var st = document.createElement('span'); st.className = 'sr-only'; st.textContent = got ? '. Sbloccata' + (m.unlocked ? ' il ' + fmtDate(m.unlocked) : '') : hide ? '. Bloccata, segreta' : '. Bloccata' + (m.goal > 1 ? ', ' + m.cur + ' su ' + m.goal : '');
    li.appendChild(ic); li.appendChild(nm); li.appendChild(ds); li.appendChild(st);
    if (got) { var dt = document.createElement('span'); dt.className = 'mdate'; dt.setAttribute('aria-hidden', 'true'); dt.textContent = m.unlocked === today ? 'Nuova!' : fmtDate(m.unlocked); li.appendChild(dt); }
    else if (!hide && m.goal > 1) {
      var bar = document.createElement('span'); bar.className = 'mbar'; bar.setAttribute('aria-hidden', 'true'); var f = document.createElement('i'); f.style.width = Math.round(100 * m.cur / m.goal) + '%'; bar.appendChild(f);
      var pc = document.createElement('span'); pc.className = 'mprog'; pc.setAttribute('aria-hidden', 'true'); pc.textContent = fmtN(m.cur) + ' / ' + fmtN(m.goal); li.appendChild(bar); li.appendChild(pc);
    }
    return li;
  }
  function renderMedals() {
    var body = $('med-body'), sum = $('med-sum'); body.innerHTML = ''; sum.innerHTML = '';
    if (!on('medals')) return;
    var ms = PG.medalStatus(buildH(), ctxP()), today = isoToday(), done = ms.list.filter(function (m) { return m.unlocked || m.satisfied; }).length, tot = ms.list.length;
    var h = document.createElement('p'); h.className = 'msum-t'; h.innerHTML = '<b></b> medaglie sbloccate su ' + tot; h.firstChild.textContent = String(done); sum.appendChild(h);
    var rule = document.createElement('p'); rule.className = 'fine msum-rule'; rule.textContent = 'Le medaglie della parola del giorno si sbloccano solo con la parola del giorno: la modalità infinita ha le sue.';
    var br = document.createElement('div'); br.className = 'lvl-bar'; br.setAttribute('role', 'progressbar'); br.setAttribute('aria-valuemin', '0'); br.setAttribute('aria-valuemax', String(tot)); br.setAttribute('aria-valuenow', String(done)); br.setAttribute('aria-label', 'Medaglie sbloccate');
    var bi = document.createElement('i'); bi.style.width = Math.round(100 * done / tot) + '%'; br.appendChild(bi); sum.appendChild(br); sum.appendChild(rule);
    function section(title, list, count) {
      if (!list.length) return;
      var sec = document.createElement('section'); sec.className = 'mgroup';
      var hh = document.createElement('h3'); hh.textContent = title; if (count) { var c = document.createElement('span'); c.textContent = count; hh.appendChild(c); } sec.appendChild(hh);
      var ul = document.createElement('ul'); ul.className = 'mgrid'; list.forEach(function (m) { ul.appendChild(medalCard(m, today)); }); sec.appendChild(ul); body.appendChild(sec);
    }
    var close = ms.list.filter(function (m) { return !m.secret && !(m.unlocked || m.satisfied) && m.goal > 1 && m.cur / m.goal >= 0.5; }).sort(function (a, b) { return b.cur / b.goal - a.cur / a.goal; }).slice(0, 3);
    section('Quasi sbloccate', close, '');
    PG.GROUPS.forEach(function (g) {
      var list = ms.list.filter(function (m) { return m.group === g.id; });
      section(g.name, list, list.filter(function (m) { return m.unlocked || m.satisfied; }).length + '/' + list.length);
    });
  }
  function setTab(t) {
    statTab = t;
    ['over', 'stat', 'med'].forEach(function (k) { var sel = k === t; $('tab-' + k).setAttribute('aria-selected', String(sel)); $('tab-' + k).tabIndex = sel ? 0 : -1; $('panel-' + k).hidden = !sel; });
    if (t === 'stat') renderAdv();
    if (t === 'med') renderMedals();
  }
  function advRow(parent, label, value) {
    var r = document.createElement('div'); r.className = 'arow';
    var a = document.createElement('span'); a.textContent = label; var b = document.createElement('b'); b.textContent = value;
    r.appendChild(a); r.appendChild(b); parent.appendChild(r);
  }
  function periodText(x) {
    if (!x || !x.days) return 'non disponibile';
    return x.played + ' giocati · ' + x.wins + ' vinti · ' + x.missed + ' mancati';
  }
  function renderAdv() {
    var body = $('adv-body'); body.innerHTML = '';
    Array.prototype.forEach.call(document.querySelectorAll('#seg-statmode button'), function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-v') === statMode)); });
    if (!PG) return;
    var s = PG.advStats(buildH(), ctxP(), statMode), nums = document.createElement('div'); nums.className = 'anums';
    [[s.played, 'Concluse'], [s.wins, 'Vittorie'], [s.losses, 'Sconfitte'], [s.pct + '%', 'Vittorie sul totale'],
     [fmtAvg(s.avgWins), 'Tentativi medi (vittorie)'], [s.distinct, 'Parole diverse indovinate'], [s.streak, 'Serie attuale'], [s.max, 'Serie migliore']].forEach(function (x) {
      var d = document.createElement('div'); d.className = 'stat'; var b = document.createElement('b'); b.textContent = x[0]; var sp = document.createElement('span'); sp.textContent = x[1]; d.appendChild(b); d.appendChild(sp); nums.appendChild(d);
    });
    body.appendChild(nums);
    if (statMode === 'daily') {
      var h1 = document.createElement('h3'); h1.textContent = 'Ultimi giorni'; body.appendChild(h1);
      var w1 = document.createElement('div'); w1.className = 'alist'; advRow(w1, 'Ultimi 7 giorni', periodText(s.last7)); advRow(w1, 'Ultimi 30 giorni', periodText(s.last30)); body.appendChild(w1);
      var h2 = document.createElement('h3'); h2.textContent = 'Media con penalità'; body.appendChild(h2);
      var w2 = document.createElement('div'); w2.className = 'alist';
      [['Questa settimana', s.week], ['Settimana scorsa', s.prevWeek], ['Questo mese', s.month], ['Mese scorso', s.prevMonth]].forEach(function (x) { advRow(w2, x[0], x[1].avg === null ? 'non disponibile' : fmtAvg(x[1].avg) + ' / 6'); });
      body.appendChild(w2);
      var f = document.createElement('p'); f.className = 'fine'; f.textContent = 'Vittoria = tentativi usati; sconfitta (X/6) = 7; giorno mancato (X/X) = 10. Conta dal tuo primo giorno di gioco e solo i giorni chiusi, quindi la media può superare 6.'; body.appendChild(f);
    } else if (s.legacy) {
      var f2 = document.createElement('p'); f2.className = 'fine'; f2.textContent = 'Partite registrate una per una: ' + s.detailed + '. Altre ' + s.legacy + ' vengono dai vecchi contatori (senza dettaglio).'; body.appendChild(f2);
    }
  }

  /* ---------- statistiche ---------- */
  function openStats() {
    $('stats-title').innerHTML = 'Statistiche' + (MODE === 'inf' ? ' ' + INF_SVG : '') + (TEST ? ' di prova' : '');
    $('btn-daily-top').hidden = MODE !== 'inf' || state.status !== 'playing';
    $('stats-note').hidden = !TEST; $('modal-stats').querySelector('.sheet').classList.toggle('is-test', TEST);
    $('btn-daily').hidden = MODE !== 'inf';
    var nums = $('stats-nums'); nums.innerHTML = '';
    [[stats.played, 'Giocate'], [(stats.played ? Math.round(100 * stats.wins / stats.played) : 0) + '%', 'Vittorie'],
     [stats.streak, 'Serie attuale'], [stats.max, 'Serie migliore']].forEach(function (x) {
      var d = document.createElement('div'); d.className = 'stat'; d.innerHTML = '<b>' + x[0] + '</b><span>' + x[1] + '</span>'; nums.appendChild(d);
    });
    var dist = $('stats-dist'); dist.innerHTML = '';
    var mx = Math.max.apply(null, stats.dist.concat([1])), hl = state.status === 'won' ? attemptsUsed() - 1 : -1;
    stats.dist.forEach(function (v, i) {
      var r = document.createElement('div'); r.className = 'drow';
      r.innerHTML = '<span class="n">' + (i + 1) + '</span><div class="bar' + (i === hl ? ' hl' : '') + '" style="width:' + Math.max(8, Math.round(100 * v / mx) * 0.85) + '%">' + v + '</div>';
      dist.appendChild(r);
    });
    statMode = MODE; renderLevel();
    $('tab-stat').hidden = !on('advStats'); $('tab-med').hidden = !on('medals');
    $('trophy-tabs').hidden = !on('advStats') && !on('medals'); setTab('over');
    fillEnd(); countdown(); show('modal-stats');
  }
  var lastFocus = null;
  function anyOpen() { return Array.prototype.some.call(document.querySelectorAll('.modal'), function (m) { return !m.hidden; }); }
  function show(id) {
    hideBubble(); SND.hold(true);
    if (!anyOpen()) { var a = document.activeElement; lastFocus = a && a !== document.body ? a : null; }
    var m = $(id); m.hidden = false; $('app').inert = true;     // sotto la finestra non si arriva più con Tab
    var sh = m.querySelector('.sheet'); if (sh) sh.setAttribute('tabindex', '-1');
    try { (sh || m).focus({ preventScroll: true }); } catch (e) { }     // il focus va alla scheda (senza anello): il primo Tab arriva su ✕
  }
  function hideAll() {
    var was = anyOpen(); SND.hold(false);
    document.querySelectorAll('.modal').forEach(function (m) { m.hidden = true; });
    $('app').inert = false;
    if (was && lastFocus && document.contains(lastFocus) && lastFocus.offsetParent !== null) { try { lastFocus.focus({ preventScroll: true }); } catch (e) { } }
    lastFocus = null;
  }
  function trapTab(e) {   // Tab resta dentro la finestra aperta
    var m = Array.prototype.filter.call(document.querySelectorAll('.modal'), function (x) { return !x.hidden; })[0]; if (!m) return;
    var f = Array.prototype.filter.call(m.querySelectorAll('button, a[href], input, select, textarea, [tabindex]:not([tabindex="-1"])'), function (x) { return !x.disabled && !x.hidden && x.offsetParent !== null; });
    if (!f.length) { e.preventDefault(); return; }
    var first = f[0], last = f[f.length - 1], a = document.activeElement;
    if (!m.contains(a)) { e.preventDefault(); first.focus(); }
    else if (e.shiftKey && (a === first || a === m.querySelector('.sheet'))) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && a === last) { e.preventDefault(); first.focus(); }
  }

  /* ---------- condivisione (formato identico a Par🇮🇹le) ---------- */
  var PEPPER = '🌶️'; /* peperoncino al posto della Y nel nome condiviso */
  function shareText() {
    var dark = document.documentElement.getAttribute('data-theme') === 'dark', hc = !!settings.contrast;
    var sq = { c: hc ? '🟧' : '🟩', p: hc ? '🟦' : '🟨', a: dark ? '⬛' : '⬜' }; sq.x = sq.p;   // mezza giusta (accento): nella condivisione e' un giallo
    var BR = 'PARL' + PEPPER + 'TA';
    var name = TEST ? BR + ' prova' : BR + ' nº ' + state.n;   // la modalità infinita non si condivide
    var head = name + ' • ' + (state.status === 'won' ? attemptsUsed() : 'X') + '/' + TRIES;
    var grid = state.rows.map(function (g) { return accentView(evaluate(g, SOL.word), g).map(function (e) { return sq[e]; }).join(''); }).join('\n');
    return head + '\n\n' + (recoveredResult(state) ? 'Griglia originale non disponibile.' : grid);
  }
  function copy(text) {
    function fallback() {
      var ta = document.createElement('textarea'); ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0';
      document.body.appendChild(ta); ta.select();
      var ok = false; try { ok = document.execCommand('copy'); } catch (e) { }
      ta.remove(); return ok;
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      return navigator.clipboard.writeText(text).then(function () { return true; }, function () { return fallback(); });
    }
    return Promise.resolve(fallback());
  }
  function copyAndTell(text) { copy(text).then(function (ok) { toast(ok ? 'Risultati copiati' : 'Copia non riuscita', 2000); }); }
  function isMobile() {
    var ua = navigator.userAgent || '';
    return /android|iphone|ipad|ipod|mobile/i.test(ua) || (navigator.maxTouchPoints > 1 && /Macintosh/.test(ua));
  }
  function doShare() {
    if (MODE === 'inf') return;
    var text = shareText(), data = { text: text };
    // sul telefono: menu di condivisione del sistema (WhatsApp, Telegram, …); sul computer: copia negli appunti
    if (isMobile() && navigator.share && (!navigator.canShare || navigator.canShare(data))) {
      navigator.share(data).catch(function (err) { if (!err || err.name !== 'AbortError') copyAndTell(text); });
      return;
    }
    copyAndTell(text);
  }
  /* carta immagine 1080x1350: logo, esito e pallini colorati. Niente lettere: non rivela la parola */
  function tileFill(st) {
    var t = document.createElement('span'); t.className = 'tile'; t.setAttribute('data-s', st); t.style.cssText = 'position:fixed;left:-99px;top:0;visibility:hidden';
    document.body.appendChild(t); var v = (getComputedStyle(t).getPropertyValue('--fill') || '').trim(); t.remove();
    return v || (st === 'correct' ? '#e11d48' : st === 'present' ? '#fbbf24' : '#6b6585');
  }
  function cardBlob(cb) {
    var W = 1080, H = 1350, cv = document.createElement('canvas'); cv.width = W; cv.height = H;
    var c = cv.getContext('2d'), won = state.status === 'won', n = attemptsUsed();
    var cardRows = state.rows.slice(), cardWord = SOL.word, cardN = state.n, cardRecovered = recoveredResult(state), cardMode = MODE, cardStreak = D.stats.streak || 0;
    var bg = cssVar('--bg', '#fff'), fg = cssVar('--fg', '#222'), muted = cssVar('--muted', '#888'), line = cssVar('--line', '#ddd');
    var cols = { c: tileFill('correct'), p: tileFill('present'), a: tileFill('absent') };
    var disp = cssVar('--font-display', 'serif'), body = getComputedStyle(document.body).fontFamily || 'sans-serif';
    function draw(mimg) {
      c.fillStyle = bg; c.fillRect(0, 0, W, H);
      var gl = c.createRadialGradient(W / 2, 360, 20, W / 2, 360, 760); gl.addColorStop(0, won ? cols.p : cols.a); gl.addColorStop(1, 'rgba(0,0,0,0)');
      c.save(); c.globalAlpha = won ? .30 : .16; c.fillStyle = gl; c.fillRect(0, 0, W, H); c.restore();
      if (won) {   // raggi dietro la mascotte
        var rc = document.createElement('canvas'); rc.width = W; rc.height = H; var r2 = rc.getContext('2d');
        r2.translate(W / 2, 360); r2.fillStyle = cols.p;
        for (var k = 0; k < 16; k++) { r2.rotate(Math.PI / 8); r2.beginPath(); r2.moveTo(0, 0); r2.lineTo(-95, -760); r2.lineTo(95, -760); r2.closePath(); r2.fill(); }
        r2.setTransform(1, 0, 0, 1, 0, 0); r2.globalCompositeOperation = 'destination-in';
        var rg = r2.createRadialGradient(W / 2, 360, 40, W / 2, 360, 700); rg.addColorStop(0, 'rgba(0,0,0,1)'); rg.addColorStop(1, 'rgba(0,0,0,0)');
        r2.fillStyle = rg; r2.fillRect(0, 0, W, H);
        c.save(); c.globalAlpha = .26; c.drawImage(rc, 0, 0); c.restore();
      }
      c.strokeStyle = line; c.lineWidth = 6; c.beginPath(); (c.roundRect || c.rect).call(c, 28, 28, W - 56, H - 56, 44); c.stroke();
      var li = document.querySelector('h1.logo img'), lw = 540;
      if (li && li.complete && li.naturalWidth) {   // logo a colori; nel tema chiaro lo stesso velo scuro sottile dell'header
        var lh = Math.round(lw * li.naturalHeight / li.naturalWidth);
        c.save(); if (document.documentElement.getAttribute('data-theme') !== 'dark') { c.shadowColor = 'rgba(40,20,80,.45)'; c.shadowBlur = 3; c.shadowOffsetY = 1; }
        c.drawImage(li, (W - lw) / 2, 74, lw, lh); c.restore();
      }
      if (mimg) c.drawImage(mimg, (W - 330) / 2, 200, 330, 330);
      var nm = TEST ? 'Parlyta prova' : 'Parlyta nº ' + cardN;
      c.textAlign = 'center'; c.textBaseline = 'alphabetic'; c.fillStyle = fg; c.font = '900 76px ' + disp; c.fillText(nm, W / 2, 620);
      c.fillStyle = won ? cols.c : muted; c.font = '700 44px ' + body;
      c.fillText(won ? 'Risolto in ' + n + (n === 1 ? ' tentativo' : ' tentativi') : 'Non risolto', W / 2, 678);
      var D2 = 78, G = 16, bh = n * D2 + (n - 1) * G, y0 = 720 + (470 - bh) / 2, x0 = (W - (5 * D2 + 4 * G)) / 2;
      cardRows.forEach(function (g, r) {
        accentView(evaluate(g, cardWord), g, cardWord).forEach(function (e, q) {
          var cx = x0 + q * (D2 + G) + D2 / 2, cy = y0 + r * (D2 + G) + D2 / 2, R = D2 / 2;
          if (e === 'x') {      // mezza giusta: meta' colore "giusta", meta' "presente" (diagonale come sulla tessera)
            c.fillStyle = cols.c; c.beginPath(); c.arc(cx, cy, R, Math.PI * .75, Math.PI * 1.75, false); c.closePath(); c.fill();
            c.fillStyle = cols.p; c.beginPath(); c.arc(cx, cy, R, Math.PI * 1.75, Math.PI * 2.75, false); c.closePath(); c.fill();
            return;
          }
          c.fillStyle = cols[e]; c.beginPath(); c.arc(cx, cy, R, 0, Math.PI * 2); c.fill();
        });
      });
      if (cardRecovered) { c.fillStyle = muted; c.font = '32px ' + body; c.fillText('Griglia originale non disponibile.', W / 2, 925); }
      var st = cardStreak;
      if (cardMode === 'daily' && st > 0) {
        c.font = '800 40px ' + body; var tx = 'Serie ' + st, tw = c.measureText(tx).width, fx = (W - (tw + 62)) / 2;
        if (window.Path2D) { c.save(); c.translate(fx, 1196); c.scale(.56, .56); c.fillStyle = '#ff7a14'; c.fill(new Path2D('M32 2C36 16 52 26 52 48C52 66 43 78 32 78C21 78 12 66 12 48C12 38 17 31 22 26C23 33 26 36 29 37C27 26 28 12 32 2Z')); c.restore(); }
        c.fillStyle = fg; c.textAlign = 'left'; c.fillText(tx, fx + 62, 1238);
      }
      c.textAlign = 'center'; c.fillStyle = muted; c.font = '700 34px ' + body; c.fillText('parlyta.github.io', W / 2, 1302);
      cv.toBlob(function (b) { cb(b); }, 'image/png');
    }
    var im = new Image(), done = false;
    function go(ok) { if (done) return; done = true; draw(ok ? im : null); }
    im.onload = function () { go(true); }; im.onerror = function () { go(false); };
    im.src = 'img/' + (won ? 'victory' : 'defeat') + '.webp';
    if (document.fonts && document.fonts.load) { /* i caratteri sono già caricati dalla pagina */ }
  }
  function saveBlob(blob, name) {
    var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1500); toast('Immagine salvata', 2000);
  }
  function doCard() {
    if (MODE === 'inf') return;
    var name = 'parlyta-' + (TEST ? 'prova-' : '') + state.n + '.png';
    cardBlob(function (blob) {
      if (!blob) return toast('Immagine non riuscita', 2000);
      var file = null;
      try { file = new File([blob], name, { type: 'image/png' }); } catch (e) { }
      if (file && isMobile() && navigator.share && navigator.canShare && navigator.canShare({ files: [file] })) {
        navigator.share({ files: [file] }).catch(function (err) { if (!err || err.name !== 'AbortError') saveBlob(blob, name); });
        return;
      }
      saveBlob(blob, name);
    });
  }
  /* ---------- esporta / importa i progressi (un file, nessun server) ---------- */
  var NS = TEST ? 'prova' : 'v2';
  function packProgress() {
    var H = buildH(), st = D.state, daily = {};
    Object.keys(H.daily).forEach(function (n) { daily[n] = { k: H.daily[n].k, r: H.daily[n].r }; if (H.daily[n].t !== undefined) daily[n].t = H.daily[n].t; });
    return { app: 'parlyta', v: 2, ns: NS, saved: isoToday(), daily: daily, today: recoveredResult(st) ? null : { n: st.n, w: st.word, r: st.rows, s: st.status },
      inf: { games: Object.keys(H.inf).map(function (id) { return H.inf[id]; }), legacy: H.infLegacy }, medals: H.medals, counters: H.counters };
  }
  function doExport() {
    try { syncStored(); } catch (e) { }                  // lo storico dell'export e' sempre completo, anche da una scheda rimasta aperta
    var blob = new Blob([JSON.stringify(packProgress())], { type: 'application/json' }), a = document.createElement('a');
    a.href = URL.createObjectURL(blob); a.download = 'parlyta-' + (TEST ? 'prova-' : '') + 'progressi-' + isoToday() + '.json'; document.body.appendChild(a); a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1500); toast('Backup pronto · controlla i download', 2800);
  }
  /* ---- unione dei progressi (regole in progress.js): per ogni giorno vince il risultato migliore, griglia e storico dello stesso record;
     partite infinite unite per ID e senza doppioni; reimportare lo stesso file non cambia nulla; A<-B e B<-A danno lo stesso storico.
     Il file viene convalidato per intero PRIMA di toccare il salvataggio: se non va bene, non cambia niente. */
  function mergeProgress(d) {
    ensureShapes();
    var T = D.state, H = buildH(true), L = { H: H, today: { n: T.n, word: T.word, rows: T.rows.slice(), status: T.status, counted: T.counted, recoveredK: T.recoveredK } };
    var ch = PG.mergeInto(L, d, ctxP());
    T.rows = L.today.rows; T.status = L.today.status; T.counted = L.today.counted;
    if (L.today.recoveredK === undefined) delete T.recoveredK; else T.recoveredK = L.today.recoveredK;
    Object.keys(H.daily).forEach(function (n) { setHistoryRecord(n, H.daily[n]); });
    INF.games = H.inf; INF.legacy = H.infLegacy; META.medals = H.medals; META.counters = H.counters;
    recompute(D.stats); refreshInf(); evalMedals();
    return ch;
  }
  window.__parlytaProg = PG;
  window.__parlytaBuildH = function () { return PG ? buildH(true) : null; };
  window.__parlytaInk = inkShadows;      // per i test: ricalcola le ombre/luci delle lettere dopo un cambio di palette fatto a mano
  function doImport(file) {
    if (!file) return;
    if (file.size > 3000000) return toast('File non valido', 2600);
    var fr = new FileReader();
    fr.onerror = function () { toast('Lettura del file non riuscita', 2600); };
    fr.onload = function () {
      var d, n;
      if (!TEST && dayStale()) { toast('Giorno cambiato: la pagina si aggiorna, poi importa di nuovo il file', 3200); setTimeout(function () { location.reload(); }, 2200); return; }      // scheda del giorno prima: non si tocca lo storico
      try { d = JSON.parse(String(fr.result)); } catch (e) { return toast('File non valido', 2600); }
      // Anteprima validata e unione simulata: non toccare alcun progresso prima del consenso.
      try {
        var ctx = ctxP(), H = buildH(true), T = copyObj(D.state), preview = PG.mergeInto({ H: H, today: T }, d, ctx);
        if (!window.confirm('Unire questo backup?\nGiornate aggiunte o migliorate: ' + preview.days + '\nPartite infinite aggiunte o migliorate: ' + preview.inf + '\nMedaglie nuove: ' + preview.medals + '\nPartita del giorno aggiornata: ' + (preview.today ? 'sì' : 'no') + '\nContatori precedenti: ' + (preview.legacy || preview.counters ? 'aggiornati' : 'invariati') + '\nI risultati migliori vengono conservati.')) return;
      } catch (e) { return toast(e && e.message === 'ns' ? 'Backup di un ambiente diverso' : e && e.message === 'versione' ? 'Backup di una versione più recente' : 'File non valido', 3200); }
      if (!TEST && dayStale()) return countdown();
      flushDraft();
      try { var raw = {}; ['state', 'stats', 'inf', 'meta'].forEach(function (k) { var v = localStorage.getItem(SK + k); if (v !== null) raw[k] = v; }); localStorage.setItem(SK + 'backup2', JSON.stringify({ at: new Date().toISOString(), raw: raw })); } catch (e) { }   // copia di sicurezza prima di unire
      try { syncStored(); } catch (e) { }                  // prima si raccoglie quello che hanno salvato le altre schede
      try { n = mergeProgress(d); }
      catch (e) { return toast(e && e.message === 'ns' ? (TEST ? 'Questo file viene dal gioco ufficiale, non dalla prova' : 'Questo file viene dalla prova, non dal gioco ufficiale') : e && e.message === 'versione' ? 'File di una versione più recente del gioco' : 'File non valido', 3200); }
      store(SK + 'stats', D.stats); if (stateWritable(D.state)) store(SK + 'state', D.state); store(SK + 'inf', INF); store(SK + 'meta', META);
      toast(n.changed ? 'Progressi uniti · serie ' + D.stats.streak : 'Già tutto aggiornato', 2600);
      setTimeout(function () { location.reload(); }, 1300);
    };
    fr.readAsText(file);
  }
  window.__parlytaCard = cardBlob;
  window.__parlytaAccent = function (guess, word) { return accentView(evaluate(guess, word), guess, word).join(''); };   // per i test
  window.__parlytaWordOfDay = wordOfDay; window.__parlytaDay = function () { return N_TODAY; };
  window.__parlytaShareText = shareText;
  window.__parlytaSay = say;

  /* ---------- modalità: parola del giorno / infinita ---------- */
  function resetBoard() {
    for (var r = 0; r < TRIES; r++) {
      paintRow(r, [], null);
      rowEls[r].className = 'row';
      Array.prototype.forEach.call(tilesOf(r), function (t) { t.classList.remove('wave', 'reveal', 'r-correct', 'r-present', 'r-absent', 'r-half', 'hold', 'cursor'); t.style.animationDelay = ''; });
    }
    keyState = {}; paintKeys(); cur = []; busy = false; cursorTile = null;
  }
  function restoreGame() {
    state.rows.forEach(function (g, r) { var ev = accentView(evaluate(g, SOL.word), g); reveal(r, g, ev, null, true); noteKeys(g, ev); });
    paintKeys();
    if (state.status === 'won') setMascot('victory', true);
    else if (state.status === 'lost') setMascot('defeat', true);
    else if (state.rows.length) setMascot(mascotFor(evaluate(state.rows[state.rows.length - 1], SOL.word), TRIES - state.rows.length), true);
    else setMascot('neutral', true);
    updateHeat(); setTension(); markCursor(); updateOver();
  }
  function modeUI() {
    var inf = MODE === 'inf', pr = $('proof');
    document.documentElement.setAttribute('data-mode', MODE);
    if (inf) {
      pr.hidden = false; pr.textContent = '';
      var tx = document.createElement('span'); tx.innerHTML = INF_SVG + ' Modalità infinita · parola n°' + state.n + (TEST ? ' · prova' : '');
      var bk = document.createElement('button'); bk.type = 'button'; bk.className = 'proof-back'; bk.textContent = '← Parola del giorno'; bk.onclick = enterDaily;
      pr.appendChild(tx); pr.appendChild(bk);
    }
    else { pr.textContent = 'Anteprima di prova: non conta per le statistiche'; pr.hidden = !TEST; }
  }
  function switchBoard() { hideBubble(); stopRain(); resetBoard(); restoreGame(); restoreDraft(); modeUI(); }
  function enterInfinite(resume) {
    if (LOCKED || busy) return;
    if ((MODE === 'daily' ? state : D.state).status === 'playing') { toast('Prima la parola del giorno', 2200); return; }   // l'infinita si sblocca solo dopo la parola del giorno
    flushDraft(); hideAll();
    if (MODE === 'daily') D = { state: state, stats: stats, sol: SOL };
    syncStored();
    if (!INF.state || (!resume && INF.state.status !== 'playing')) newInfWord();
    MODE = 'inf'; state = INF.state; stats = INF.stats; SOL = { word: state.word };
    store(SK + 'mode', { m: 'inf', n: N_TODAY });
    switchBoard();
    if (state.status !== 'playing' && !state.counted) { finish(state.status === 'won', state.rows.length - 1, true); save(); }
    if (!resume) say(pick(Q.infinita), 2600);
  }
  function enterDaily() {
    if (busy) return;
    if (dateChanged || (!TEST && dayStale())) { flushDraft(); store(SK + 'mode', null); location.reload(); return; }
    flushDraft(); hideAll();
    MODE = 'daily'; state = D.state; stats = D.stats; SOL = D.sol;
    store(SK + 'mode', { m: 'daily', n: N_TODAY });
    switchBoard();
    if (state.status !== 'playing') setTimeout(openStats, 250);
  }

  /* ---------- avvio ---------- */
  function countdown() {
    if (LOCKED) {
      var left = Math.floor((zoneMidnight(2027, 0, 1) - Date.now()) / 1000);
      if (left <= 0) { location.reload(); return; }
      var q = function (x) { return ('0' + x).slice(-2); };
      $('soon-count').textContent = Math.floor(left / 86400) + 'g ' + q(Math.floor(left / 3600) % 24) + 'h ' + q(Math.floor(left / 60) % 60) + 'min ' + q(left % 60) + 's';
      return;
    }
    var n = nowParts();
    if (n[0] !== P[0] || n[1] !== P[1] || n[2] !== P[2]) { if (MODE === 'inf' || busy) { dateChanged = true; return; } location.reload(); return; }
    var now = Date.now() - TOFF * 864e5, next = zoneMidnight(P[0], P[1], P[2] + 1), s = Math.max(0, Math.floor((next - now) / 1000));   // in anteprima il giorno e' spostato (TOFF): anche l'ora corrente
    var p = function (x) { return ('0' + x).slice(-2); };
    $('countdown').textContent = Math.floor(s / 3600) + 'h ' + p(Math.floor(s / 60) % 60) + 'min ' + p(s % 60) + 's';
  }

  function init() {
    if (LOCKED) document.body.classList.add('locked');
    if (TEST) $('proof').hidden = false;
    if (PG) { migrate(); ensureShapes(); if (!LOCKED) restoreFromHist(); refreshInf(); medalRestore(); evalMedals(); }
    applySettings(); buildBoard(); buildKeyboard();
    if (mq) { if (mq.addEventListener) mq.addEventListener('change', applySettings); else if (mq.addListener) mq.addListener(applySettings); }
    // ripristina la partita di oggi
    restoreGame(); restoreDraft(); modeUI(); updateStreak(); if (!LOCKED) save();
    $('mascot').onclick = function () { this.blur(); if (eggClickCheck() || eggWallMaybe()) return; mascotSays(); };
    eggInit();
    setTimeout(function () { ['victory', 'happy', 'grimace', 'furious', 'defeat'].forEach(function (n) { new Image().src = 'img/' + n + '.webp'; }); }, 900);
    var sm = store(SK + 'mode'), resumeInf = false;
    if (state.status !== 'playing') {
      finish(state.status === 'won', state.rows.length - 1, true); if (!LOCKED) save();
      resumeInf = !LOCKED && sm && sm.m === 'inf' && sm.n === N_TODAY && INF.state;     // si era rimasti nella modalità infinita
      if (resumeInf) enterInfinite(true); else setTimeout(openStats, 400);
    }
    else if (!LOCKED && !store('parlyta:seen')) { store('parlyta:seen', 1); show('modal-help'); }
    updateOver();

    $('btn-help').onclick = function () { show('modal-help'); };
    $('btn-stats').onclick = openStats;
    $('trophy-tabs').addEventListener('click', function (e) { var b = e.target.closest ? e.target.closest('[data-tab]') : null; if (b) setTab(b.getAttribute('data-tab')); });
    $('trophy-tabs').addEventListener('keydown', function (e) {
      if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight' && e.key !== 'Home' && e.key !== 'End') return;
      var tabs = ['over', 'stat', 'med'].filter(function (k) { return !$('tab-' + k).hidden; }), i = tabs.indexOf(statTab);
      i = e.key === 'Home' ? 0 : e.key === 'End' ? tabs.length - 1 : (i + (e.key === 'ArrowRight' ? 1 : -1) + tabs.length) % tabs.length;
      e.preventDefault(); setTab(tabs[i]); $('tab-' + tabs[i]).focus();
    });
    $('seg-statmode').addEventListener('click', function (e) { var b = e.target.closest ? e.target.closest('[data-v]') : null; if (b) { statMode = b.getAttribute('data-v'); renderAdv(); } });
    $('btn-result').onclick = openStats;
    $('btn-settings').onclick = function () { show('modal-settings'); };
    document.querySelectorAll('[data-close]').forEach(function (b) { b.onclick = hideAll; });
    document.querySelectorAll('.modal').forEach(function (m) { m.addEventListener('mousedown', function (e) { if (e.target === m) hideAll(); }); });
    Array.prototype.forEach.call(document.querySelectorAll('#seg-theme button'), function (b) { b.onclick = function () { setSetting('theme', b.getAttribute('data-v')); }; });
    Array.prototype.forEach.call(document.querySelectorAll('#seg-anim button'), function (b) { b.onclick = function () { setSetting('anim', b.getAttribute('data-v')); }; });
    Array.prototype.forEach.call(document.querySelectorAll('#seg-halo button'), function (b) { b.onclick = function () { setSetting('halo', b.getAttribute('data-v')); }; });
    Array.prototype.forEach.call(document.querySelectorAll('#pal button'), function (b) { b.onclick = function () { setSetting('palette', b.getAttribute('data-p')); }; });
    $('set-contrast').onchange = function () { setSetting('contrast', this.checked); };
    $('set-marks').onchange = function () { setSetting('marks', this.checked); };
    $('set-vibe').onchange = function () { setSetting('vibe', this.checked); if (this.checked) { try { if (navigator.vibrate) navigator.vibrate(30); } catch (e) { } } };
    $('set-sound').onchange = function () { SND.unlock(); setSetting('sound', this.checked); if (this.checked) { SND.hold(false); SND.tile('c', 0); } };
    ['pointerdown', 'keydown'].forEach(function (ev) { document.addEventListener(ev, function () { SND.unlock(); }, true); });
    $('test-box').hidden = !TEST;
    Array.prototype.forEach.call(document.querySelectorAll('.js-newtest'), function (b) {
      b.hidden = !TEST;
      b.onclick = function () {   // solo in anteprima: nuova parola di prova subito, senza aspettare mezzanotte
        if (!TEST) return;
        try { localStorage.setItem('parlyta-prova:off', String(TOFF + 1)); localStorage.removeItem('parlyta-prova:mode'); } catch (e) { }
        location.reload();
      };
    });
    $('btn-share').onclick = doShare;
    $('btn-card').onclick = doCard;
    $('btn-export').onclick = doExport;
    $('btn-import').onclick = function () { $('file-import').click(); };
    $('file-import').onchange = function () { var f = this.files && this.files[0]; this.value = ''; doImport(f); };
    $('btn-inf').onclick = function () { enterInfinite(false); };
    $('btn-inf-over').onclick = function () { enterInfinite(false); };
    $('btn-daily').onclick = enterDaily;
    $('btn-daily-top').onclick = enterDaily;

    var tabbing = false;   // vero dopo un Tab: allora Invio/Spazio attivano il pulsante con il focus, invece di inviare la parola
    document.addEventListener('mousedown', function () { tabbing = false; }, true);
    document.addEventListener('touchstart', function () { tabbing = false; }, true);
    document.addEventListener('keydown', function (e) {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.key === 'Tab') { tabbing = true; if (anyOpen()) trapTab(e); return; }
      if (e.key === 'Escape') return hideAll();
      if (anyOpen()) return;
      var el = document.activeElement, onBtn = el && /^(BUTTON|A|INPUT|SELECT|TEXTAREA)$/.test(el.tagName);
      if (onBtn && tabbing && (e.key === 'Enter' || e.key === ' ')) return;      // tastiera: il pulsante scelto con Tab si attiva
      if (e.key === 'Enter') { e.preventDefault(); return press('Invio'); }
      if (e.key === 'Backspace') { e.preventDefault(); tabbing = false; return press('Canc'); }
      if (e.key.length === 1) {
        var k = normKey(e.key);
        if (/^[a-zàèìòù]$/.test(k)) { tabbing = false; if (onBtn && el.blur) el.blur(); press(k); }
      }
    });
    setInterval(countdown, 1000); countdown();
    // Prefetch solo di rete: non eseguire il dizionario da 1,45 MB mentre si digita.
    function prefetchDefs() {
      if (window.PARLYTA_DEFS || defsState !== 'idle' || document.hidden || (navigator.connection && navigator.connection.saveData)) return;
      var l = document.createElement('link');
      if (l.relList && l.relList.supports && l.relList.supports('prefetch')) { l.rel = 'prefetch'; l.as = 'script'; l.href = 'data/defs.js'; document.head.appendChild(l); }
    }
    if (window.requestIdleCallback) requestIdleCallback(prefetchDefs, {timeout: 10000}); else setTimeout(prefetchDefs, 4000);
    window.addEventListener('pagehide', flushDraft);
    window.addEventListener('pageshow', function (e) { if (e.persisted) countdown(); });
    document.addEventListener('visibilitychange', function () { if (document.hidden) flushDraft(); else countdown(); });
    window.addEventListener('focus', countdown);
  }
  init();
})();
