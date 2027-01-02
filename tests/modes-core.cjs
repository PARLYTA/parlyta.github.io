const assert=require('node:assert/strict');
global.window=global;
require('../data/answers.js');require('../data/valid.js');require('../data/themes.js');
const M=require('../modes-core.js');
const now=Date.parse('2027-01-02T10:00:00Z'),day=M.day(now);let n=0;
function test(name,fn){fn();n++;console.log('OK '+name);}
const make=(seed=12,id='local-test')=>M.make(seed,now,id);
const copy=s=>JSON.parse(JSON.stringify(s));
function win(s,t=now){for(let g of M.witness(M.word(s)))assert.equal(M.attempt(s,g,t).error,undefined);return s;}
test('Rome midnight and DST',()=>{assert.equal(day,2);assert.equal(M.day(Date.parse('2027-01-02T23:00:00Z')),3);assert.equal(M.day(Date.parse('2027-07-01T22:00:00Z')),183);});
test('all eligible answers are valid, distinct, excluded from near calendar, with a six-move legal path',()=>{
 let p=M.pool(day);assert.ok(p.length>5000);assert.equal(new Set(p).size,p.length);
 let skip=new Set();for(let i=0;i<430;i++){let d=new Date(Date.UTC(2027,0,day+i));skip.add(M.solutionFor(d.getUTCFullYear(),d.getUTCMonth(),d.getUTCDate()).word);}
 for(let w of p){assert.ok(M.valid(w)&&w.length===5);assert.ok(!skip.has(w));let path=M.witness(w);assert.equal(path.length,6);assert.equal(new Set(path).size,6);let seen=[];for(let g of path){assert.ok(M.valid(g));assert.notEqual(g,w);assert.equal(M.hardError(seen,w,g),'');seen.push(g);}assert.equal(M.evaluate(path[5],w).filter(e=>e==='c').length,4);}
 console.log('  Parole con percorso verificato: '+p.length);
});
test('stable word and no immediate repetition',()=>{const a=make(),b=make();assert.equal(M.word(a),M.word(b));assert.equal(M.word(copy(a)),M.word(a));assert.notEqual(M.word(M.make(12,now,'second',M.word(a))),M.word(a));});
test('letter duplicates, exact precedence',()=>assert.deepEqual(M.evaluate('pappa','pasta'),['c','c','a','a','c']));
test('half accent, not an actual mandatory letter',()=>{const ev=M.evaluate('caffe','caffè');assert.deepEqual(M.accentView(ev,'caffe','caffè'),['c','c','c','c','x']);assert.equal(M.constraints(['caffe'],'caffè').min.e,undefined);});
test('yellow is never visually replaced by half accent',()=>{let ev=M.evaluate('caffe','cefèa');let vis=M.accentView(ev,'caffe','cefèa');ev.forEach((v,i)=>{if(v==='p')assert.equal(vis[i],'p');});});
test('correct positions and yellow including multiplicity',()=>{
 assert.match(M.hardError(['pappa'],'pappa','pasta'),/posizione/);
 assert.match(M.hardError(['appla'],'tappa','pasta'),/almeno|posizione/);
 assert.equal(M.hardError(['pappa'],'pappa','pappa'),'');
 assert.equal(M.constraints(['appla'],'tappa').min.p,2);
});
test('secret at first or second attempt is immediate loss, never XP',()=>{for(const pos of [1,2]){let s=make(pos);if(pos===2)M.attempt(s,M.witness(M.word(s))[0],now);let res=M.attempt(s,M.word(s),now);assert.equal(res.round,'lost');assert.equal(res.reason,'forbidden');assert.equal(s.rows.length,pos);assert.ok(M.validState(s,now));assert.equal(M.xpOf({[s.id]:s},day),0);assert.ok(M.attempt(s,M.word(s),now).error);}});
test('six legitimate attempts with 4 correct wins; not before',()=>{let s=make();let path=M.witness(M.word(s));path.forEach((g,i)=>{let r=M.attempt(s,g,now);assert.equal(r.round,i===5?'won':'playing');assert.ok(M.validState(s,now));});assert.equal(s.reason,'survived');assert.equal(M.xpOf({[s.id]:s},day),8);});
test('six legitimate attempts with fewer than four correct lose',()=>{
 let answer,guesses;
 const all=PARLYTA_VALID.split(' ');
 for(let w of M.pool(day).slice(0,200)){let near=all.filter(g=>M.evaluate(g,w).every(e=>e==='a')).slice(0,6);if(near.length===6){answer=w;guesses=near;break;}}
 assert.ok(answer);let s=make();s.code=btoa(String.fromCharCode(...new TextEncoder().encode(answer)));
 for(let g of guesses)assert.ok(!M.attempt(s,g,now).error);
 assert.equal(s.round,'lost');assert.equal(s.reason,'not-close');assert.ok(M.validState(s,now));
});
test('invalid words, repeated guesses and ignored known letters never consume a row',()=>{let s=make();for(let w of ['abc','zzzzz','__proto__',null,'12345']){assert.ok(M.attempt(s,w,now).error);assert.equal(s.rev,0);}let g=M.witness(M.word(s))[0];M.attempt(s,g,now);assert.match(M.attempt(s,g,now).error,/già/);let bad=PARLYTA_VALID.split(' ').find(w=>M.hardError(s.rows,M.word(s),w));assert.ok(M.attempt(s,bad,now).error);assert.equal(s.rows.length,1);});
test('XP cap, completion day rather than issue day, no repeat award',()=>{let b={};for(let i=0;i<5;i++){let s=win(make(i,'id-'+i),now+864e5);b[s.id]=s;}assert.equal(M.xpOf(b,day),0);assert.equal(M.xpOf(b,day+1),16);assert.equal(M.xpOf(M.mergeRecords(b,b,now+864e5),day+1),16);});
test('state validation rejects fake outcomes, invalid dates and duplicate rows',()=>{let s=make();let g=M.witness(M.word(s))[0];for(let patch of [{v:1},{rows:[g,g],rev:2},{round:'won'},{finished:'x'},{finished:Infinity},{code:'invalid'},{seed:-1},{id:'constructor'},{issued:99999},{rev:1}])assert.equal(M.validState({...s,...patch},now),false);});
test('backup merge preserves best version, is idempotent and deterministic on divergent guesses',()=>{let a=make(),b=win(copy(a));let merged=M.mergeRecords({[a.id]:a},{[b.id]:b},now);assert.equal(merged[a.id].round,'won');assert.deepEqual(M.mergeRecords(merged,{[a.id]:a},now),merged);assert.deepEqual(M.mergeRecords(merged,merged,now),merged);});
const streak=n=>Object.fromEntries(Array.from({length:n},(_,i)=>[i+1,3]));
const at=d=>Date.UTC(2027,0,d,12),U=(h,r,d)=>M.unlockProgress(h,r,at(d));
const rec=(d,k,offset=3600000)=>({k,completedAt:M.recoveryWindow(d).start+offset});
test('unlock counts historical daily wins, losses neutral, no negatives',()=>{let h=streak(29);assert.equal(U(h,{},29).count,29);assert.equal(U({...h,30:0},{},30).count,29);assert.equal(U({}, {}, 200).count,0);});
test('skipped day penalty is deferred until the end of the recovery window',()=>{let h=streak(10);assert.equal(U(h,{},11).count,10);assert.equal(U(h,{},12).count,10);assert.equal(U(h,{},13).count,9);assert.equal(U(h,{},14).count,8);assert.deepEqual(U(h,{},12).recoverable,[11]);assert.equal(M.unlockProgress(h,{},M.recoveryWindow(11).end-1).count,10);assert.equal(M.unlockProgress(h,{},M.recoveryWindow(11).end).count,9);});
test('recovery win counts once; lost recovery neutral; late/early recovery not accepted',()=>{let h=streak(10);assert.equal(U(h,{11:rec(11,6)},13).count,11);assert.equal(U(h,{11:rec(11,0)},13).count,10);for(let offset of [-1,864e5])assert.equal(U(h,{11:rec(11,6,offset)},13).count,9);assert.equal(U({...h,11:6},{11:rec(11,6)},13).count,11);});
test('unlock permanent once threshold reached, even after long absence and via recovery',()=>{let h=streak(30);let u=U(h,{},200);assert.equal(u.unlocked,true);assert.equal(u.unlockedAt,30);assert.equal(u.count,30);assert.equal(U(streak(29),{30:rec(30,6)},31).unlockedAt,31);assert.equal(U(streak(29),{},100).unlocked,false);});
test('recovery deadline is exactly 24h even at DST changes',()=>{
 const spring=M.day(Date.parse('2027-03-27T12:00:00Z')),fall=M.day(Date.parse('2027-10-30T12:00:00Z'));
 const a=M.recoveryWindow(spring),b=M.recoveryWindow(fall);
 assert.equal(a.start,Date.parse('2027-03-27T23:00:00Z'));assert.equal(a.end-a.start,864e5);
 assert.equal(b.start,Date.parse('2027-10-30T22:00:00Z'));assert.equal(b.end-b.start,864e5);
 assert.equal(M.day(a.end),spring+2);assert.equal(M.day(b.end),fall+1);
});
console.log(n+' gruppi superati');
