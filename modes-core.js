/* PARLYTA 2.0: motore locale extra, separato da progress.js e dalla partita quotidiana. */
(function(root){
  'use strict';
  var LEN=5, TRIES=6, EPOCH=Date.UTC(2027,0,1), KEY='parly-2026-lessico';
  var window=root;
  function chars(s){return Array.prototype.slice.call(s);}
  function decodeAnswers() {
    var bin = atob(window.PARLYTA_ANS), bytes = new Uint8Array(bin.length);
    for (var i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i) ^ KEY.charCodeAt(i % KEY.length);
    var cs = chars(new TextDecoder('utf-8').decode(bytes)), out = [];
    for (var j = 0; j + LEN <= cs.length; j += LEN) out.push(cs.slice(j, j + LEN).join(''));
    return out;
  }
  var ANS = decodeAnswers();
  var VALID = Object.create(null);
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
  function evaluate(guess, answer) {
    var g = chars(guess), a = chars(answer), res = ['a', 'a', 'a', 'a', 'a'], left = {}, i;
    for (i = 0; i < LEN; i++) { if (g[i] === a[i]) res[i] = 'c'; else left[a[i]] = (left[a[i]] || 0) + 1; }
    for (i = 0; i < LEN; i++) { if (res[i] !== 'c' && left[g[i]] > 0) { res[i] = 'p'; left[g[i]]--; } }
    return res;
  }
  // L'indizio accento non deve mai nascondere una lettera realmente presente:
  // nella Proibita il giallo comporta un obbligo esplicito, non solo un colore.
  var ACCM = { a: ['à'], e: ['è','é'], i: ['ì','í'], o: ['ò','ó'], u: ['ù','ú'] };
  function accentView(ev, guess, answer) {
    var out=ev.slice(), left=Object.create(null);
    for(var i=0;i<LEN;i++) if(ev[i]!=='c') left[answer[i]]=(left[answer[i]]||0)+1;
    for(var i=0;i<LEN;i++) if(ev[i]==='p') left[guess[i]]--;
    for(var i=0;i<LEN;i++) if(ev[i]==='a'&&ACCM[guess[i]]&&ACCM[guess[i]].includes(answer[i])&&left[answer[i]]>0) {
      out[i]='x';left[answer[i]]--;
    }
    for(var i=0;i<LEN;i++) if(out[i]==='a'&&ACCM[guess[i]]) {
      var ch=ACCM[guess[i]].find(function(c){return left[c]>0;});
      if(ch){out[i]='x';left[ch]--;}
    }
    return out;
  }

  var dayFmt=new Intl.DateTimeFormat('en-CA',{timeZone:'Europe/Rome',year:'numeric',month:'2-digit',day:'2-digit'});
  function day(ts){var p={};dayFmt.formatToParts(new Date(ts)).forEach(function(v){p[v.type]=+v.value;});return dayNumber(p.year,p.month-1,p.day);}
  var masks3=[],masks4=[];
  for(var m=1;m<32;m++){
    var bits=m.toString(2).replace(/0/g,'').length;
    if(bits===3)masks3.push(m);if(bits===4)masks4.push(m);
  }
  function pattern(w,m){var k='';for(var i=0;i<LEN;i++) k+=(m&(1<<i))?w[i]:'*';return k;}
  var index,eligible,proofs=new Map();
  function getIndex(){
    if(index)return index;
    index=new Map();
    for(var w of Object.keys(VALID)) if(w.length===LEN) for(var m of masks3.concat(masks4)){
      var k=pattern(w,m);if(!index.has(k))index.set(k,[]);index.get(k).push(w);
    }
    return index;
  }
  // Prova costruttiva: sei vicine con 4 posizioni corrette, OPPURE
  // cinque parole con esattamente le stesse 3 posizioni (nessun giallo)
  // e una sesta con 4, che conserva le 3 iniziali. Non tutte le strade vincono.
  function witness(answer){
    if(proofs.has(answer))return proofs.get(answer);
    var idx=getIndex();
    for(var m of masks4){
      var list=idx.get(pattern(answer,m))||[];
      if(list.length>=7){var path=list.filter(function(w){return w!==answer;}).slice(0,6);proofs.set(answer,path);return path;}
    }
    for(var m of masks3){
      var near=null;
      for(var n of masks4) if((m&n)===m){
        near=(idx.get(pattern(answer,n))||[]).find(function(w){return w!==answer;});
        if(near)break;
      }
      if(!near)continue;
      var first=[];
      for(var w of (idx.get(pattern(answer,m))||[])){
        var ev=evaluate(w,answer);
        if(!ev.includes('p')&&ev.filter(function(e){return e==='c';}).length===3)first.push(w);
        if(first.length===5){var path=first.concat(near);proofs.set(answer,path);return path;}
      }
    }
    proofs.set(answer,null);return null;
  }
  var pools=new Map();
  function pool(issued){
    if(pools.has(issued))return pools.get(issued);
    if(!eligible)eligible=Array.from(new Set(ANS)).filter(function(w){return VALID[w]&&witness(w);});
    var skip=new Set();
    for(var i=0;i<430;i++){
      var d=new Date(EPOCH+(issued-1+i)*864e5);
      skip.add(solutionFor(d.getUTCFullYear(),d.getUTCMonth(),d.getUTCDate()).word);
    }
    var out=eligible.filter(function(w){return !skip.has(w);});
    if(pools.size>=20)pools.clear();
    pools.set(issued,out);return out;
  }
  // Snapshot della parola: il calendario o il dizionario possono cambiare dopo l'inizio.
  // Codifica leggera, NON crittografia. Il gioco resta interamente locale.
  function encode(w){return btoa(String.fromCharCode.apply(null,new TextEncoder().encode(w)));}
  function word(s){
    try{return new TextDecoder('utf-8',{fatal:true}).decode(Uint8Array.from(atob(s.code),function(c){return c.charCodeAt(0);}));}catch(e){return '';}
  }
  function make(seed,now,id,avoid){
    if(!Number.isInteger(seed)||seed<0||seed>4294967295)throw Error('Seed non valido');
    var issued=day(now),p=pool(issued);
    if(!p.length)throw Error('Nessuna parola disponibile');
    var i=Math.floor(mulberry32(seed>>>0)()*p.length);
    // Evita una ripetizione immediata; non modifica le partite già esistenti.
    if(p.length>1&&p[i]===avoid)i=(i+1)%p.length;
    return {v:2,mode:'proibita',id:id,issued:issued,seed:seed,code:encode(p[i]),rows:[],round:'playing',reason:null,finished:null,rev:0};
  }
  function constraints(rows,answer){
    var fixed=Object.create(null),min=Object.create(null);
    rows.forEach(function(r){
      var ev=evaluate(r,answer),count=Object.create(null);
      ev.forEach(function(e,i){var c=r[i];if(e==='c')fixed[i]=c;if(e==='c'||e==='p')count[c]=(count[c]||0)+1;});
      Object.keys(count).forEach(function(c){min[c]=Math.max(min[c]||0,count[c]);});
    });
    return {fixed:fixed,min:min};
  }
  function hardError(rows,answer,guess){
    var c=constraints(rows,answer);
    for(var i of Object.keys(c.fixed))if(guess[i]!==c.fixed[i])return 'Mantieni '+c.fixed[i].toUpperCase()+' in posizione '+(+i+1)+'.';
    for(var ch of Object.keys(c.min))if(chars(guess).filter(function(x){return x===ch;}).length<c.min[ch])return 'Inserisci almeno '+c.min[ch]+' '+ch.toUpperCase()+'.';
    return '';
  }
  function isWord(w){return typeof w==='string'&&w.length===LEN&&!!VALID[w];}
  function attempt(s,g,now){
    if(s.round!=='playing')return {error:'Partita conclusa'};
    if(!isWord(g))return {error:'Parola non presente nel dizionario.'};
    if(s.rows.includes(g))return {error:'Hai già utilizzato questa parola.'};
    var w=word(s);
    var err=hardError(s.rows,w,g);if(err)return {error:err};
    var ev=evaluate(g,w),visual=accentView(ev,g,w),correct=ev.filter(function(e){return e==='c';}).length;
    s.rows.push(g);s.rev=s.rows.length;
    if(g===w){s.round='lost';s.reason='forbidden';}
    else if(s.rows.length===TRIES){
      s.round=correct===4?'won':'lost';s.reason=correct===4?'survived':'not-close';
    }
    if(s.round!=='playing')s.finished=day(now);
    return {raw:ev,visual:visual,round:s.round,reason:s.reason};
  }
  function validState(s,now){
    if(!s||s.v!==2||s.mode!=='proibita'||typeof s.id!=='string'||!/^[-a-z0-9:]{1,120}$/.test(s.id)||['constructor','prototype','__proto__'].includes(s.id)||!Number.isInteger(s.seed)||s.seed<0||s.seed>4294967295||!Number.isInteger(s.issued)||s.issued<1||s.issued>day(now===undefined?Date.now():now)||typeof s.code!=='string'||s.code.length>24||!Array.isArray(s.rows)||s.rows.length>TRIES||s.rev!==s.rows.length||!s.rows.every(isWord))return false;
    if(s.finished!==null&&(!Number.isInteger(s.finished)||s.finished<s.issued||s.finished>day(now===undefined?Date.now():now)))return false;
    var w=word(s);if(!isWord(w)||encode(w)!==s.code||!ANS.includes(w)||!witness(w))return false;
    // Rigioca ogni mossa. Vietati salti, doppioni, vittorie inventate o mosse dopo la fine.
    var expected={code:s.code,rows:[],round:'playing',reason:null,finished:null,rev:0};
    for(var g of s.rows)if(attempt(expected,g,s.finished===null?(now===undefined?Date.now():now):EPOCH+(s.finished-1)*864e5+432e5).error)return false;
    if(s.round!==expected.round||s.reason!==expected.reason)return false;
    if(s.round==='playing')return s.finished===null;
    return Number.isInteger(s.finished)&&s.finished>=s.issued&&s.finished<=day(now===undefined?Date.now():now)&&s.finished===expected.finished;
  }
  function mergeRecords(a,b,now){
    var out=Object.create(null);
    for(var source of [a,b])if(source&&typeof source==='object'&&!Array.isArray(source))for(var id of Object.keys(source)){
      var v=source[id];if(!validState(v,now)||v.id!==id)continue;
      var old=out[id];
      if(old&&(old.code!==v.code||old.issued!==v.issued||old.seed!==v.seed))continue;
      // Una conclusione prevale su un tentativo in corso. Non sommare versioni dello stesso ID.
      var rank=function(x){return x.round==='won'?100:x.round==='lost'?50:x.rev;};
      if(!old||rank(v)>rank(old)||rank(v)===rank(old)&&JSON.stringify(v.rows)<JSON.stringify(old.rows))out[id]=JSON.parse(JSON.stringify(v));
    }
    return out;
  }
  // Dati giornalieri 1.0: { giorno: k } oppure { giorno: {k,t} }.
  // Recuperi 2.0: { giornoSaltato: {k, completedAt} }; timestamp reale in ms.
  // La finestra è di 24 ore effettive dalla mezzanotte italiana successiva,
  // anche nelle due notti del cambio d'ora. Prima dell'ultima scadenza niente -1.
  var UNLOCK_TARGET=30,midnights=new Map();
  function midnight(n){
    if(midnights.has(n))return midnights.get(n);
    var utc=EPOCH+(n-1)*864e5,lo=utc-6*3600e3,hi=utc+6*3600e3;
    while(lo<hi){var m=Math.floor((lo+hi)/2);if(day(m)<n)lo=m+1;else hi=m;}
    midnights.set(n,lo);return lo;
  }
  function recoveryWindow(missed){
    var start=midnight(missed+1);return {start:start,end:start+864e5};
  }
  function outcome(value){
    var k=value&&typeof value==='object'?value.k:value;
    return Number.isInteger(k)&&k>=0&&k<=6?k:null;
  }
  function recoveryFor(recoveries,missing,now){
    var r=recoveries&&recoveries[missing],win=recoveryWindow(missing);
    return r&&Number.isFinite(r.completedAt)&&r.completedAt>=win.start&&r.completedAt<win.end&&r.completedAt<=now?outcome(r):null;
  }
  var minuteFmt=new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/Rome',hour:'2-digit',minute:'2-digit',hourCycle:'h23'});
  function localMinute(ts){var p={};minuteFmt.formatToParts(new Date(ts)).forEach(function(v){p[v.type]=+v.value;});return p.hour*60+p.minute;}
  function dailyTime(d,rec,now){
    var start=midnight(d),end=midnight(d+1),t=rec&&typeof rec==='object'?rec.t:undefined;
    if(Number.isInteger(t)&&t>=0&&t<1440){
      var candidates=[start+t*60000,end-(1440-t)*60000].filter(function(x){return x>=start&&x<end&&localMinute(x)===t;});
      if(candidates.length)return Math.min(now,Math.max.apply(null,candidates));
    }
    // I vecchi backup senza orario sono eventi di fine giornata; oggi al più adesso.
    return Math.min(now,end-1);
  }
  function unlockProgress(daily,recoveries,now){
    var count=0,unlockedAt=null,events=[],recoverable=[];
    daily=daily||{};recoveries=recoveries||{};
    var today=day(now);
    if(!Number.isInteger(today)||today<1||today>100000)return {count:0,target:UNLOCK_TARGET,unlocked:false,unlockedAt:null,recoverable:[]};
    for(var d=1;d<=today;d++){
      var k=outcome(daily[d]);
      if(k!==null){if(k>0)events.push({at:dailyTime(d,daily[d],now),delta:1});continue;}
      if(d===today)continue;
      var r=recoveryFor(recoveries,d,now),w=recoveryWindow(d);
      if(r!==null){if(r>0)events.push({at:recoveries[d].completedAt,delta:1});}
      else if(now>=w.end)events.push({at:w.end,delta:-1});
      else if(now>=w.start)recoverable.push(d);
    }
    events.sort(function(a,b){return a.at-b.at||a.delta-b.delta;});
    for(var e of events){
      count=Math.max(0,Math.min(UNLOCK_TARGET,count+e.delta));
      if(count===UNLOCK_TARGET){unlockedAt=day(e.at);break;}
    }
    return {count:count,target:UNLOCK_TARGET,unlocked:unlockedAt!==null,unlockedAt:unlockedAt,recoverable:recoverable};
  }
  var XP_WIN=8,XP_CAP=16;
  function xpOf(records,d){
    var wins=Object.values(records||{}).filter(function(r){return r.round==='won'&&r.finished===d;}).length;
    return Math.min(XP_CAP,wins*XP_WIN);
  }
  root.PARLYTA_MODES={day,word,pool,make,attempt,evaluate,accentView,constraints,hardError,validState,mergeRecords,valid:isWord,xpOf,XP_WIN,XP_CAP,unlockProgress,recoveryWindow,UNLOCK_TARGET};
  // Strumento di verifica in Node, non nell'interfaccia del giocatore.
  if(typeof module!=='undefined'&&module.exports)module.exports=Object.assign({},root.PARLYTA_MODES,{witness,solutionFor});
})(typeof window!=='undefined'?window:globalThis);
