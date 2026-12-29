/* Parlyta — parola italiana del giorno. Nessun server: tutto gira nel browser. */
(function () {
  'use strict';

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
  function chars(s) { return Array.prototype.slice.call(s); }
  function reduced() {   // animazioni: 'on' (predefinito) | 'auto' (segue il sistema) | 'off'
    var a = (settings && settings.anim) || 'on';
    if (a === 'off') return true;
    return a === 'auto' && !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  }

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
  function nowParts() { var d = new Date(); return [d.getFullYear(), d.getMonth(), d.getDate()]; }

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
  var CLS = { c: 'correct', p: 'present', a: 'absent' };

  /* ---------- stato ---------- */
  var settings = store('parlyta:settings') || {};
  if (settings.theme === undefined && settings.dark !== undefined) settings.theme = settings.dark ? 'dark' : 'light';
  var state = store(SK + 'state');
  if (!state || state.n !== N_TODAY || state.word !== SOL.word) state = { n: N_TODAY, word: SOL.word, rows: [], status: 'playing', counted: false };
  var stats = store(SK + 'stats') || { played: 0, wins: 0, streak: 0, max: 0, lastWin: 0, dist: [0, 0, 0, 0, 0, 0] };
  var cur = [];
  var busy = false;
  var keyState = {};
  var rowEls = [], keyEls = {};

  function save() { store(SK + 'state', state); store(SK + 'stats', stats); }

  /* ---------- aspetto ---------- */
  var mq = window.matchMedia ? matchMedia('(prefers-color-scheme: dark)') : null;
  function resolvedTheme() {
    var t = settings.theme || 'auto';
    if (t === 'auto') return (mq && mq.matches) ? 'dark' : 'light';
    return t;
  }
  function applySettings() {
    var th = resolvedTheme(), h = document.documentElement;
    h.setAttribute('data-theme', th);
    h.setAttribute('data-palette', settings.palette || 'tramonto');
    h.setAttribute('data-contrast', settings.contrast ? '1' : '0');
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
    $('set-contrast').checked = !!settings.contrast;
  }
  function setSetting(k, v) { settings[k] = v; store('parlyta:settings', settings); applySettings(); }

  function toast(msg, ms) {
    var t = document.createElement('div'); t.className = 'toast'; t.textContent = msg;
    $('toasts').insertBefore(t, $('toasts').firstChild);
    setTimeout(function () { t.classList.add('out'); setTimeout(function () { t.remove(); }, 300); }, ms || 1600);
  }

  /* ---------- griglia e tastiera ---------- */
  function buildBoard() {
    var g = document.createElement('div'); g.className = 'grid';
    for (var r = 0; r < TRIES; r++) {
      var row = document.createElement('div'); row.className = 'row';
      for (var c = 0; c < LEN; c++) { var t = document.createElement('div'); t.className = 'tile'; row.appendChild(t); }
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
        if (k === 'Invio') { b.className += ' enter'; b.textContent = 'Invio'; b.setAttribute('aria-label', 'Invio'); }
        else if (k === 'Canc') { b.className += ' del'; b.innerHTML = '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path fill="currentColor" d="M22 3H7c-.7 0-1.2.3-1.6.9L0 12l5.4 8.1c.4.6.9.9 1.6.9h15c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm-3 12.6L17.6 17 14 13.4 10.4 17 9 15.6l3.6-3.6L9 8.4 10.4 7 14 10.6 17.6 7 19 8.4 15.4 12l3.6 3.6z"/></svg>'; b.setAttribute('aria-label', 'Cancella'); }
        else { b.textContent = k; if (ACCENTS.indexOf(k) >= 0) b.className += ' accent'; keyEls[k] = b; }
        b.addEventListener('click', function () { press(k); b.blur(); });
        row.appendChild(b);
      });
      kb.appendChild(row);
    });
  }
  function paintRow(r, letters, evals) {
    var tiles = rowEls[r].children;
    for (var i = 0; i < LEN; i++) {
      var t = tiles[i];
      t.textContent = letters[i] || '';
      if (evals) t.setAttribute('data-s', CLS[evals[i]]);
      else if (letters[i]) t.setAttribute('data-s', 'filled');
      else t.removeAttribute('data-s');
    }
  }
  function paintKeys() {
    Object.keys(keyEls).forEach(function (k) {
      keyEls[k].classList.remove('correct', 'present', 'absent');
      if (keyState[k]) keyEls[k].classList.add(CLS[keyState[k]]);
    });
  }
  var RANK = { a: 1, p: 2, c: 3 };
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
    if (k === 'Canc') { cur.pop(); return paintRow(state.rows.length, cur); }
    if (cur.length < LEN) { cur.push(k); paintRow(state.rows.length, cur); }
  }
  function submit() {
    var r = state.rows.length, guess = cur.join('');
    if (cur.length < LEN) { nope(r); return say(pick(Q.corta) || 'Lettere insufficienti'); }
    if (!VALID[guess]) { nope(r); return say(pick(Q.inesistente) || 'Parola non presente nel dizionario'); }
    var ev = evaluate(guess, SOL.word);
    state.rows.push(guess); cur = []; save();
    reveal(r, guess, ev, function () {
      noteKeys(guess, ev); paintKeys();
      var won = guess === SOL.word;
      setMascot(mascotFor(ev, TRIES - state.rows.length));
      if (!won) rowEffect(r, ev);
      if (won) state.status = 'won'; else if (state.rows.length >= TRIES) state.status = 'lost';
      var mid = mascotId;
      if (state.status === 'won') say(pick(Q[winKey(state.rows.length)]), 2200);
      else if (state.status === 'lost') say(pick(Q.sconfitta), 1800);
      else say(pick(reactionPool(ev, mid)), 2800);
      if (state.status !== 'playing') finish(won, r);
      save();
    });
  }
  function nope(r) {
    var el = rowEls[r];
    el.classList.remove('nope'); void el.offsetWidth; el.classList.add('nope');
    setTimeout(function () { el.classList.remove('nope'); }, 700);
  }
  // le tessere si colorano una dopo l'altra "riempiendosi" dal basso
  function reveal(r, guess, ev, done, instant) {
    var tiles = rowEls[r].children, L = chars(guess), STEP = reduced() ? 0 : 230, MID = reduced() ? 0 : 330, END = reduced() ? 60 : 900;
    if (instant) { paintRow(r, L, ev); return done && done(); }
    busy = true;
    for (var i = 0; i < LEN; i++) (function (i) {
      setTimeout(function () { tiles[i].classList.add('reveal', 'r-' + CLS[ev[i]]); }, i * STEP);             // inizia il giro
      setTimeout(function () { tiles[i].setAttribute('data-s', CLS[ev[i]]); }, i * STEP + MID);                // a meta' giro cambia colore
    })(i);
    setTimeout(function () {
      busy = false;
      for (var j = 0; j < LEN; j++) tiles[j].classList.remove('reveal', 'r-correct', 'r-present', 'r-absent');
      done && done();
    }, (LEN - 1) * STEP + END);
  }

  /* ---------- fine partita ---------- */
  function finish(won, r, quiet) {
    if (!state.counted) {
      state.counted = true; stats.played++;
      if (won) {
        stats.wins++; stats.dist[state.rows.length - 1]++;
        stats.streak = (stats.lastWin === state.n - 1) ? stats.streak + 1 : 1;
        stats.lastWin = state.n; if (stats.streak > stats.max) stats.max = stats.streak;
      } else stats.streak = 0;
    }
    updateOver();
    if (quiet) return;
    if (won) {
      var tiles = rowEls[r].children;
      for (var i = 0; i < LEN; i++) { tiles[i].style.animationDelay = (i * 110) + 'ms'; tiles[i].classList.add('wave'); }
      chiliRain();
    } else toast(displayWord().toUpperCase(), 3500);
    setTimeout(function () { openStats(); }, won ? 2200 : 1800);
  }
  function displayWord() { return (window.PARLYTA_DISP && window.PARLYTA_DISP[SOL.word]) || SOL.word; }
  function updateOver() {
    var over = state.status !== 'playing';
    $('keyboard').hidden = over; $('over').hidden = !over;
  }

  /* ---------- effetti sulla riga ---------- */
  function buzz(p) { try { if (!reduced() && navigator.vibrate) navigator.vibrate(p); } catch (e) { } }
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
    var tiles = rowEls[r].children;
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
  function setMascot(id, quiet) {
    var img = $('mascot-img'); mascotId = id;
    img.setAttribute('data-m', id); img.src = 'img/' + id + '.webp';
    $('mascot').setAttribute('aria-label', 'Peperoncino: ' + MASCOT[id].label);
    playMascot(img, id, quiet);
  }
  /* fumetto: frasi in data/battute.js */
  var Q = window.PARLYTA_QUIPS || {}, bubbleT = null;
  function pick(list) { return list && list.length ? list[Math.floor(Math.random() * list.length)] : ''; }
  function hideBubble() { clearTimeout(bubbleT); var b = $('bubble'); if (b) b.hidden = true; document.querySelector('header').classList.remove('talk'); }
  /* contorno del fumetto: ovale irregolare (commenti) o scoppio a punte (insulti), con la codina verso il peperoncino */
  var BOOM = ['corta', 'inesistente', 'furioso', 'sconfitta'];
  function isBoom(text) { for (var i = 0; i < BOOM.length; i++) if (Q[BOOM[i]] && Q[BOOM[i]].indexOf(text) >= 0) return true; return false; }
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
    $('btxt').textContent = text; b.setAttribute('data-k', boom ? 'boom' : 'round'); b.hidden = false; document.querySelector('header').classList.add('talk');
    drawBubble(b, text, boom);
    b.classList.remove('pop'); void b.offsetWidth; b.classList.add('pop');
    clearTimeout(bubbleT); bubbleT = setTimeout(hideBubble, ms || (2300 + text.length * 25));
  }
  function winKey(n) { return n <= 1 ? 'vittoria1' : n <= 3 ? 'vittoria3' : n <= 5 ? 'vittoria5' : 'vittoria6'; }
  function reactionPool(ev, id) {
    var n = { c: 0, p: 0, a: 0 }; ev.forEach(function (e) { n[e]++; });
    if (n.c === 4) return Q.quasi;
    if (n.c === 0 && n.p === LEN) return Q.anagramma;
    return Q[{ happy: 'contento', neutral: 'neutro', grimace: 'smorfia', furious: 'furioso' }[id]];
  }
  function moodPool() {
    if (state.status === 'won') return Q[winKey(state.rows.length)];
    if (state.status === 'lost') return Q.sconfitta;
    if (!state.rows.length) return Q.inizio;
    return reactionPool(evaluate(state.rows[state.rows.length - 1], SOL.word), mascotId) || Q.neutro;
  }
  function mascotSays() {
    // toccandolo: spesso risponde il troll, altrimenti commenta l'ultima situazione
    say(Math.random() < .45 ? pick(Q.troll) : pick(moodPool()), 3200);
  }


  /* pioggia di peperoncini (canvas, nessuna libreria) */
  var CH = null;
  function chiliRain() {
    if (reduced()) return;
    if (!CH) CH = {
      body: new Path2D('M150 150 C120 250 170 385 300 438 C360 462 420 452 440 424 C380 420 330 360 322 270 C318 210 300 160 238 140 C205 130 162 128 150 150 Z'),
      cap: new Path2D('M142 156 C128 120 160 96 200 100 C232 104 250 124 244 152 C226 142 196 150 142 156 Z'),
      stalk: new Path2D('M196 104 C196 70 214 52 246 46 C240 66 232 82 226 104 Z')
    };
    var cv = $('confetti'), ctx = cv.getContext('2d');
    var W = cv.width = window.innerWidth, H = cv.height = window.innerHeight;
    var cols = ['#e5173f', '#ff3d6e', '#ff5a2d', '#ec2f78'], ps = [], i;
    var N = Math.round(Math.min(56, Math.max(26, W * H / 24000))), K = Math.max(1, Math.min(1.7, Math.min(W, H) / 560));
    for (i = 0; i < N; i++) ps.push({
      x: Math.random() * W, y: -30 - Math.random() * H * .55, vy: (2.6 + Math.random() * 2) * Math.max(1, K * .85), vx: (Math.random() - .5) * .8,
      ph: Math.random() * 6.28, r: Math.random() * 6.28, vr: (Math.random() - .5) * .07, s: (22 + Math.random() * 20) * K, c: cols[i % cols.length]
    });
    var t0 = null;
    function frame(t) {
      if (t0 === null) t0 = t;
      ctx.clearRect(0, 0, W, H);
      var alive = false;
      ps.forEach(function (p) {
        p.ph += .04; p.y += p.vy; p.x += p.vx + Math.sin(p.ph) * .5; p.r += p.vr;
        if (p.y < H + 60) alive = true;
        ctx.save(); ctx.globalAlpha = Math.max(0, Math.min(1, (4200 - (t - t0)) / 900)) * .92; ctx.translate(p.x, p.y); ctx.rotate(p.r); ctx.scale(p.s / 330, p.s / 330); ctx.translate(-280, -295);
        ctx.fillStyle = p.c; ctx.fill(CH.body);
        ctx.fillStyle = '#2a7bff'; ctx.fill(CH.cap); ctx.fill(CH.stalk);
        ctx.restore();
      });
      if (alive && t - t0 < 4200) requestAnimationFrame(frame); else ctx.clearRect(0, 0, W, H);
    }
    requestAnimationFrame(frame);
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
    var main = $('end-main'), more = $('end-more'), src = $('end-src');
    main.className = 'msg'; main.textContent = 'Carico la definizione…'; more.innerHTML = ''; src.hidden = true;
    loadDefs(function (err) {
      var d = !err && window.PARLYTA_DEFS && window.PARLYTA_DEFS[SOL.word];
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
    var done = state.status !== 'playing', n = state.rows.length;
    $('end').hidden = !done;
    if (!done) return;
    var em = $('end-mascot'), eid = state.status === 'won' ? 'victory' : 'defeat';
    var ql = state.status === 'won' ? Q[winKey(n)] : Q.sconfitta;
    $('end-quip').textContent = ql && ql.length ? ql[((state.n || 0) * 7 + n) % ql.length] : '';
    em.hidden = false; em.setAttribute('data-m', eid); em.src = 'img/' + eid + '.webp'; playMascot(em, eid, false);
    $('end-kicker').textContent = state.status === 'won' ? 'Risolto in ' + n + (n === 1 ? ' tentativo' : ' tentativi') : 'Non risolto';
    $('end-word').textContent = displayWord();
    $('end-streak').innerHTML = 'Serie giornaliera: <b>' + stats.streak + '</b>';
    showDefs();
  }

  /* ---------- statistiche ---------- */
  function openStats() {
    var nums = $('stats-nums'); nums.innerHTML = '';
    [[stats.played, 'Giocate'], [stats.played ? Math.round(100 * stats.wins / stats.played) : 0, '% vittorie'],
     [stats.streak, 'Serie attuale'], [stats.max, 'Serie migliore']].forEach(function (x) {
      var d = document.createElement('div'); d.className = 'stat'; d.innerHTML = '<b>' + x[0] + '</b><span>' + x[1] + '</span>'; nums.appendChild(d);
    });
    var dist = $('stats-dist'); dist.innerHTML = '';
    var mx = Math.max.apply(null, stats.dist.concat([1])), hl = state.status === 'won' ? state.rows.length - 1 : -1;
    stats.dist.forEach(function (v, i) {
      var r = document.createElement('div'); r.className = 'drow';
      r.innerHTML = '<span class="n">' + (i + 1) + '</span><div class="bar' + (i === hl ? ' hl' : '') + '" style="width:' + Math.max(8, Math.round(100 * v / mx) * 0.85) + '%">' + v + '</div>';
      dist.appendChild(r);
    });
    fillEnd(); countdown(); show('modal-stats');
  }
  function show(id) { hideBubble(); $(id).hidden = false; }
  function hideAll() { document.querySelectorAll('.modal').forEach(function (m) { m.hidden = true; }); }
  function anyOpen() { return Array.prototype.some.call(document.querySelectorAll('.modal'), function (m) { return !m.hidden; }); }

  /* ---------- condivisione (formato identico a Par🇮🇹le) ---------- */
  function shareText() {
    var dark = document.documentElement.getAttribute('data-theme') === 'dark', hc = !!settings.contrast;
    var sq = { c: hc ? '🟧' : '🟩', p: hc ? '🟦' : '🟨', a: dark ? '⬛' : '⬜' };
    var head = (TEST ? 'Parlyta prova' : 'Parlyta n°' + state.n) + ' ' + (state.status === 'won' ? state.rows.length : 'X') + '/' + TRIES;
    var grid = state.rows.map(function (g) { return evaluate(g, SOL.word).map(function (e) { return sq[e]; }).join(''); }).join('\n');
    return head + '\n\n' + grid;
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
    var text = shareText(), data = { text: text };
    // sul telefono: menu di condivisione del sistema (WhatsApp, Telegram, …); sul computer: copia negli appunti
    if (isMobile() && navigator.share && (!navigator.canShare || navigator.canShare(data))) {
      navigator.share(data).catch(function (err) { if (!err || err.name !== 'AbortError') copyAndTell(text); });
      return;
    }
    copyAndTell(text);
  }
  window.__parlytaShareText = shareText;

  /* ---------- avvio ---------- */
  function countdown() {
    if (LOCKED) {
      var left = Math.floor((new Date(2027, 0, 1, 0, 0, 0) - new Date()) / 1000);
      if (left <= 0) { location.reload(); return; }
      var q = function (x) { return ('0' + x).slice(-2); };
      $('soon-count').textContent = Math.floor(left / 86400) + 'g ' + q(Math.floor(left / 3600) % 24) + 'h ' + q(Math.floor(left / 60) % 60) + 'min ' + q(left % 60) + 's';
      return;
    }
    var n = nowParts();
    if (n[0] !== P[0] || n[1] !== P[1] || n[2] !== P[2]) { location.reload(); return; }
    var now = new Date(), next = new Date(P[0], P[1], P[2] + 1, 0, 0, 0), s = Math.max(0, Math.floor((next - now) / 1000));
    var p = function (x) { return ('0' + x).slice(-2); };
    $('countdown').textContent = Math.floor(s / 3600) + 'h ' + p(Math.floor(s / 60) % 60) + 'min ' + p(s % 60) + 's';
  }

  function init() {
    if (LOCKED) document.body.classList.add('locked');
    if (TEST) $('proof').hidden = false;
    applySettings(); buildBoard(); buildKeyboard();
    if (mq) { if (mq.addEventListener) mq.addEventListener('change', applySettings); else if (mq.addListener) mq.addListener(applySettings); }
    // ripristina la partita di oggi
    state.rows.forEach(function (g, r) { var ev = evaluate(g, SOL.word); reveal(r, g, ev, null, true); noteKeys(g, ev); });
    paintKeys();
    if (state.status === 'won') setMascot('victory', true);
    else if (state.status === 'lost') setMascot('defeat', true);
    else if (state.rows.length) setMascot(mascotFor(evaluate(state.rows[state.rows.length - 1], SOL.word), TRIES - state.rows.length), true);
    else setMascot('neutral', true);
    $('mascot').onclick = function () { this.blur(); mascotSays(); };
    setTimeout(function () { ['victory', 'happy', 'grimace', 'furious', 'defeat'].forEach(function (n) { new Image().src = 'img/' + n + '.webp'; }); }, 900);
    if (state.status !== 'playing') { finish(state.status === 'won', state.rows.length - 1, true); setTimeout(openStats, 400); }
    else if (!LOCKED && !store('parlyta:seen')) { store('parlyta:seen', 1); show('modal-help'); }
    updateOver();

    $('btn-help').onclick = function () { show('modal-help'); };
    $('btn-stats').onclick = openStats;
    $('btn-result').onclick = openStats;
    $('btn-settings').onclick = function () { show('modal-settings'); };
    document.querySelectorAll('[data-close]').forEach(function (b) { b.onclick = hideAll; });
    document.querySelectorAll('.modal').forEach(function (m) { m.addEventListener('mousedown', function (e) { if (e.target === m) hideAll(); }); });
    Array.prototype.forEach.call(document.querySelectorAll('#seg-theme button'), function (b) { b.onclick = function () { setSetting('theme', b.getAttribute('data-v')); }; });
    Array.prototype.forEach.call(document.querySelectorAll('#seg-anim button'), function (b) { b.onclick = function () { setSetting('anim', b.getAttribute('data-v')); }; });
    Array.prototype.forEach.call(document.querySelectorAll('#pal button'), function (b) { b.onclick = function () { setSetting('palette', b.getAttribute('data-p')); }; });
    $('set-contrast').onchange = function () { setSetting('contrast', this.checked); };
    $('btn-share').onclick = doShare;

    document.addEventListener('keydown', function (e) {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.key === 'Escape') return hideAll();
      if (anyOpen()) return;
      if (e.key === 'Enter') { e.preventDefault(); return press('Invio'); }
      if (e.key === 'Backspace') { e.preventDefault(); return press('Canc'); }
      if (e.key.length === 1) {
        var k = normKey(e.key);
        if (/^[a-zàèìòù]$/.test(k)) press(k);
      }
    });
    setInterval(countdown, 1000); countdown();
    // scarica le definizioni mentre si gioca, così sono pronte a fine partita
    setTimeout(function () { loadDefs(function () { }); }, 1200);
  }
  init();
})();
