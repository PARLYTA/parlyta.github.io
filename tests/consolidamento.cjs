/* Node: salvataggio bozze, cambio giorno Europe/Rome, backup e dialoghi. Nessun dato reale. */
const assert=require('node:assert/strict'), fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=path.resolve(__dirname,'..'),read=f=>fs.readFileSync(path.join(root,f),'utf8');
const src=read('game.js').replace(/  init\(\);\s*\}\)\(\);\s*$/, `window.__QA={
  D, INF, SK, N_TODAY, state, settings, Q, RARE, VALID, evaluate, accentView, press, buildBoard, buildKeyboard, resetBoard, restoreDraft, flushDraft, countdown, queueDraft, draftIdentity,
  ensureShapes, save, packProgress, doImport, pick, line, endSpeech, situationKey, showDefs, eggWordQuip,
  setBusy:b=>busy=b, setMode:(m,st)=>{MODE=m; state=st; SOL={word:st.word};stats=m==='daily'?D.stats:INF.stats;},
  getCur:()=>cur.join(''), getState:()=>state, setText:t=>{cur=chars(t);queueDraft();}, getChanged:()=>dateChanged, stub:()=>{toast=function(){};},
}; })();`);
assert(src.includes('window.__QA='));
function setup(seed={},time='2027-01-03T22:59:58Z',session={}){
 let now=Date.parse(time),reloads=0,confirm=true;const elems=new Map(),timers=new Map(),scripts=[];let next=0;
 class Clock extends Date{constructor(...a){super(...(a.length?a:[now]));}static now(){return now;}}
 function el(){const attrs={},classes=new Set(),children=[]; return {textContent:'',className:'',innerHTML:'',hidden:true,children,style:{},classList:{add(...ks){ks.forEach(k=>classes.add(k));},remove(...ks){ks.forEach(k=>classes.delete(k));},toggle(k,on){if(on)classes.add(k);else classes.delete(k);}},setAttribute(k,v){attrs[k]=v},getAttribute:k=>attrs[k]??null,removeAttribute(k){delete attrs[k]},appendChild(n){children.push(n)},querySelectorAll:s=>children.filter(n=>n.className===s.slice(1)),addEventListener(){},remove(){},blur(){}};}
 const get=id=>{if(!elems.has(id))elems.set(id,el());return elems.get(id);}, body=el();body.appendChild=n=>scripts.push(n);
 const ctx={console,TextDecoder,Uint8Array,atob,Intl,Date:Clock,Math:Object.create(Math),location:{search:'',reload(){reloads++}},document:{documentElement:el(),body,createElement:el,createTextNode:t=>({textContent:t}),getElementById:get},localStorage:{getItem:k=>seed[k]??null,setItem:(k,v)=>seed[k]=String(v),removeItem:k=>delete seed[k]},sessionStorage:{getItem:k=>session[k]??null,setItem:(k,v)=>session[k]=String(v),removeItem:k=>delete session[k]},addEventListener(){},setTimeout(f,m){timers.set(++next,{f,m});return next;},clearTimeout(i){timers.delete(i)},confirm(){return confirm;},FileReader:class{readAsText(f){this.result=JSON.stringify(f.payload);this.onload();}}};
 ctx.window=ctx;vm.createContext(ctx);
 for(const f of ['data/config.js','data/answers.js','data/valid.js','data/themes.js','data/battute.js','progress.js']) vm.runInContext(read(f),ctx,{filename:f});
 vm.runInContext(src,ctx,{filename:'game.js'});
 let q=ctx.__QA;q.ensureShapes();q.buildBoard();q.buildKeyboard();q.stub();return {q,ctx,get,scripts,seed,session,setTime:x=>now=Date.parse(x),reloads:()=>reloads,confirm:v=>confirm=v,timers};
}
let n=0;
function test(name,fn){try{fn();n++;}catch(e){console.error('FAIL',name,e);process.exitCode=1;}}
test('bozza sopravvive a chiusura/ricarica e non altera statistiche',()=>{
 let a=setup(),q=a.q; q.save();const stats=a.seed[q.SK+'stats'];for(const k of 'caffè')q.press(k);assert.equal(q.getCur(),'caffè');q.flushDraft();
 let b=setup(a.seed);b.q.restoreDraft();assert.equal(b.q.getCur(),'caffè');assert.equal(a.seed[q.SK+'stats'],stats);assert.equal(b.q.D.state.rows.length,0);
 b.q.press('Canc');b.q.flushDraft();let c=setup(a.seed);c.q.restoreDraft();assert.equal(c.q.getCur(),'caff');
});
test('refresh senza timer e senza eventi di uscita: diario immediato',()=>{
 let a=setup(),q=a.q;q.save();for(const k of 'caffè')q.press(k);
 assert.equal(a.seed[q.SK+'draft:daily'],undefined);
 let b=setup(a.seed,'2027-01-03T22:59:58Z',a.session);b.q.restoreDraft();assert.equal(b.q.getCur(),'caffè');
 b.q.press('Canc');let c=setup(a.seed,'2027-01-03T22:59:58Z',a.session);c.q.restoreDraft();assert.equal(c.q.getCur(),'caff');
 for(let i=0;i<4;i++)c.q.press('Canc');let d=setup(a.seed,'2027-01-03T22:59:58Z',a.session);d.q.restoreDraft();assert.equal(d.q.getCur(),'');
});
test('bozza locale più recente ha precedenza su una sessione vecchia',()=>{
 let a=setup();a.q.save();a.q.setText('caffè');a.q.flushDraft();
 let b=setup(a.seed,'2027-01-03T22:59:59Z');b.q.setText('pizza');b.q.flushDraft();
 let c=setup(a.seed,'2027-01-03T22:59:59Z',a.session);c.q.restoreDraft();assert.equal(c.q.getCur(),'pizza');
});
test('sessionStorage non disponibile: fallback immediato',()=>{
 let a=setup();a.q.save();a.ctx.sessionStorage.setItem=()=>{throw Error('bloccato');};a.q.setText('caffè');
 let b=setup(a.seed);b.q.restoreDraft();assert.equal(b.q.getCur(),'caffè');
});
test('bozza stale (nuova riga) non si ripristina',()=>{
 let a=setup();a.q.save();a.q.setText('caffè');a.q.flushDraft();let st=JSON.parse(a.seed[a.q.SK+'state']);st.rows.push('treno');a.seed[a.q.SK+'state']=JSON.stringify(st);
 let b=setup(a.seed);b.q.restoreDraft();assert.equal(b.q.getCur(),'');
});
test('scheda vecchia non sovrascrive una nuova bozza',()=>{
 let a=setup();a.q.save();a.q.setText('caffè');
 let st=JSON.parse(a.seed[a.q.SK+'state']);st.rows.push('treno');a.seed[a.q.SK+'state']=JSON.stringify(st);let b=setup(a.seed);b.q.setText('pizza');b.q.flushDraft();const draft=a.seed[a.q.SK+'draft:daily'];a.q.flushDraft();assert.equal(a.seed[a.q.SK+'draft:daily'],draft);
});
test('infinita ha bozza separata anche dopo reload',()=>{
 let a=setup();a.q.save();a.q.setText('caffè');a.q.flushDraft();
 let st={n:1,id:'game1',word:'treno',rows:[],status:'playing',counted:false};a.q.INF.state=st;a.q.setMode('inf',st);a.q.resetBoard();a.q.setText('pizza');a.q.flushDraft();
 a.q.setMode('daily',a.q.D.state);a.q.resetBoard();a.q.restoreDraft();assert.equal(a.q.getCur(),'caffè');
 a.q.setMode('inf',st);a.q.resetBoard();a.q.restoreDraft();assert.equal(a.q.getCur(),'pizza');
 a.q.setMode('inf',{...st,id:'game2'});a.q.resetBoard();a.q.restoreDraft();assert.equal(a.q.getCur(),'');
});
test('bozza del vecchio giorno non contamina la nuova partita',()=>{
 let a=setup();a.q.save();a.q.setText('caffè');a.q.flushDraft();a.setTime('2027-01-03T23:00:01Z');
 a.q.setText('pizza');a.q.flushDraft();let b=setup(a.seed,'2027-01-03T23:00:01Z');b.q.restoreDraft();assert.equal(b.q.getCur(),'');
});
test('mezzanotte durante rivelazione: rimanda reload, poi aggiorna',()=>{
 let a=setup();a.q.setBusy(true);a.setTime('2027-01-03T23:00:01Z');a.q.countdown();assert.equal(a.reloads(),0);assert(a.q.getChanged());a.q.setBusy(false);a.q.countdown();assert.equal(a.reloads(),1);
});
test('infinita resta attiva oltre mezzanotte',()=>{
 let a=setup();a.q.setMode('inf',{word:'treno',rows:[],status:'playing',id:'id1',n:1});a.setTime('2027-01-03T23:00:01Z');a.q.countdown();assert.equal(a.reloads(),0);assert(a.q.getChanged());
});
test('mezzanotte estiva italiana (CEST)',()=>{
 let a=setup({},'2027-07-01T21:59:58Z');a.q.countdown();assert.equal(a.reloads(),0);a.setTime('2027-07-01T22:00:01Z');a.q.countdown();assert.equal(a.reloads(),1);
});
test('import annullato non scrive alcuna chiave',()=>{
 let a=setup();a.q.save();let d=a.q.packProgress();a.confirm(false);const before=JSON.stringify(a.seed);a.q.doImport({size:100,payload:d});assert.equal(JSON.stringify(a.seed),before);
});
test('import file errato non crea neppure backup',()=>{
 let a=setup();a.q.save();const before=JSON.stringify(a.seed);a.q.doImport({size:100,payload:{app:'altro'}});assert.equal(JSON.stringify(a.seed),before);
});
test('battute uniche, lunghezze e parole raggiungibili',()=>{
 let {q}=setup(),all=[];for(const [k,v] of Object.entries(q.Q)) {
 if(Array.isArray(v)&&typeof v[0]==='string')all.push(...v);
 else if(k==='rare'||k==='situazioni')Object.values(v).forEach(l=>all.push(...l));
 else if(k==='parole')Object.entries(v).forEach(([w,l])=>{assert(q.VALID[w],w);all.push(...l.flat());});
 else if(k==='argomenti')v.forEach(g=>{g.words.forEach(w=>assert(q.VALID[w],w));all.push(...g.lines);});
 }
 assert(all.length>=750);assert.equal(all.length,new Set(all).size);assert(all.every(x=>typeof x==='string'&&x.length<=100)); assert(q.Q.argomenti.reduce((s,g)=>s+g.words.length,0)>400);
});
test('sacchetto anti ripetizione e storico tra riaperture',()=>{
 let a=setup();const pool=a.q.Q.troll,count=pool.length;const seen=new Set();for(let i=0;i<count;i++)seen.add(a.q.pick(pool));assert.equal(seen.size,count);
 let b=setup(a.seed);let recent=JSON.parse(a.seed[a.q.SK+'quip-recent']);assert.equal(recent.length,40);for(let i=0;i<5;i++)assert(b.q.pick(b.q.Q.troll));
});
test('risposta al contesto e non a informazioni ancora nascoste',()=>{
 let a=setup(),q=a.q;q.setMode('daily',{n:1,word:'potrò',rows:[],status:'playing'});
 let v=q.evaluate('cento','potrò');assert.equal(q.situationKey('cento',v,q.accentView(v,'cento','potrò'),[]),'accento');
 assert.equal(q.situationKey('cento',v,v,['cento']),'ripetuta');
 let first=q.evaluate('potra','potrò');assert.equal(q.situationKey('potra',first,first,['caffè']),'rimonta');
 assert.equal(q.situationKey('caffè',q.evaluate('caffè','potrò'),['a','a','a','a','a'],['potra']),'passoIndietro');
});
test('la battuta finale resta identica alla riapertura del risultato',()=>{
 let a=setup();a.q.D.state.status='won';a.q.D.state.rows=[a.q.D.state.word];const msg=a.q.endSpeech();assert(msg);assert.equal(a.q.endSpeech(),msg);
});
test('definizione asincrona vecchia non aggiorna nuova partita',()=>{
 let a=setup();a.q.D.state.status='won';a.q.showDefs(false);assert.equal(a.scripts.length,1);a.q.setMode('inf',{n:1,id:'x',word:'pizza',status:'playing',rows:[]});a.ctx.PARLYTA_DEFS={pizza:['pizza']};const before=a.get('end-main').textContent;a.scripts[0].onload();assert.equal(a.get('end-main').textContent,before);
});
console.log(n+' scenari consolidamento superati');
