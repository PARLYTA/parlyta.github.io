/* Test della sola presentazione della serie. Node, DOM simulato, nessun dato reale. */
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const root = path.resolve(__dirname, '..');
const read = f => fs.readFileSync(path.join(root, f), 'utf8');
const code = read('game.js').replace(/  init\(\);\s*\}\)\(\);\s*$/, 'window.__QA = { D, updateStreak, N_TODAY, LOCKED }; })();');
assert(code.includes('window.__QA ='));
function setup(iso) {
  class Clock extends Date {
    constructor(...args) { super(...(args.length ? args : [iso])); }
    static now() { return Date.parse(iso); }
  }
  const dom = new Map(), storage = {};
  let writes = 0;
  function el() {
    const classes = new Set(), attrs = {};
    return { textContent: '', offsetWidth: 40, classes, attrs,
      classList: { toggle(k, on) { on ? classes.add(k) : classes.delete(k); }, add(k) { classes.add(k); }, remove(k) { classes.delete(k); } },
      setAttribute(k,v) { attrs[k] = v; }, getAttribute(k) { return attrs[k] || null; },
      style: { setProperty() {} } };
  }
  const get = id => { if (!dom.has(id)) dom.set(id, el()); return dom.get(id); };
  const ctx = { console, TextDecoder, Uint8Array, atob, Intl, Date: Clock,
    location: { search: '' }, Math: Object.create(Math),
    localStorage: { getItem: k => storage[k] ?? null, setItem(k,v) { writes++; storage[k] = String(v); }, removeItem(k) { writes++; delete storage[k]; } },
    setTimeout: () => 0, clearTimeout() {}, addEventListener() {},
    document: { documentElement: el(), body: el(), getElementById: get, createElement: el, querySelector: s => s === 'header' ? get('header') : null }
  };
  ctx.window = ctx; vm.createContext(ctx);
  for (const f of ['data/config.js','data/answers.js','data/valid.js','data/themes.js','data/battute.js','data/defs.js','progress.js']) vm.runInContext(read(f), ctx, { filename: f });
  vm.runInContext(code, ctx, { filename: 'game.js' });
  return { q: ctx.__QA, get, writes: () => writes };
}
let total = 0;
const thresholds = [1,3,5,7,10,14,21,30,50,100];
function scenario(env, n, dayOffset, bump) {
  const {q,get,writes} = env;
  q.D.stats.streak = n; q.D.stats.lastWin = q.N_TODAY + dayOffset;
  const before = JSON.stringify(q.D), writeBefore = writes();
  q.updateStreak(bump);
  assert.equal(JSON.stringify(q.D), before, 'La presentazione non deve modificare i dati');
  assert.equal(writes(), writeBefore, 'Nessuna scrittura su storage');
  const alive = !q.LOCKED && n > 0 && dayOffset >= -1, risk = alive && dayOffset < 0;
  assert.equal(get('header').classes.has('has-streak'), alive);
  for (const id of ['sflame','streak']) {
    assert.equal(get(id).classes.has('on'), alive);
    assert.equal(get(id).classes.has('risk'), risk);
    assert.equal(get(id).attrs['data-tier'], String(Math.max(1, thresholds.filter(t=>n>=t).length)));
  }
  if (bump && alive) assert(get('sflame').classes.has('bump'));
  const short = n > 9999 ? '9999+' : String(n);
  assert.equal(get('sflame-n').textContent, short);
  assert.equal(get('sflame-inner-n').textContent, short);
  assert.equal(get('sflame').attrs['data-d'], String(short.length));
  assert.equal(get('streak-n').textContent, String(n)); // PC invariato
  const label = get('btn-stats').attrs['aria-label'];
  assert.equal(label.includes('Serie: ' + n + ' '), alive);
  assert.equal(label.includes('Gioca oggi'), risk);
  total++;
}
const open = setup('2027-01-10T10:00:00Z');
for (const n of [0,1,2,3,5,7,9,10,14,21,30,50,99,100,999,1000,9999,10000,50000])
  for (const d of [0,-1,-2]) scenario(open,n,d,true);
scenario(setup('2026-12-30T10:00:00Z'),2,0,false);
console.log(total + ' scenari serie superati (DOM simulato)');
