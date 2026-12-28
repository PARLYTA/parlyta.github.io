/* Parlyta — parola italiana del giorno. Nessun server: tutto gira nel browser. */
(function () {
  'use strict';

  var LEN = 5, TRIES = 6;
  var EPOCH = Date.UTC(2026, 11, 28); // giorno n° 1 = 28 dicembre 2026
  var KEY = 'parly-2026-lessico';
  var ACUTE = { 'é': 'è', 'á': 'à', 'í': 'ì', 'ó': 'ò', 'ú': 'ù' };
  var ACCENTS = ['à', 'è', 'ì', 'ò', 'ù'];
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
  function solutionFor(y, m, d) {
    var t = themeFor(y, m, d);
    if (t) return { word: t[0], theme: t[1] };
    var n = dayNumber(y, m, d), N = ANS.length;
    return { word: ANS[(((n - 1) % N) + N) % N], theme: null };
  }
  function nowParts() { var d = new Date(); return [d.getFullYear(), d.getMonth(), d.getDate()]; }

  var P = nowParts();
  var N_TODAY = Math.max(1, dayNumber(P[0], P[1], P[2]));
  var SOL = solutionFor(P[0], P[1], P[2]);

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
  var state = store('parlyta:state');
  if (!state || state.n !== N_TODAY || state.word !== SOL.word) state = { n: N_TODAY, word: SOL.word, rows: [], status: 'playing', counted: false };
  var stats = store('parlyta:stats') || { played: 0, wins: 0, streak: 0, max: 0, lastWin: 0, dist: [0, 0, 0, 0, 0, 0] };
  var cur = [];
  var busy = false;
  var keyState = {};
  var rowEls = [], keyEls = {};

  function save() { store('parlyta:state', state); store('parlyta:stats', stats); }

  /* ---------- aspetto ---------- */
  function applySettings() {
    var dark = settings.dark;
    if (dark === undefined) dark = window.matchMedia && matchMedia('(prefers-color-scheme: dark)').matches;
    document.documentElement.setAttribute('data-theme', dark ? 'dark' : 'light');
    document.documentElement.setAttribute('data-contrast', settings.contrast ? '1' : '0');
    var m = document.querySelector('meta[name=theme-color]'); if (m) m.content = dark ? '#121213' : '#ffffff';
    $('set-dark').checked = !!dark; $('set-contrast').checked = !!settings.contrast;
  }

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
    LAYOUT.forEach(function (keys, idx) {
      var row = document.createElement('div'); row.className = 'krow' + (idx === 3 ? ' acc' : '');
      keys.forEach(function (k) {
        var b = document.createElement('button'); b.type = 'button'; b.className = 'key';
        b.setAttribute('data-k', k);
        if (k === 'Invio') { b.className += ' wide'; b.textContent = 'Invio'; b.setAttribute('aria-label', 'Invio'); }
        else if (k === 'Canc') { b.className += ' wide'; b.innerHTML = '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path fill="currentColor" d="M22 3H7c-.7 0-1.2.3-1.6.9L0 12l5.4 8.1c.4.6.9.9 1.6.9h15c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm-3 12.6L17.6 17 14 13.4 10.4 17 9 15.6l3.6-3.6L9 8.4 10.4 7 14 10.6 17.6 7 19 8.4 15.4 12l3.6 3.6z"/></svg>'; b.setAttribute('aria-label', 'Cancella'); }
        else { b.textContent = k; if (idx === 3) b.className += ' accent'; keyEls[k] = b; }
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
      if (evals) { t.setAttribute('data-s', CLS[evals[i]]); }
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
    if (busy || state.status !== 'playing') return;
    if (k === 'Invio') return submit();
    if (k === 'Canc') { cur.pop(); return paintRow(state.rows.length, cur); }
    if (cur.length < LEN) { cur.push(k); paintRow(state.rows.length, cur); }
  }
  function submit() {
    var r = state.rows.length, guess = cur.join('');
    if (cur.length < LEN) { shake(r); return toast('Lettere insufficienti'); }
    if (!VALID[guess]) { shake(r); return toast('Parola non presente nel dizionario'); }
    var ev = evaluate(guess, SOL.word);
    state.rows.push(guess); cur = []; save();
    reveal(r, guess, ev, function () {
      noteKeys(guess, ev); paintKeys();
      var won = guess === SOL.word;
      if (won) state.status = 'won'; else if (state.rows.length >= TRIES) state.status = 'lost';
      if (state.status !== 'playing') finish(won, r);
      save();
    });
  }
  function shake(r) { var el = rowEls[r]; el.classList.remove('shake'); void el.offsetWidth; el.classList.add('shake'); }
  function reveal(r, guess, ev, done, instant) {
    var tiles = rowEls[r].children, L = chars(guess);
    if (instant) { paintRow(r, L, ev); return done && done(); }
    busy = true;
    for (var i = 0; i < LEN; i++) (function (i) {
      setTimeout(function () {
        tiles[i].classList.add('flip');
        setTimeout(function () { tiles[i].textContent = L[i]; tiles[i].setAttribute('data-s', CLS[ev[i]]); }, 250);
      }, i * 280);
    })(i);
    setTimeout(function () { busy = false; for (var j = 0; j < LEN; j++) tiles[j].classList.remove('flip'); done && done(); }, LEN * 280 + 300);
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
    if (quiet) return;
    var praise = ['Fantastico!', 'Magnifico!', 'Ottimo!', 'Bene!', 'Così così', 'Per un pelo!'];
    if (won) {
      toast(praise[state.rows.length - 1], 2000);
      var tiles = rowEls[r].children;
      for (var i = 0; i < LEN; i++) (function (i) { setTimeout(function () { tiles[i].classList.add('bounce'); }, i * 100); })(i);
    } else toast(displayWord().toUpperCase(), 3500);
    setTimeout(function () { openStats(); }, 1800);
  }
  function displayWord() { return (window.PARLYTA_DISP && window.PARLYTA_DISP[SOL.word]) || SOL.word; }

  function loadDefs(cb) {
    if (window.PARLYTA_DEFS) return cb();
    var s = document.createElement('script'); s.src = 'data/defs.js';
    s.onload = function () { cb(); }; s.onerror = function () { cb(true); };
    document.body.appendChild(s);
  }
  function fillEnd() {
    var done = state.status !== 'playing';
    $('end').hidden = !done; $('after').hidden = !done;
    if (!done) return;
    $('end-title').textContent = state.status === 'won' ? 'Hai indovinato!' : 'Peccato!';
    $('end-word').textContent = displayWord();
    $('end-theme').hidden = !SOL.theme; if (SOL.theme) $('end-theme').textContent = 'Parola a tema: ' + SOL.theme;
    var ul = $('end-defs'); ul.innerHTML = '';
    loadDefs(function (err) {
      var d = !err && window.PARLYTA_DEFS && window.PARLYTA_DEFS[SOL.word];
      ul.innerHTML = '';
      (d || ['definizione non disponibile (apri il gioco online per leggerla)']).forEach(function (t) {
        var li = document.createElement('li'); li.textContent = t; ul.appendChild(li);
      });
      var ed = window.PARLYTA_ED && window.PARLYTA_ED.indexOf(SOL.word) >= 0;
      $('end-src').hidden = false;
      $('end-src').textContent = ed ? 'Definizione redazionale.' : 'Fonte: Wikizionario (CC BY-SA 4.0).';
    });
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
    fillEnd(); show('modal-stats');
  }
  function show(id) { $(id).hidden = false; }
  function hideAll() { document.querySelectorAll('.modal').forEach(function (m) { m.hidden = true; }); }
  function anyOpen() { return Array.prototype.some.call(document.querySelectorAll('.modal'), function (m) { return !m.hidden; }); }

  /* ---------- condivisione (formato identico a Par🇮🇹le) ---------- */
  function shareText() {
    var dark = document.documentElement.getAttribute('data-theme') === 'dark', hc = !!settings.contrast;
    var sq = { c: hc ? '🟧' : '🟩', p: hc ? '🟦' : '🟨', a: dark ? '⬛' : '⬜' };
    var head = 'Parlyta n°' + state.n + ' ' + (state.status === 'won' ? state.rows.length : 'X') + '/' + TRIES;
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
  window.__parlytaShareText = shareText;

  /* ---------- avvio ---------- */
  function countdown() {
    var n = nowParts();
    if (n[0] !== P[0] || n[1] !== P[1] || n[2] !== P[2]) { location.reload(); return; }
    var now = new Date(), next = new Date(P[0], P[1], P[2] + 1, 0, 0, 0), s = Math.max(0, Math.floor((next - now) / 1000));
    var p = function (x) { return ('0' + x).slice(-2); };
    $('countdown').textContent = p(Math.floor(s / 3600)) + ':' + p(Math.floor(s / 60) % 60) + ':' + p(s % 60);
  }

  function init() {
    applySettings(); buildBoard(); buildKeyboard();
    if (SOL.theme) { $('theme-tag').hidden = false; $('theme-tag').innerHTML = 'Parola a tema: <b></b>'; $('theme-tag').querySelector('b').textContent = SOL.theme; }
    // ripristina la partita di oggi
    state.rows.forEach(function (g, r) { var ev = evaluate(g, SOL.word); reveal(r, g, ev, null, true); noteKeys(g, ev); });
    paintKeys();
    if (state.status !== 'playing') { finish(state.status === 'won', state.rows.length - 1, true); }
    else if (!store('parlyta:seen')) { store('parlyta:seen', 1); show('modal-help'); }
    if (state.status !== 'playing') setTimeout(openStats, 400);

    $('btn-help').onclick = function () { show('modal-help'); };
    $('btn-stats').onclick = openStats;
    $('btn-settings').onclick = function () { show('modal-settings'); };
    document.querySelectorAll('[data-close]').forEach(function (b) { b.onclick = hideAll; });
    document.querySelectorAll('.modal').forEach(function (m) { m.addEventListener('mousedown', function (e) { if (e.target === m) hideAll(); }); });
    $('set-dark').onchange = function () { settings.dark = this.checked; store('parlyta:settings', settings); applySettings(); };
    $('set-contrast').onchange = function () { settings.contrast = this.checked; store('parlyta:settings', settings); applySettings(); };
    $('btn-share').onclick = function () { copy(shareText()).then(function (ok) { toast(ok ? 'Risultati copiati' : 'Copia non riuscita', 2000); }); };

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
  }
  init();
})();
