/* Node: regressione di digitazione e accenti. DOM e timer simulati, nessun progresso reale. */
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const root = path.resolve(__dirname, '..');
const read = f => fs.readFileSync(path.join(root,f),'utf8');
const src = read('game.js').replace(/  init\(\);\s*\}\)\(\);\s*$/, `window.__QA = {
  ANS, VALID, evaluate, accentView, noteKeys, paintKeys, buildBoard, buildKeyboard, resetBoard,
  reveal, press, markCursor, paintRow, normKey, state, settings, XCFG,
  rowEls, keyEls, getCur: () => cur.join(''), getKeys: () => keyState,
  setBusy: b => {busy=b}, setWord: w => {SOL.word=w; state.word=w;}
}; })();`);
assert(src.includes('window.__QA ='));
let checks = 0, pairs = 0;
const storage = {}, ids = new Map(), writes = [], timers = [];
function el() {
  const attrs = new Map(), classes = new Set(), listeners = {}, children = [];
  let val = '';
  return {children, listeners, classes, attrs, style: {}, className:'', blurCount:0,
    get textContent(){return val;}, set textContent(v){val=v; writes.push([this,'text',v]);},
    setAttribute(k,v){attrs.set(k,v); writes.push([this,k,v]);},
    getAttribute(k){return attrs.get(k)??null;},
    removeAttribute(k){attrs.delete(k); writes.push([this,k,null]);},
    classList:{add(...ks){ks.forEach(k=>classes.add(k));}, remove(...ks){ks.forEach(k=>classes.delete(k));},
      toggle(k,on){if(on) classes.add(k); else classes.delete(k); return !!on;}},
    appendChild(n){children.push(n);}, querySelectorAll(s){return children.filter(n=>n.className===s.slice(1));},
    addEventListener(k,f){listeners[k]=f;}, blur(){this.blurCount++;}
  };
}
const get = id=>{if(!ids.has(id))ids.set(id,el());return ids.get(id);};
class Clock extends Date { constructor(...a){super(...(a.length?a:['2027-01-02T12:00:00+01:00']));} static now(){return Date.parse('2027-01-02T12:00:00+01:00');} }
const ctx = {console, TextDecoder, Uint8Array, atob, Intl, Date:Clock,
  Math:Object.create(Math), location:{search:''}, addEventListener(){},
  localStorage:{getItem:k=>storage[k]??null,setItem:(k,v)=>storage[k]=String(v),removeItem:k=>delete storage[k]},
  sessionStorage:{setItem(){},getItem(){return null;}},
  document:{documentElement:el(), body:el(), createElement:el, getElementById:get},
  setTimeout(f,ms){timers.push([f,ms]);return timers.length;}, clearTimeout(){}
};
ctx.window=ctx; vm.createContext(ctx);
for(const f of ['data/config.js','data/answers.js','data/valid.js','data/themes.js','data/battute.js','progress.js']) vm.runInContext(read(f),ctx,{filename:f});
vm.runInContext(src,ctx,{filename:'game.js'});
const q=ctx.__QA;
function check(name,fn){try{fn();checks++;}catch(e){console.error('FAIL',name,e);process.exitCode=1;}}
const view=(g,a)=>q.accentView(q.evaluate(g,a),g,a).join('');
const raw=(g,a)=>q.evaluate(g,a).join('');
check('Regressione: accento esatto e vocale liscia altrove',()=>{
  assert.equal(raw('cento','potrò').at(-1),'p');
  assert.equal(view('cento','potrò').at(-1),'x');
});
check('Duplicata: conserva presenza normale su una seconda occorrenza',()=>{
  assert.equal(raw('oozzz','òzorz'),'papac');
  assert.equal(view('oozzz','òzorz'),'xppac');
});
check('Una sola accentata non produce due mezze',()=>assert.equal([...view('aaaaa','città')].filter(x=>x==='x').length,1));
check('Una vocale accentata già trovata non è riutilizzata',()=>{
  assert.equal(view('àaaaa','città'),'paaaa');
  assert.equal(view('aaaaà','città'),'aaaac');
});
check('Precedenza normale fuori posizione',()=>assert.equal(view('ocent','potrò')[0],'p'));
check('Aiuto fuori posizione',()=>assert.equal(view('vetra','caffè')[1],'x'));
check('Tutte le vocali ammesse, acute comprese',()=>{
  for(const [a,accent] of [['a','à'],['e','è'],['e','é'],['i','ì'],['i','í'],['o','ò'],['o','ó'],['u','ù'],['u','ú']]) {
    assert.equal(view('zzzz'+a,'zzzz'+accent),'ccccx');
    assert.equal(view(a+'zzzz','zzzz'+accent)[0],'x');
  }
});
check('Flag spento',()=>{
  q.XCFG.flags.accentHalf=false; assert.equal(view('cento','potrò'),raw('cento','potrò'));q.XCFG.flags.accentHalf=true;
});
check('Normalizzazione tastiera fisica',()=>{
  for(const [g,a] of [['é','è'],['Á','à'],['í','ì'],['Ó','ò'],['ú','ù']])assert.equal(q.normKey(g),a);
});
const accentBase = {'à':'a','è':'e','é':'e','ì':'i','í':'i','ò':'o','ó':'o','ù':'u','ú':'u'};
function verify(g,a) {
  const ev=q.evaluate(g,a), before=ev.join(''), v=q.accentView(ev,g,a);
  assert.equal(ev.join(''),before);
  // Riferimento indipendente per la valutazione di base: assegna le lettere a posti liberi.
  const available=[...a], reference=Array(5).fill('a');
  for(let i=0;i<5;i++)if(g[i]===a[i]){reference[i]='c';available[i]=null;}
  for(let i=0;i<5;i++)if(reference[i]==='a'){const j=available.indexOf(g[i]);if(j>=0){reference[i]='p';available[j]=null;}}
  assert.equal(before,reference.join(''));
  for(let i=0;i<5;i++){
    assert.equal(v[i]==='c',ev[i]==='c','Non alterare le lettere giuste');
    if(v[i]==='x') assert('aeiou'.includes(g[i]));
  }
  for(const base of 'aeiou'){
    const capacity=available.filter(ch=>accentBase[ch]===base).length;
    const halves=[...v].filter((s,i)=>s==='x'&&g[i]===base).length;
    assert(halves<=capacity,'Non riutilizzare accenti già trovati');
    const present=[...v].filter((s,i)=>s==='p'&&g[i]===base).length;
    const oldPresent=[...ev].filter((s,i)=>s==='p'&&g[i]===base).length;
    assert(present<=oldPresent,'Non inventare presenze');
    const exactUnmatched=[...a].filter((ch,i)=>accentBase[ch]===base&&g[i]===base&&v[i]==='x').length;
    const possible=[...a].filter((ch,i)=>accentBase[ch]===base&&g[i]===base).length;
    // Se tutte le varianti accentate della vocale sono libere, la sede esatta deve prevalere.
    const allAcc=[...a].filter(ch=>accentBase[ch]===base).length;
    if(capacity===allAcc) assert.equal(exactUnmatched,possible);
  }
  pairs++;
}
check('Casistica sintetica: ripetizioni, posizioni, tutte le vocali',()=>{
  let seed=127;
  const alphabet='aaàeeèéiiìooòuuùbc';
  function word(){let w='';for(let i=0;i<5;i++){seed=(Math.imul(seed,1664525)+1013904223)>>>0;w+=alphabet[seed%alphabet.length];}return w;}
  for(let i=0;i<20000;i++)verify(word(),word());
});
check('Dizionario reale: campione deterministico di ogni soluzione accentata',()=>{
  const answers=q.ANS.filter(w=>/[àèìòùéíóú]/.test(w)), valid=Object.keys(q.VALID);
  assert(answers.length>0&&valid.length>1000);
  answers.forEach((a,i)=>{for(let k=0;k<350;k++)verify(valid[(i*1193+k*997)%valid.length],a);});
});

q.buildBoard();q.buildKeyboard();
const btn=k=>get('keyboard').children.flatMap(r=>r.children).find(b=>b.getAttribute('data-k')===k);
const rows=q.rowEls.map(r=>r.querySelectorAll('.tile'));
const tap=(k,detail=1)=>btn(k).listeners.click({detail});
const contents=r=>rows[r].map(t=>t.textContent).join('');
const selected=()=>rows.flat().filter(t=>t.classes.has('cursor'));
check('Raffica reale di handler click: cinque lettere senza timer e senza perdita',()=>{
  q.markCursor();assert.equal(selected()[0],rows[0][0]);
  const start=timers.length;
  for(const [i,k] of [...'caffè'].entries()){
    writes.length=0;tap(k);assert.equal(q.getCur(),'caffè'.slice(0,i+1));assert.equal(contents(0),q.getCur());
    assert(writes.every(([node])=>node===rows[0][i]),'Non riscrivere altre tessere');
  }
  assert.equal(timers.length-start,5,'Timer del backup differito: nessun timer eseguito per accettare i tasti');
  assert.equal(selected().length,0); assert(btn('Invio').classes.has('ready'));
  tap('z'); assert.equal(contents(0),'caffè');
});
check('Cancella e riscrivi immediatamente, lettere ripetute e accenti',()=>{
  for(let i=0;i<5;i++)tap('Canc');
  assert.equal(contents(0),'');assert.equal(selected()[0],rows[0][0]);
  for(const k of 'ttaàa')tap(k);
  tap('Canc');tap('ù'); assert.equal(contents(0),'ttaàù');
  tap('Canc');tap('è'); assert.equal(contents(0),'ttaàè');assert.equal(selected().length,0);
});
check('200 raffiche con inserimento, cancellazione e reset',()=>{
  for(let i=0;i<200;i++){
    q.resetBoard(); q.markCursor();
    for(const k of 'ppàèù')tap(k);
    assert.equal(contents(0),'ppàèù'); assert.equal(q.getCur(),'ppàèù');
    tap('Canc');tap('ì'); assert.equal(contents(0),'ppàèì');
  }
});
check('Blocco durante rivelazione, sblocco senza perdita dopo',()=>{
  q.resetBoard();q.setBusy(true);tap('a');assert.equal(contents(0),'');
  q.setBusy(false);tap('a');assert.equal(contents(0),'a');
});
check('Input fisico usa lo stesso percorso, pressione assistiva mantiene focus',()=>{
  q.resetBoard();for(const k of 'CÀFÉÒ')q.press(q.normKey(k));
  assert.equal(contents(0),'càfèò');
  q.resetBoard();const previous=btn('a').blurCount;
  tap('a',0);assert.equal(contents(0),'a');assert.equal(btn('a').blurCount,previous);
});
check('Ripristino riga bicolore e tastiera con priorità normale',()=>{
  q.resetBoard();q.setWord('potrò');
  const g='cento',v=q.accentView(q.evaluate(g,'potrò'),g,'potrò');
  q.reveal(0,g,v,null,true); q.noteKeys(g,v); q.paintKeys();
  assert.equal(rows[0][4].getAttribute('data-s'),'half');
  assert.match(rows[0][4].getAttribute('aria-label'),/accento/);
  assert.equal(q.getKeys().o,'x');assert(q.keyEls.o.classes.has('half'));
  q.noteKeys('ocent',['p','a','a','a','a']); q.paintKeys();
  assert.equal(q.getKeys().o,'p');
  q.noteKeys('cento',v);q.paintKeys();assert.equal(q.getKeys().o,'p');
});
check('CSS: durata, lettera visibile e bersagli touch stabili',()=>{
  const css=read('style.css');
  assert.match(css,/animation: pop \.11s/);assert.match(css,/@keyframes pop \{[^\n]*\}/);
  assert(!css.match(/@keyframes pop \{[^\n]*opacity/));
  assert.match(css,/@media \(pointer: coarse\) \{\s*#keyboard \.key \{[^}]*transform: none !important/);
});
console.log(JSON.stringify({scenari:checks,confrontiAccentati:pairs,ok:!process.exitCode}));
