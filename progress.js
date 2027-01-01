/* PARLYTA — logica dei progressi: XP, livelli, medaglie, statistiche, validazione e unione dei salvataggi.
   Codice puro (niente DOM, niente localStorage): tutto si ricava dallo STORICO CANONICO, mai da contatori incrementali.

   Storico (H):
     daily:     { "<n>": { k: 0..6 (0 = persa), r: ["parola", ...] | null } }      una voce per giorno ufficiale (r assente per i dati piu' vecchi)
     inf:       { "<id>": { id, d: "AAAA-MM-GG", w: "parola", r: [...], k: 0..6 } }  una voce per partita infinita conclusa
     infLegacy: { played, wins, max, dist[6] } | null                               contatori infinita senza storico individuale (non danno XP ne' medaglie)
     medals:    { "<ID>": "AAAA-MM-GG" }                                            sbloccate, permanenti
     counters:  { mad, idle, wall, quip }                                          contatori per obiettivi segreti (reazioni del peperoncino)
     t (facoltativo nei record, giornalieri e infiniti): minuto del giorno (0..1439, fuso ufficiale) in cui la partita e' finita, per le medaglie dell'ora
   Contesto (ctx), fornito dal gioco: epoch, wordOf(n), evaluate(g, a), today (n), todayDone (bool), ns, nowIso. */
(function (root) {
  'use strict';
  var CFG = root.PARLYTA_CFG || {};
  var TRIES = 6;
  var WORD_RE = /^[a-zàèìòù]{5}$/, ID_RE = /^[a-z0-9]{8,24}$/, ISO_RE = /^\d{4}-\d{2}-\d{2}$/;
  var MAX_DAYS = 6000, MAX_INF = 20000;
  function C(path, fb) { var o = CFG, p = path.split('.'); for (var i = 0; i < p.length; i++) { if (!o || o[p[i]] === undefined) return fb; o = o[p[i]]; } return o; }
  function nkeys(o) { return Object.keys(o || {}).map(Number).sort(function (a, b) { return a - b; }); }
  function isInt(x, lo, hi) { return typeof x === 'number' && isFinite(x) && x === Math.floor(x) && x >= lo && x <= hi; }
  function isoReal(s) {         // data ISO che esiste davvero nel calendario (niente 2027-99-99, 2027-02-30)
    if (typeof s !== 'string' || !ISO_RE.test(s)) return false;
    var y = +s.slice(0, 4), m = +s.slice(5, 7), d = +s.slice(8, 10), t = new Date(Date.UTC(y, m - 1, d));
    return y >= 2000 && t.getUTCFullYear() === y && t.getUTCMonth() === m - 1 && t.getUTCDate() === d;
  }
  function isoNext(s) { var t = new Date(Date.UTC(+s.slice(0, 4), +s.slice(5, 7) - 1, +s.slice(8, 10)) + 864e5); return t.toISOString().slice(0, 10); }
  /* contatori vecchi dell'infinita: devono essere possibili (vinte <= giocate, la distribuzione somma alle vittorie, la serie non supera le vittorie) */
  function legacyOk(lg) {
    if (!lg || typeof lg !== 'object' || !Array.isArray(lg.dist) || lg.dist.length !== 6) return false;
    if (!lg.dist.every(function (x) { return isInt(+x, 0, 1e6); }) || !isInt(+lg.played, 0, 1e6) || !isInt(+lg.wins, 0, 1e6) || !isInt(+lg.max || 0, 0, 1e6)) return false;
    var sum = lg.dist.reduce(function (a, b) { return a + (+b); }, 0);
    return +lg.wins <= +lg.played && sum === +lg.wins && (+lg.max || 0) <= +lg.wins;
  }

  var COUNTER_KEYS = ['mad', 'idle', 'wall', 'quip'];
  function emptyCounters() { var c = {}; COUNTER_KEYS.forEach(function (k) { c[k] = 0; }); return c; }
  function emptyHistory() { return { daily: {}, inf: {}, infLegacy: null, medals: {}, counters: emptyCounters() }; }

  /* ---------- griglie ---------- */
  function gridOk(rows, word, k) {
    if (!Array.isArray(rows) || rows.length < 1 || rows.length > TRIES || !WORD_RE.test(word || '')) return false;
    for (var i = 0; i < rows.length; i++) if (typeof rows[i] !== 'string' || !WORD_RE.test(rows[i])) return false;
    var before = rows.slice(0, -1), last = rows[rows.length - 1];
    if (before.indexOf(word) >= 0) return false;                        // dopo la parola giusta non si gioca ancora
    if (k > 0) return rows.length === k && last === word;
    return rows.length === TRIES && last !== word;
  }
  /* ordine tra due risultati dello stesso giorno/partita: > 0 se a e' migliore di b (null = assente) */
  function recCmp(a, b) {
    if (!a) return b ? -1 : 0;
    if (!b) return 1;
    var ra = a.k > 0 ? 2 : 1, rb = b.k > 0 ? 2 : 1;
    if (ra !== rb) return ra - rb;                                        // vittoria prima di sconfitta
    if (a.k > 0 && a.k !== b.k) return b.k - a.k;                         // meno tentativi
    var ga = a.r ? a.r.join(',') : null, gb = b.r ? b.r.join(',') : null;
    if (ga !== gb) {
      if (ga === null) return -1;                                         // a parita': meglio il record con la griglia
      if (gb === null) return 1;
      return ga < gb ? 1 : -1;                                            // poi scelta fissa: A<-B e B<-A arrivano allo stesso record
    }
    var ta = a.t === undefined ? 0 : 1, tb = b.t === undefined ? 0 : 1;
    if (ta !== tb) return ta - tb;                                        // meglio il record che conosce l'ora di fine
    var ka = recKey(a), kb = recKey(b); return ka === kb ? 0 : ka < kb ? 1 : -1;
  }
  function recKey(x) { return JSON.stringify([x.k, x.r || null, x.w || '', x.d || '', x.id || '', x.t === undefined ? null : x.t]); }
  function cloneRec(x) { var o = {}; Object.keys(x).forEach(function (k) { o[k] = Array.isArray(x[k]) ? x[k].slice() : x[k]; }); return o; }
  /* partita in corso / conclusa di oggi: { s: 'playing'|'won'|'lost', rows } */
  var RANK = { won: 2, lost: 1, playing: 0 };
  function todayCmp(a, b) {
    if (RANK[a.s] !== RANK[b.s]) return RANK[a.s] - RANK[b.s];
    var d = a.s === 'won' ? b.rows.length - a.rows.length : a.s === 'playing' ? a.rows.length - b.rows.length : 0;
    if (d) return d;
    var ga = a.rows.join(','), gb = b.rows.join(',');
    return ga === gb ? 0 : ga < gb ? 1 : -1;
  }
  function todayOk(t, word, n) {
    if (!t || t.n !== n || t.w !== word || !Array.isArray(t.r) || t.r.length > TRIES) return false;
    if (t.r.some(function (g) { return typeof g !== 'string' || !WORD_RE.test(g); })) return false;
    var last = t.r[t.r.length - 1];
    if (t.r.slice(0, -1).indexOf(word) >= 0) return false;
    if (t.s === 'playing') return t.r.length < TRIES && last !== word;
    if (t.s === 'won') return t.r.length > 0 && last === word;
    if (t.s === 'lost') return t.r.length === TRIES && last !== word;
    return false;
  }

  /* Un esito storico puo' esistere senza griglia, per esempio nei backup v1.
     Non si inventano tentativi: la griglia vuota e' conclusa soltanto se esiste il record canonico. */
  function dailyRecord(k, rows, t, word, valid) {
    if (!isInt(k, 0, TRIES)) return null;
    var has = gridOk(rows, word, k) && (!valid || rows.every(valid));
    var rec = { k: k, r: has ? rows.slice() : null };
    if (isInt(t, 0, 1439)) rec.t = t;
    return rec;
  }
  function todayRecord(T, valid) {
    if (!T || (T.status !== 'won' && T.status !== 'lost') || !Array.isArray(T.rows)) return null;
    var k = T.status === 'won' ? T.rows.length : 0;
    var r = dailyRecord(k, T.rows, undefined, T.word, valid);
    return r && r.r ? r : null;
  }
  function recoveredRecord(T) {      // marcatore locale ridondante: protegge anche una scrittura interrotta tra stato e storico
    if (!T || !Array.isArray(T.rows) || T.rows.length || !isInt(T.recoveredK, 0, TRIES) || T.status !== (T.recoveredK ? 'won' : 'lost')) return null;
    return { k: T.recoveredK, r: null };
  }
  function applyDailyResult(T, rec) {
    var rows = rec.r || [], status = rec.k > 0 ? 'won' : 'lost', recovered = rec.r ? undefined : rec.k;
    var changed = T.status !== status || T.rows.join(',') !== rows.join(',') || T.recoveredK !== recovered;
    if (changed) T.rows = rows.slice(); T.status = status; T.counted = true;
    if (recovered === undefined) delete T.recoveredK; else T.recoveredK = recovered;
    return changed;
  }

  /* ---------- statistiche giornaliere dallo storico ---------- */
  function dailyStats(daily) {
    var st = { played: 0, wins: 0, streak: 0, max: 0, lastWin: 0, dist: [0, 0, 0, 0, 0, 0] };
    nkeys(daily).forEach(function (n) {
      var k = daily[n].k; st.played++;
      if (k > 0) { st.wins++; st.dist[k - 1]++; st.streak = (st.lastWin === n - 1) ? st.streak + 1 : 1; st.lastWin = n; if (st.streak > st.max) st.max = st.streak; }
      else st.streak = 0;
    });
    return st;
  }
  /* partite infinite: statistiche = storico individuale + contatori vecchi; la serie corrente solo dalle partite individuali */
  function infStats(H) {
    var games = Object.keys(H.inf).sort().map(function (id) { return H.inf[id]; }), lg = H.infLegacy;
    var st = { played: lg ? lg.played : 0, wins: lg ? lg.wins : 0, streak: 0, max: lg ? lg.max : 0, dist: lg ? lg.dist.slice() : [0, 0, 0, 0, 0, 0] }, run = 0;
    games.forEach(function (g) {
      st.played++;
      if (g.k > 0) { st.wins++; st.dist[g.k - 1]++; run++; if (run > st.max) st.max = run; } else run = 0;
    });
    st.streak = run;
    return st;
  }

  /* ---------- XP e livelli ---------- */
  function xpOf(H) {
    var c = CFG.xp || {}, daily = 0, inf = 0, perDay = {};
    Object.keys(H.daily).forEach(function (n) { var k = H.daily[n].k; daily += k > 0 ? c.dailyWin + c.dailyBonus * (TRIES - k) : c.dailyLoss; });
    Object.keys(H.inf).forEach(function (id) { var g = H.inf[id]; perDay[g.d] = (perDay[g.d] || 0) + (g.k > 0 ? c.infWin + c.infBonus * (TRIES - g.k) : c.infLoss); });
    Object.keys(perDay).forEach(function (d) { inf += Math.min(perDay[d], c.infDailyCap); });
    return { xp: daily + inf, daily: daily, inf: inf };
  }
  function levelOf(xp) {
    var L = CFG.levels || [], i = 0;
    for (var j = 0; j < L.length; j++) if (xp >= L[j].xp) i = j;
    var cur = L[i], next = L[i + 1] || null, every = (CFG.stars && CFG.stars.every) || 0;
    var out = { index: i, count: L.length, id: cur.id, name: cur.name, color: cur.color, xp: xp, from: cur.xp, to: next ? next.xp : null, next: next ? next.name : null,
                pct: next ? Math.round(100 * (xp - cur.xp) / (next.xp - cur.xp)) : 100, max: !next, stars: 0, starTo: null };
    if (!next && every > 0) {                                              // oltre l'ultimo livello: stelle senza fine
      out.stars = Math.floor((xp - cur.xp) / every); out.starTo = cur.xp + (out.stars + 1) * every;
      out.from = cur.xp + out.stars * every; out.to = out.starTo; out.pct = Math.round(100 * (xp - out.from) / every);
    }
    return out;
  }

  /* ---------- medaglie ----------
     Regola: i progressi della parola del giorno (vittorie, serie, tentativi, parole, calendario, ora del giorno, situazioni) si ricavano SOLO dalle partite della parola del giorno:
     le partite infinite non li gonfiano. L'infinita ha le sue medaglie (gruppo "Infinita", "Fuori programma" e "Deja vu"), che si ricavano solo da lei. Rango = XP totali, come il livello. */
  function pad2(x) { return (x < 10 ? '0' : '') + x; }
  function nOfIso(ctx, iso) { var a = iso.split('-'); return nOf(ctx, +a[0], +a[1] - 1, +a[2]); }
  function greens(e) { var c = 0; e.forEach(function (x) { if (x === 'c') c++; }); return c; }
  var RARE_RE = /[jkwxy]/, REPEAT_RE = /(.).*\1/, ACCENT_RE = /[àèìòù]/;
  function facts(H, ctx) {
    var cn = (H.counters || {});
    var f = { wins: 0, losses: 0, winsK: [0, 0, 0, 0, 0, 0, 0], infWins: 0, dailyPlayed: 0, words: {}, accented: 0, exotic: 0, twins: 0, frozen: 0, maxStreak: 0, maxPlay: 0, returned: 0,
              quick: 0, anagram: 0, beffato: 0, fromNothing: 0, genius: 0, infMaxDay: 0, bestWeek: 0, monthDone: 0, pioneer: 0, befana: 0, ferragosto: 0, halloween: 0, xmas: 0, friday17: 0, dejavu: 0,
              night: 0, morning: 0, lunch: 0, last: 0, xp: xpOf(H).xp, c: {} };
    COUNTER_KEYS.forEach(function (k) { f.c[k] = cn[k] || 0; });
    var days = nkeys(H.daily), winSet = {};
    function rowsFacts(rows, word, k) {
      if (!rows || !rows.length) return;
      var evs = rows.map(function (g) { return ctx.evaluate(g, word); }), run = 0;
      evs.forEach(function (e) {
        if (e.every(function (x) { return x === 'a'; })) { run++; if (run > f.frozen) f.frozen = run; } else run = 0;
        if (e.every(function (x) { return x === 'p'; })) f.anagram++;
      });
      if (greens(evs[0]) >= 3) f.quick++;
      if (k === 0 && greens(evs[evs.length - 1]) === 4) f.beffato++;                       // sconfitta con quattro lettere giuste all'ultimo colpo
      if (k > 0 && k <= 4 && evs[0].every(function (x) { return x === 'a'; })) f.fromNothing++;
      if (k >= 3 && greens(evs[k - 2]) <= 1) f.genius++;                                    // vittoria dopo un tentativo quasi a vuoto
    }
    function slot(t) {
      if (typeof t !== 'number') return;
      if (t < 300) f.night++; else if (t < 480) f.morning++; else if (t >= 720 && t < 840) f.lunch++; else if (t >= 1430) f.last++;
    }
    function wordFacts(w) {
      f.words[w] = 1;
    }
    days.forEach(function (n) {
      var r = H.daily[n], word = ctx.wordOf(n), p = partsOf(ctx, n);
      f.dailyPlayed++;
      if (n === 1) f.pioneer = 1;
      if (r.k > 0) {
        f.wins++; f.winsK[r.k]++; wordFacts(word); winSet[n] = 1; slot(r.t);
        if (p.m === 0 && p.d === 6) f.befana = 1;
        if (p.m === 7 && p.d === 15) f.ferragosto = 1;
        if (p.m === 9 && p.d === 31) f.halloween = 1;
        if (p.m === 11 && p.d === 25) f.xmas = 1;
        if (p.wd === 4 && p.d === 17) f.friday17 = 1;
      } else f.losses++;
      rowsFacts(r.r, word, r.k);
    });
    // Infinita: alimenta SOLO le sue medaglie (vittorie infinite, partite in un giorno, Deja vu). Non tocca vittorie, sconfitte, parole, righe, ora del giorno della parola del giorno.
    var perDay = {};
    Object.keys(H.inf).forEach(function (id) {
      var g = H.inf[id];
      perDay[g.d] = (perDay[g.d] || 0) + 1;
      if (g.k > 0) {
        f.infWins++;
        try { if (ctx.wordOf(nOfIso(ctx, g.d)) === g.w) f.dejavu = 1; } catch (e) { }       // stessa parola della parola del giorno, nello stesso giorno
      }
    });
    Object.keys(perDay).forEach(function (d) { if (perDay[d] > f.infMaxDay) f.infMaxDay = perDay[d]; });
    Object.keys(f.words).forEach(function (w) {
      if (ACCENT_RE.test(w)) f.accented++;
      if (RARE_RE.test(w)) f.exotic++;
      if (REPEAT_RE.test(w)) f.twins++;
    });
    f.distinct = Object.keys(f.words).length;
    f.maxStreak = dailyStats(H.daily).max;
    // giorni di fila in cui si e' giocato (anche perdendo)
    var run = 0, prev = null;
    days.forEach(function (n) { run = (prev !== null && prev === n - 1) ? run + 1 : 1; prev = n; if (run > f.maxPlay) f.maxPlay = run; });
    // settimana (lun-dom) e mese del calendario con tutte vittorie
    var months = {};
    Object.keys(winSet).forEach(function (key) {
      var n = +key, p = partsOf(ctx, n), w0 = n - p.wd, c = 0, i;
      for (i = 0; i < 7; i++) if (winSet[w0 + i]) c++;
      if (c > f.bestWeek) f.bestWeek = c;
      var mk = p.y + '-' + p.m;
      if (!months[mk]) {
        months[mk] = 1;
        var a = nOf(ctx, p.y, p.m, 1), b = nOf(ctx, p.y, p.m + 1, 1) - 1, all = true;
        for (i = a; i <= b; i++) if (!winSet[i]) { all = false; break; }
        if (all) f.monthDone = 1;
      }
    });
    // Ritorno dall'Inferno: una vittoria dopo una serie di almeno N giorni interrotta
    var need = C('medals.RETURN_STREAK', 7), rs = 0, pv = null, broken = false;
    days.forEach(function (n) {
      var k = H.daily[n].k;
      if (k > 0) {
        if (pv !== null && pv === n - 1) rs++; else { if (rs >= need) broken = true; rs = 1; }
        if (broken && rs === 1) f.returned = 1;
        pv = n;
      } else { if (rs >= need) broken = true; rs = 0; pv = null; }
    });
    return f;
  }

  var GROUPS = [
    { id: 'inizi', name: 'Inizi' }, { id: 'tentativi', name: 'Tentativi' }, { id: 'serie', name: 'Serie' }, { id: 'traguardi', name: 'Traguardi' },
    { id: 'parole', name: 'Parole' }, { id: 'situazioni', name: 'Situazioni' }, { id: 'infinita', name: 'Infinita' }, { id: 'calendario', name: 'Calendario' },
    { id: 'ora', name: 'Ora del giorno' }, { id: 'rango', name: 'Rango' }, { id: 'segrete', name: 'Segrete' }
  ];
  var MEDALS = [];
  /* M(gruppo, id, icona, nome, descrizione (testo o funzione della soglia), soglia, valore dai fatti, segreta?) — le soglie si possono cambiare in config.medals.<ID> */
  function M(group, id, icon, name, desc, goal, val, secret) { MEDALS.push({ group: group, id: id, icon: icon, name: name, desc: desc, goal: function () { return C('medals.' + id, goal); }, val: val, secret: !!secret }); }
  var n_ = function (t) { return function (g) { return t.replace('#', g); }; };
  // Inizi
  M('inizi', 'FIRST_WIN', '🌶️', 'Prima fiammata', 'La tua prima vittoria nella parola del giorno.', 1, function (f) { return f.wins; });
  M('inizi', 'FIRST_INF', '♾️', 'Fuori programma', 'Vinci una partita nella modalità infinita.', 1, function (f) { return f.infWins; });
  M('inizi', 'FIRST_LOSS', '🥵', 'Primo bruciore', 'La tua prima sconfitta. Capita.', 1, function (f) { return f.losses; });
  M('inizi', 'ACCENT', '🎩', 'Con l\'accento', 'Indovina una parola con una lettera accentata.', 1, function (f) { return f.accented; });
  // Tentativi
  M('tentativi', 'LIGHTNING', '⚡', 'Fulmine', 'Vinci al primo tentativo.', 1, function (f) { return f.winsK[1]; });
  M('tentativi', 'EAGLE', '🦅', 'Occhio di falco', 'Vinci in due tentativi o meno.', 1, function (f) { return f.winsK[1] + f.winsK[2]; });
  M('tentativi', 'SNIPER', '🎯', 'Cecchino', n_('# vittorie in tre tentativi o meno.'), 10, function (f) { return f.winsK[1] + f.winsK[2] + f.winsK[3]; });
  M('tentativi', 'REVIVED', '💀', 'Resuscitato', 'Vinci al sesto tentativo.', 1, function (f) { return f.winsK[6]; });
  M('tentativi', 'PHOTOFINISH', '📸', 'Fotofinish', n_('# vittorie al sesto tentativo.'), 5, function (f) { return f.winsK[6]; });
  // Serie
  M('serie', 'ARSONIST', '🔥', 'Piromane', n_('# vittorie di fila nella parola del giorno.'), 7, function (f) { return f.maxStreak; });
  M('serie', 'FUSE', '🧨', 'Miccia accesa', n_('# vittorie di fila nella parola del giorno.'), 14, function (f) { return f.maxStreak; });
  M('serie', 'LUCIFER', '👹', 'Lucifero', n_('# vittorie di fila nella parola del giorno.'), 30, function (f) { return f.maxStreak; });
  M('serie', 'HELL_KING', '👑', 'Re dell\'Inferno', n_('# vittorie di fila nella parola del giorno.'), 100, function (f) { return f.maxStreak; });
  M('serie', 'ETERNAL', '🌋', 'Fiamma eterna', n_('# vittorie di fila nella parola del giorno.'), 365, function (f) { return f.maxStreak; });
  M('serie', 'RETURN', '😈', 'Ritorno dall\'Inferno', 'La prima vittoria dopo una serie di almeno 7 giorni interrotta.', 1, function (f) { return f.returned; });
  M('serie', 'HABIT', '☕', 'Abitudinario', n_('# giorni di fila a giocare la parola del giorno, anche perdendo.'), 7, function (f) { return f.maxPlay; });
  M('serie', 'DEVOTED', '🙏', 'Devoto', n_('# giorni di fila a giocare la parola del giorno, anche perdendo.'), 30, function (f) { return f.maxPlay; });
  M('serie', 'PERFECT_WEEK', '🗓️', 'Settimana perfetta', 'Vinci tutti i 7 giorni di una settimana, da lunedì a domenica.', 7, function (f) { return f.bestWeek; });
  M('serie', 'PERFECT_MONTH', '🏆', 'Mese perfetto', 'Vinci ogni giorno di un mese del calendario.', 1, function (f) { return f.monthDone; });
  // Traguardi
  M('traguardi', 'W10', '🌱', 'Piccantino', n_('# vittorie nella parola del giorno.'), 10, function (f) { return f.wins; });
  M('traguardi', 'W50', '🌿', 'Piccante', n_('# vittorie nella parola del giorno.'), 50, function (f) { return f.wins; });
  M('traguardi', 'W100', '💯', 'Bruciante', n_('# vittorie nella parola del giorno.'), 100, function (f) { return f.wins; });
  M('traguardi', 'W250', '🏅', 'Infuocato', n_('# vittorie nella parola del giorno.'), 250, function (f) { return f.wins; });
  M('traguardi', 'W500', '🥇', 'Incandescente', n_('# vittorie nella parola del giorno.'), 500, function (f) { return f.wins; });
  M('traguardi', 'W1000', '🪙', 'Leggenda', n_('# vittorie nella parola del giorno.'), 1000, function (f) { return f.wins; });
  M('traguardi', 'DAYS100', '🕰️', 'Cento giorni', n_('Gioca la parola del giorno in # giorni diversi.'), 100, function (f) { return f.dailyPlayed; });
  M('traguardi', 'HUMAN_CASE', '🤡', 'Caso umano', n_('# sconfitte nella parola del giorno.'), 10, function (f) { return f.losses; });
  // Parole
  M('parole', 'LECTOR', '📖', 'Lettore', n_('Indovina # parole diverse.'), 25, function (f) { return f.distinct; });
  M('parole', 'ENCYCLOPEDIA', '📚', 'Enciclopedia', n_('Indovina # parole diverse.'), 100, function (f) { return f.distinct; });
  M('parole', 'WIZARD', '🧙', 'Lo stregone', n_('# parole diverse con una lettera accentata.'), 20, function (f) { return f.accented; });
  M('parole', 'EXOTIC', '🌍', 'Esotico', 'Indovina una parola con J, K, W, X o Y.', 1, function (f) { return f.exotic; });
  M('parole', 'TWINS', '👯', 'Gemelle', n_('Indovina # parole con una lettera ripetuta.'), 15, function (f) { return f.twins; });
  // Situazioni
  M('situazioni', 'FROZEN', '🧊', 'Congelato', n_('# tentativi di fila, nella stessa partita, senza nemmeno una lettera giusta o presente.'), 5, function (f) { return f.frozen; });
  M('situazioni', 'BEFFATO', '😤', 'Beffato', 'Perdi con quattro lettere al posto giusto all\'ultimo tentativo.', 1, function (f) { return f.beffato; });
  M('situazioni', 'FROM_NOTHING', '🪄', 'Dal nulla', 'Vinci in quattro tentativi o meno dopo un primo tentativo senza nessuna lettera.', 1, function (f) { return f.fromNothing; });
  M('situazioni', 'QUICK_START', '🏁', 'Pronti, via!', 'Un primo tentativo con almeno tre lettere al posto giusto.', 1, function (f) { return f.quick; });
  M('situazioni', 'ANAGRAM', '🔀', 'Anagramma', 'Un tentativo con tutte e cinque le lettere giuste, ma nessuna al suo posto.', 1, function (f) { return f.anagram; });
  M('situazioni', 'GENIUS', '💡', 'Colpo di genio', 'Vinci dopo un tentativo con una sola lettera giusta, o nessuna (dal terzo tentativo in poi).', 1, function (f) { return f.genius; });
  // Infinita
  M('infinita', 'STUBBORN', '🐂', 'Testardo', n_('# vittorie nella modalità infinita.'), 10, function (f) { return f.infWins; });
  M('infinita', 'MARATHON', '🏃', 'Maratoneta', n_('# vittorie nella modalità infinita.'), 50, function (f) { return f.infWins; });
  M('infinita', 'ENDLESS', '🌌', 'Inesauribile', n_('# vittorie nella modalità infinita.'), 200, function (f) { return f.infWins; });
  M('infinita', 'BINGE', '🍿', 'Non riesco a smettere', n_('# partite infinite in un solo giorno.'), 10, function (f) { return f.infMaxDay; });
  // Calendario
  M('calendario', 'PIONEER', '🚩', 'Pioniere', 'Hai giocato il giorno del lancio, il 1° gennaio 2027.', 1, function (f) { return f.pioneer; });
  M('calendario', 'BEFANA', '🧹', 'La Befana vien di notte', 'Vinci la parola del giorno il 6 gennaio.', 1, function (f) { return f.befana; });
  M('calendario', 'FERRAGOSTO', '🏖️', 'Ferragosto', 'Vinci la parola del giorno il 15 agosto.', 1, function (f) { return f.ferragosto; });
  M('calendario', 'HALLOWEEN', '🎃', 'Dolcetto o scherzetto', 'Vinci la parola del giorno il 31 ottobre.', 1, function (f) { return f.halloween; });
  M('calendario', 'XMAS', '🎄', 'Natale piccante', 'Vinci la parola del giorno il 25 dicembre.', 1, function (f) { return f.xmas; });
  // Ora del giorno (contano dalle parole del giorno finite dopo il lancio)
  M('ora', 'NIGHT_OWL', '🦉', 'Nottambulo', 'Vinci la parola del giorno tra mezzanotte e le 5 del mattino.', 1, function (f) { return f.night; });
  M('ora', 'EARLY_BIRD', '🐓', 'Mattiniero', 'Vinci la parola del giorno tra le 5 e le 8 del mattino.', 1, function (f) { return f.morning; });
  M('ora', 'LUNCH', '🍝', 'Pausa pranzo', 'Vinci la parola del giorno tra le 12 e le 14.', 1, function (f) { return f.lunch; });
  M('ora', 'LAST_SECOND', '⏰', 'Ultimo secondo', 'Vinci la parola del giorno negli ultimi dieci minuti del giorno.', 1, function (f) { return f.last; });
  // Rango (soglie dalla configurazione dei livelli)
  [['R_HABANERO', 3, '🧡'], ['R_SCORPION', 4, '🦂'], ['R_REAPER', 5, '☠️'], ['R_INFERNO', 6, '🔱']].forEach(function (x) {
    var L = CFG.levels && CFG.levels[x[1]];
    if (L) M('rango', x[0], x[2], 'Rango ' + L.name, 'Raggiungi il livello di piccantezza ' + L.name + '.', L.xp, function (f) { return f.xp; });
  });
  // Segrete
  M('segrete', 'MAD', '🤬', 'Ma che cazzo fai?', 'Hai fatto arrabbiare il peperoncino, più di una volta.', 3, function (f) { return f.c.mad; }, true);
  M('segrete', 'SLEEPY', '😴', 'Dormiglione', 'Hai lasciato il peperoncino ad annoiarsi finché non si è addormentato.', 1, function (f) { return f.c.idle; }, true);
  M('segrete', 'WALL', '🎭', 'Quarta parete', 'Hai visto il peperoncino accorgersi di te.', 1, function (f) { return f.c.wall; }, true);
  M('segrete', 'QUIPS', '🗣️', 'Lingua lunga', 'Il peperoncino ha commentato le tue parole, e tu hai insistito.', 10, function (f) { return f.c.quip; }, true);
  M('segrete', 'GLACIATION', '🥶', 'Era glaciale', 'Una partita intera senza azzeccare nemmeno una lettera.', 6, function (f) { return f.frozen; }, true);
  M('segrete', 'CHRONIC', '🍀', 'Sfortuna cronica', 'Beffato per tre volte con quattro lettere giuste su cinque.', 3, function (f) { return f.beffato; }, true);
  M('segrete', 'FRIDAY17', '🐈‍⬛', 'Venerdì 17', 'Vinci la parola del giorno di un venerdì 17.', 1, function (f) { return f.friday17; }, true);
  M('segrete', 'DEJAVU', '🔁', 'Déjà vu', 'Nell\'infinita ti è uscita proprio la parola del giorno, e l\'hai indovinata.', 1, function (f) { return f.dejavu; }, true);
  var MEDAL_IDS = {}; MEDALS.forEach(function (m) { MEDAL_IDS[m.id] = 1; });
  function medalStatus(H, ctx) {
    var f = facts(H, ctx), list = [], newly = [];
    MEDALS.forEach(function (m) {
      var goal = m.goal(), cur = Math.min(goal, m.val(f)), done = cur >= goal, got = (H.medals && H.medals[m.id]) || null;
      if (done && !got) newly.push(m.id);
      list.push({ id: m.id, group: m.group, icon: m.icon, name: m.name, secret: m.secret, desc: typeof m.desc === 'function' ? m.desc(goal) : m.desc, goal: goal, cur: cur, satisfied: done, unlocked: got });
    });
    return { list: list, newly: newly, facts: f };
  }

  /* ---------- statistiche avanzate ---------- */
  function partsOf(ctx, n) { var d = new Date(ctx.epoch + (n - 1) * 864e5); return { y: d.getUTCFullYear(), m: d.getUTCMonth(), d: d.getUTCDate(), wd: (d.getUTCDay() + 6) % 7 }; }
  function nOf(ctx, y, m, d) { return Math.round((Date.UTC(y, m, d) - ctx.epoch) / 864e5) + 1; }
  function avgOver(H, ctx, a, b) {
    var days = nkeys(H.daily), first = days.length ? days[0] : null;
    var last = ctx.todayDone ? ctx.today : ctx.today - 1;
    if (first === null) return { avg: null, days: 0, played: 0, wins: 0, missed: 0 };
    var lo = Math.max(a, first), hi = Math.min(b, last), sum = 0, cnt = 0, played = 0, wins = 0, missed = 0, loss = C('avg.loss', 7), mis = C('avg.missed', 10);
    for (var n = lo; n <= hi; n++) {
      var r = H.daily[n]; cnt++;
      if (r) { played++; if (r.k > 0) { wins++; sum += r.k; } else sum += loss; } else { missed++; sum += mis; }
    }
    return cnt ? { avg: sum / cnt, days: cnt, played: played, wins: wins, missed: missed } : { avg: null, days: 0, played: 0, wins: 0, missed: 0 };
  }
  function advStats(H, ctx, mode) {
    var out = { mode: mode };
    if (mode === 'inf') {
      var s = infStats(H), winSum = 0; s.dist.forEach(function (v, i) { winSum += v * (i + 1); });
      var words = {}; Object.keys(H.inf).forEach(function (id) { if (H.inf[id].k > 0) words[H.inf[id].w] = 1; });
      out.played = s.played; out.wins = s.wins; out.losses = s.played - s.wins; out.pct = s.played ? Math.round(100 * s.wins / s.played) : 0;
      out.dist = s.dist; out.streak = s.streak; out.max = s.max; out.avgWins = s.wins ? winSum / s.wins : null; out.distinct = Object.keys(words).length;
      out.detailed = Object.keys(H.inf).length; out.legacy = H.infLegacy ? H.infLegacy.played : 0;
      return out;
    }
    var d = dailyStats(H.daily), sum = 0; d.dist.forEach(function (v, i) { sum += v * (i + 1); });
    var wset = {}; nkeys(H.daily).forEach(function (n) { if (H.daily[n].k > 0) wset[ctx.wordOf(n)] = 1; });
    out.played = d.played; out.wins = d.wins; out.losses = d.played - d.wins; out.pct = d.played ? Math.round(100 * d.wins / d.played) : 0;
    out.dist = d.dist; out.streak = d.streak; out.max = d.max; out.avgWins = d.wins ? sum / d.wins : null; out.distinct = Object.keys(wset).length;
    var t = ctx.today, p = partsOf(ctx, t);
    out.last7 = avgOver(H, ctx, t - 6, t); out.last30 = avgOver(H, ctx, t - 29, t);
    var w0 = t - p.wd, m0 = nOf(ctx, p.y, p.m, 1), pm0 = nOf(ctx, p.y, p.m - 1, 1);
    out.week = avgOver(H, ctx, w0, w0 + 6); out.prevWeek = avgOver(H, ctx, w0 - 7, w0 - 1);
    out.month = avgOver(H, ctx, m0, nOf(ctx, p.y, p.m + 1, 1) - 1); out.prevMonth = avgOver(H, ctx, pm0, m0 - 1);
    return out;
  }

  /* ---------- importazione: validazione e unione ---------- */
  function normalizeImport(d, ctx) {
    if (!d || typeof d !== 'object' || Array.isArray(d) || d.app !== 'parlyta') throw new Error('formato');
    if (d.v !== 1 && d.v !== 2) throw new Error(isInt(d.v, 3, 1000) ? 'versione' : 'formato');
    if (d.ns !== ctx.ns) throw new Error('ns');
    var F = { daily: {}, today: null, inf: {}, infLegacy: null, medals: {}, counters: emptyCounters(), v: d.v };
    var maxN = ctx.today + 1, minN = ctx.ns === 'prova' ? -100000 : 1, count = 0;       // nel gioco ufficiale non esistono giorni prima del n° 1 (la prova usa i negativi)
    var maxIso = typeof ctx.nowIso === 'string' && isoReal(ctx.nowIso) ? isoNext(ctx.nowIso) : null;      // niente date nel futuro (un giorno di tolleranza)
    function isoGood(x) { return isoReal(x) && (!maxIso || x <= maxIso); }
    function wordsGood(rows) { return !ctx.valid || rows.every(function (g) { return ctx.valid(g); }); }      // ogni riga di una griglia e' una parola del dizionario
    function putDay(n, k, r, t, strict) {
      if (!isInt(n, minN, maxN) || !isInt(k, 0, TRIES)) return;
      if (++count > MAX_DAYS) return;
      var w = ctx.wordOf(n), has = r !== undefined && r !== null;
      if (has && !(gridOk(r, w, k) && wordsGood(r))) { if (strict) return; has = false; }      // file attuale: una griglia incompatibile con l'esito scarta tutto il record
      var rec = { k: k, r: has ? r.slice() : null }; if (isInt(t, 0, 1439)) rec.t = t;
      if (recCmp(rec, F.daily[n] || null) > 0) F.daily[n] = rec;
    }
    if (d.v === 1) { if (d.hist && typeof d.hist === 'object') Object.keys(d.hist).forEach(function (key) { putDay(+key, +d.hist[key], null); }); }
    else if (d.daily && typeof d.daily === 'object') Object.keys(d.daily).forEach(function (key) { var v = d.daily[key]; if (v && typeof v === 'object') putDay(+key, v.k, v.r, v.t, true); });
    if (d.today && typeof d.today === 'object' && Array.isArray(d.today.r) && d.today.r.length <= TRIES && typeof d.today.w === 'string' && typeof d.today.s === 'string' && isInt(d.today.n, minN, maxN)
        && (!ctx.valid || ctx.valid(d.today.w)) && wordsGood(d.today.r)) F.today = { n: d.today.n, w: d.today.w, r: d.today.r.slice(0, TRIES), s: d.today.s };      // anche la griglia di oggi: righe nel dizionario, al massimo 6
    var inf = d.inf;
    if (inf && typeof inf === 'object') {
      var lg = d.v === 1 ? inf : inf.legacy;
      if (legacyOk(lg))
        F.infLegacy = { played: +lg.played, wins: +lg.wins, max: +lg.max || 0, dist: lg.dist.map(Number) };
      if (d.v === 2 && Array.isArray(inf.games)) inf.games.slice(0, MAX_INF).forEach(function (g) {
        if (!g || typeof g !== 'object' || typeof g.id !== 'string' || !ID_RE.test(g.id) || typeof g.d !== 'string' || !isoGood(g.d) || typeof g.w !== 'string' || !WORD_RE.test(g.w) || !isInt(g.k, 0, TRIES)) return;
        if (!gridOk(g.r, g.w, g.k) || (ctx.valid && !ctx.valid(g.w)) || !wordsGood(g.r)) return;           // parola e righe devono esistere nel dizionario
        var rec = { id: g.id, d: g.d, w: g.w, r: g.r.slice(), k: g.k }; if (isInt(g.t, 0, 1439)) rec.t = g.t;
        if (!F.inf[g.id] || recCmp(rec, F.inf[g.id]) > 0) F.inf[g.id] = rec;                              // stesso ID due volte nel file: resta il migliore (non l'ultimo)
      });
    }
    if (d.v === 2) {
      if (d.medals && typeof d.medals === 'object') Object.keys(d.medals).forEach(function (id) { if (MEDAL_IDS[id] && typeof d.medals[id] === 'string' && isoGood(d.medals[id])) F.medals[id] = d.medals[id]; });
      if (d.counters && typeof d.counters === 'object') COUNTER_KEYS.forEach(function (k) { if (isInt(d.counters[k], 0, 100000)) F.counters[k] = d.counters[k]; });
    }
    return F;
  }
  /* L = { H (storico), today: { n, word, rows, status } (mutabile) }; restituisce un riepilogo dei cambiamenti */
  function mergeInto(L, d, ctx) {
    var F = normalizeImport(d, ctx), H = L.H, T = L.today, ch = { days: 0, inf: 0, medals: 0, today: 0, legacy: 0, counters: 0 };
    Object.keys(F.daily).forEach(function (key) {
      var n = +key;
      if (n === T.n) return;                                                  // il giorno in corso lo decide la griglia, sotto
      if (recCmp(F.daily[n], H.daily[n] || null) > 0) { H.daily[n] = cloneRec(F.daily[n]); ch.days++; }
    });
    // Per oggi vale lo stesso ordine dello storico: risultato, tentativi, griglia, ora.
    // La griglia (se esiste) deve appartenere ESATTAMENTE al risultato scelto.
    var cur = H.daily[T.n], fd = F.daily[T.n], best = null, local = todayRecord(T) || recoveredRecord(T);
    var incoming = F.today && todayOk(F.today, T.word, T.n) ? F.today : null;
    var fr = incoming && todayRecord({ word: T.word, status: incoming.s, rows: incoming.r }, ctx.valid);
    var cr = cur && dailyRecord(cur.k, cur.r, cur.t, T.word);
    [cr, fd, local, fr].forEach(function (rec) { if (rec && recCmp(rec, best) > 0) best = rec; });
    if (best) {
      if (applyDailyResult(T, best)) ch.today++;
      if (!cur || cur.k !== best.k || JSON.stringify(cur.r || null) !== JSON.stringify(best.r) || cur.t !== best.t) {
        H.daily[T.n] = cloneRec(best); ch.days++;
      }
    } else if (incoming && incoming.s === 'playing' && todayCmp({ s: incoming.s, rows: incoming.r }, { s: T.status, rows: T.rows }) > 0) {
      T.rows = incoming.r.slice(); T.status = 'playing'; T.counted = false; delete T.recoveredK; ch.today++;
    }
    Object.keys(F.inf).forEach(function (id) {
      var g = F.inf[id], cur = H.inf[id] || null;
      if (!cur) { H.inf[id] = cloneRec(g); ch.inf++; }
      else if (recCmp(g, cur) > 0) { H.inf[id] = cloneRec(g); ch.inf++; }              // stesso ID: record migliore (di norma identico)
    });
    if (F.infLegacy) {                                                        // contatori vecchi dell'infinita: non si sommano, resta quello con piu' partite (a parita': scelta fissa)
      var la = F.infLegacy, lb = H.infLegacy;
      if (!lb || la.played > lb.played || (la.played === lb.played && JSON.stringify(la) > JSON.stringify(lb))) { if (!lb || JSON.stringify(la) !== JSON.stringify(lb)) { H.infLegacy = la; ch.legacy++; } }
    }
    Object.keys(F.medals).forEach(function (id) { var cur = H.medals[id]; if (!cur || F.medals[id] < cur) { if (!cur) ch.medals++; H.medals[id] = F.medals[id]; } });
    COUNTER_KEYS.forEach(function (k) { if (F.counters[k] > (H.counters[k] || 0)) { H.counters[k] = F.counters[k]; ch.counters = 1; } });
    ch.changed = ch.days + ch.inf + ch.medals + ch.today + ch.legacy + (ch.counters || 0);
    return ch;
  }

  root.PARLYTA_PROG = {
    emptyHistory: emptyHistory, gridOk: gridOk, recCmp: recCmp, todayCmp: todayCmp, todayOk: todayOk,
    dailyRecord: dailyRecord, todayRecord: todayRecord, recoveredRecord: recoveredRecord, applyDailyResult: applyDailyResult,
    dailyStats: dailyStats, infStats: infStats, xpOf: xpOf, levelOf: levelOf, facts: facts, MEDALS: MEDALS, medalStatus: medalStatus,
    GROUPS: GROUPS, COUNTER_KEYS: COUNTER_KEYS, advStats: advStats, avgOver: avgOver, normalizeImport: normalizeImport, mergeInto: mergeInto
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = root.PARLYTA_PROG;
})(typeof window !== 'undefined' ? window : globalThis);
