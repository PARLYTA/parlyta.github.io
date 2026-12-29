/* Parlyta — suoni sintetizzati con Web Audio (nessun file audio).
   Spenti di default: finché l'interruttore nelle impostazioni non è attivo non viene creato nemmeno il motore audio. */
(function () {
  'use strict';
  var AC = window.AudioContext || window.webkitAudioContext;
  var on = false, held = false, unlocked = false, ctx = null, master = null, noiseBuf = null;
  var want = { heart: false, fire: false }, timers = { heart: 0, fire: 0 };

  function ready() {                                   // motore audio: solo se acceso e dopo un gesto dell'utente
    if (!on || !unlocked || !AC) return null;
    if (!ctx) {
      try { ctx = new AC(); master = ctx.createGain(); master.gain.value = .55; master.connect(ctx.destination); }
      catch (e) { ctx = null; return null; }
    }
    if (ctx.state === 'suspended') { try { ctx.resume(); } catch (e) { } }
    return ctx;
  }
  function noise() {
    if (noiseBuf) return noiseBuf;
    var n = ctx.sampleRate, b = ctx.createBuffer(1, n, ctx.sampleRate), d = b.getChannelData(0);
    for (var i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
    return (noiseBuf = b);
  }
  /* nota: freq (Hz), inizio (s da ora), durata, forma d'onda, volume, [frequenza finale] */
  function tone(f, t, d, type, v, f2) {
    var c = ready(); if (!c) return;
    var o = c.createOscillator(), g = c.createGain(), t0 = c.currentTime + (t || 0);
    o.type = type || 'sine'; o.frequency.setValueAtTime(f, t0);
    if (f2) o.frequency.exponentialRampToValueAtTime(f2, t0 + d);
    g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(v, t0 + Math.min(.012, d / 3)); g.gain.exponentialRampToValueAtTime(0.0001, t0 + d);
    o.connect(g); g.connect(master); o.start(t0); o.stop(t0 + d + .03);
  }
  function hiss(t, d, v, freq, q, type) {
    var c = ready(); if (!c) return;
    var s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(), t0 = c.currentTime + (t || 0);
    s.buffer = noise(); s.loop = true; f.type = type || 'bandpass'; f.frequency.value = freq; f.Q.value = q || 1;
    g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(v, t0 + .008); g.gain.exponentialRampToValueAtTime(0.0001, t0 + d);
    s.connect(f); f.connect(g); g.connect(master); s.start(t0, Math.random()); s.stop(t0 + d + .03);
  }
  function loops() {                                   // battito e crepitio: solo se acceso, sbloccato e nessuna finestra aperta
    var live = !!(on && ctx && ctx.state === 'running' && !held && !document.hidden);
    if (want.heart && live) {
      if (!timers.heart) { beat(); timers.heart = setInterval(beat, 820); }
    } else if (timers.heart) { clearInterval(timers.heart); timers.heart = 0; }
    if (want.fire && live) {
      if (!timers.fire) timers.fire = setInterval(crackle, 130);
    } else if (timers.fire) { clearInterval(timers.fire); timers.fire = 0; }
  }
  function beat() { tone(62, 0, .16, 'sine', .5, 42); tone(54, .2, .2, 'sine', .38, 38); }
  function crackle() {
    if (Math.random() < .55) hiss(0, .03 + Math.random() * .05, .035 + Math.random() * .05, 1800 + Math.random() * 3600, 2.5);
  }

  var PENTA = [659.25, 783.99, 880, 987.77, 1174.66];
  var S = {
    enable: function (v) {
      on = !!v;
      if (on) { ready(); } else { want.heart = want.fire = false; if (ctx && ctx.state === 'running') { try { ctx.suspend(); } catch (e) { } } }
      loops();
    },
    isOn: function () { return on; },
    hasEngine: function () { return !!ctx; },
    unlock: function () { if (unlocked) return; unlocked = true; if (on) { ready(); loops(); } },   // primo tocco o tasto
    hold: function (v) { held = !!v; loops(); },       // finestra aperta: i loop tacciono
    key: function () { tone(520 + Math.random() * 40, 0, .05, 'triangle', .09); hiss(0, .02, .02, 3000, 1); },
    del: function () { tone(360, 0, .07, 'triangle', .08, 220); },
    nope: function () { tone(150, 0, .09, 'sawtooth', .09); tone(140, .11, .12, 'sawtooth', .09); },
    tile: function (e, i) {
      if (e === 'c') { tone(PENTA[i % 5], 0, .22, 'triangle', .14); tone(PENTA[i % 5] * 2, 0, .16, 'sine', .035); }
      else if (e === 'p') { tone(420, 0, .16, 'sine', .11, 470); tone(630, 0, .1, 'sine', .03); }
      else { tone(170, 0, .12, 'sine', .15, 95); hiss(0, .06, .035, 500, 1, 'lowpass'); }
    },
    near: function () { [1318.5, 1568, 1760, 2093].forEach(function (f, k) { tone(f, k * .06, .3, 'sine', .05); }); },
    win: function () {
      [523.25, 659.25, 783.99, 1046.5].forEach(function (f, k) { tone(f, k * .11, .3, 'triangle', .14); tone(f * 2, k * .11, .2, 'sine', .03); });
      [523.25, 659.25, 783.99, 1046.5].forEach(function (f) { tone(f, .52, 1, 'triangle', .09); });
    },
    lose: function () { tone(220, 0, .9, 'sawtooth', .1, 48); tone(110, .05, .9, 'sine', .22, 40); hiss(0, .5, .06, 260, .7, 'lowpass'); },
    chime: function () { [880, 1174.66, 1760].forEach(function (f, k) { tone(f, k * .12, .5, 'sine', .08); }); },
    rain: function (secs) {
      var n = Math.round((secs || 5) * 5);
      for (var k = 0; k < n; k++) tone(PENTA[(Math.random() * 5) | 0] * (Math.random() < .35 ? 2 : 1), k * (secs || 5) / n + Math.random() * .08, .22, 'sine', .035);
    },
    heart: function (v) { want.heart = !!v; loops(); },
    fire: function (v) { want.fire = !!v; loops(); }
  };
  document.addEventListener('visibilitychange', function () { loops(); if (ctx && !document.hidden && on && ctx.state === 'suspended') { try { ctx.resume(); } catch (e) { } setTimeout(loops, 250); } });
  window.PSND = S;
})();
