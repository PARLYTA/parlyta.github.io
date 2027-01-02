/* Contratti CSS + verifica geometrica delle misure dichiarate.
   Non e' un test di rendering: riproduce le dimensioni previste dalla griglia/flex.
   Non carica il gioco e non accede ad alcun salvataggio. */
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const css = fs.readFileSync(path.join(root, 'style.css'), 'utf8');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const marker = css.indexOf('/* ---- Testata mobile: asse del logo fisso');
assert(marker > 0);
const mobile = css.slice(marker);
assert.match(mobile, /\(max-width: 600px\) and \(orientation: portrait\)/);
assert.match(mobile, /\(min-width: 560px\) and \(max-width: 1000px\) and \(max-height: 599px\) and \(orientation: landscape\) and \(pointer: coarse\)/);
assert.match(mobile, /--header-side: calc\(2 \* var\(--header-icon\) \+ var\(--header-flame-slot\)\)/);
assert.match(mobile, /grid-template-columns: var\(--header-side\) minmax\(0, 1fr\) var\(--header-side\)/);
assert.match(mobile, /column-gap: var\(--header-gap\)/);
assert.match(mobile, /width: min\(100%, clamp\(104px, 36vw, 156px\)\)/);
assert.match(mobile, /header \.side\.right \{ justify-content: flex-end; \}/);
assert.match(mobile, /header \.side \{ min-width: 0; justify-content: flex-start; \}/);
assert.match(mobile, /width: calc\(var\(--header-icon\) \+ var\(--header-flame-slot\)\)/);
assert.match(mobile, /margin-inline: calc\(\(var\(--header-icon\) - 24px\) \/ 2\)/);
assert.match(mobile, /\.sflame b \{ display: none; \}/);
assert.match(mobile, /#sflame-inner-n \{\s*display: block/);
assert.match(html, /<text id="sflame-inner-n" class="sf-num" x="32" y="57" text-anchor="middle" dominant-baseline="central" display="none">0<\/text><\/svg><b id="sflame-n">0<\/b>/);
assert.equal((html.match(/id="sflame-inner-n"/g) || []).length, 1);
assert.match(css.slice(0, marker), /@media \(min-width: 1360px\) and \(min-height: 700px\) \{[\s\S]*?\.sflame\.on \{ display: none; \}/);
const clamp = (lo, v, hi) => Math.min(hi, Math.max(lo, v));
function num(re, src = mobile) {
  const match = src.match(re);
  assert(match, 'Misura attesa mancante: ' + re);
  return Number(match[1]);
}
const icon = num(/--header-icon: (\d+)px/);
const iconSmall = num(/max-width: 360px[\s\S]*?--header-icon: (\d+)px/);
const g = num(/--header-gap: (\d+)px/);
const gTiny = num(/max-width: 300px[\s\S]*?--header-gap: (\d+)px/);
const tinySlot = num(/max-width: 300px[\s\S]*?--header-flame-slot: (\d+)px/);
const flame = mobile.match(/--header-flame-slot: clamp\((\d+)px, (\d+)vw, (\d+)px\)/).slice(1).map(Number);
const mascot = mobile.match(/--mascot: clamp\((\d+)px, (\d+)vw, (\d+)px\)/).slice(1).map(Number);
const lMascot = num(/landscape\) and \(pointer: coarse\) \{\s*header, header\.has-streak \{ --mascot: (\d+)px/);
const svgFactor = num(/width: calc\(var\(--header-flame-slot\) \* ([.\d]+) \* var\(--sc\)\)/);
const maxTier = num(/\.sflame\[data-tier="10"\][^\n]*?--sc: ([.\d]+)/,css);
let total = 0, minLogo = 1000, fullWidth = 0, totalPortrait = 0;
function check(w, leftInset, rightInset, portrait) {
  const i = portrait && w <= 360 ? iconSmall : icon;
  const slot = portrait && w <= 300 ? tinySlot : clamp(flame[0], w*flame[1]/100, flame[2]);
  const gap = portrait && w <= 300 ? gTiny : g;
  const m = portrait ? clamp(mascot[0], w*mascot[1]/100, mascot[2]) : lMascot;
  const edge = portrait ? clamp(6, w*0.032-1, 12) : 8;
  const app = portrait ? Math.min(w,500) : w;
  const content = app - leftInset - rightInset - 2*edge;
  const side = i*2+slot;
  const mid = content-2*(side+gap);
  const desired = clamp(104,w*.36,156);
  const logo = Math.min(mid,desired);
  assert(mid > 0, 'Colonna centrale positiva a ' + w);
  // Sinistra e destra occupano esattamente lo stesso ingombro; ? e ingranaggio sono speculari.
  assert(i+m+2 <= side+1e-8, 'Mascotte nella colonna sinistra a ' + w);
  assert(i+(i+slot) === side, 'Icone destre nella stessa colonna');
  assert(slot*svgFactor*maxTier <= slot+1e-8, 'Fiamma al livello massimo nello slot');
  assert(logo > m && logo > i && logo > slot, 'Logo dominante in larghezza a ' + w);
  const logoLeft = side+gap+(mid-logo)/2;
  assert(Math.abs(logoLeft+logo/2-content/2) < 1e-8, 'Asse matematico a ' + w);
  assert(logoLeft >= side+gap-1e-8 && logoLeft+logo <= content-side-gap+1e-8, 'Nessuna intersezione a ' + w);
  if(portrait && leftInset===0 && rightInset===0 && w>=320) {
    totalPortrait++; minLogo = Math.min(minLogo,logo);
    if(Math.abs(logo-desired)<1e-8) fullWidth++;
    assert(logo >= 100, 'Logo almeno 100 px sui telefoni standard');
    if(w>=375) assert(logo >= desired-0.01, 'Logo a misura originale dai 375 px');
  }
  total++;
}
for(let w=280; w<=600; w++) {
  for(const [a,b] of [[0,0],[6,0],[0,6],[12,12]]) check(w,a,b,true);
}
for(const w of [560,600,640,667,720,740,800,844,900,1000]) {
  for(const [a,b] of [[0,0],[44,0],[0,44],[44,44]]) check(w,a,b,false);
}
console.log(total + ' scenari geometrici superati (modello CSS, non browser); logo a misura originale in ' + fullWidth + '/' + totalPortrait + ' larghezze standard; minimo ' + minLogo.toFixed(1) + ' px.');
