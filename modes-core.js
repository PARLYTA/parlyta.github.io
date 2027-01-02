/* PARLYTA 2.0: motore locale extra, separato da progress.js e dalla partita quotidiana. */
(function(root){
  'use strict';
  var LEN=5, TRIES=6, EPOCH=Date.UTC(2027,0,1), KEY='parly-2026-lessico';
  var window=root;
  function chars(s){return Array.prototype.slice.call(s);}
  function flag(){return true;}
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
  function evaluate(guess, answer) {
    var g = chars(guess), a = chars(answer), res = ['a', 'a', 'a', 'a', 'a'], left = {}, i;
    for (i = 0; i < LEN; i++) { if (g[i] === a[i]) res[i] = 'c'; else left[a[i]] = (left[a[i]] || 0) + 1; }
    for (i = 0; i < LEN; i++) { if (res[i] !== 'c' && left[g[i]] > 0) { res[i] = 'p'; left[g[i]]--; } }
    return res;
  }
  var CLS = { c: 'correct', p: 'present', a: 'absent', x: 'half' };
  /* accento: la vocale senza accento, provata dove la soluzione ha la stessa vocale accentata, e' "mezza giusta" (stato 'x',
     solo nell'aspetto: per punteggio, tensione, medaglie e reazioni resta una lettera assente) */
  var ACCM = { a: ['à'], e: ['è', 'é'], i: ['ì', 'í'], o: ['ò', 'ó'], u: ['ù', 'ú'] };
  function accentView(ev, guess, word) {
    if (!flag('accentHalf')) return ev;
    var g = chars(guess), a = chars(word), left = {}, out = ev.slice(), i, k;
    for (i = 0; i < LEN; i++) if (g[i] !== a[i]) left[a[i]] = (left[a[i]] || 0) + 1;
    for (i = 0; i < LEN; i++) if (ev[i] === 'p') left[g[i]]--;
    // Prima la sede esatta: anche se la vocale liscia risultava gialla per una seconda
    // occorrenza senza accento altrove, la tessera deve segnalare l'accento mancante.
    // La valutazione effettiva (ev) non cambia mai.
    var displaced = [];
    for (i = 0; i < LEN; i++) {
      var vs = ACCM[g[i]];
      if (ev[i] === 'c' || !vs || vs.indexOf(a[i]) < 0 || !(left[a[i]] > 0)) continue;
      if (out[i] === 'p') displaced.push(g[i]);
      out[i] = 'x'; left[a[i]]--;
    }
    // Se c'e' un'altra occorrenza libera della vocale liscia, conserva anche la
    // presenza normale su quella tessera. Non aggiungere mai un giallo in piu'.
    displaced.forEach(function (ch) {
      for (var j = 0; j < LEN; j++) if (g[j] === ch && out[j] === 'a') { out[j] = 'p'; break; }
    });
    // Altrove l'aiuto usa soltanto tessere assenti: un giallo normale ha priorita'.
    for (i = 0; i < LEN; i++) {
      var vs = ACCM[g[i]]; if (out[i] !== 'a' || !vs) continue;
      for (k = 0; k < vs.length; k++) {
        if ((left[vs[k]] || 0) > 0) { out[i] = 'x'; left[vs[k]]--; break; }
      }
    }
    return out;
  }

  var dayFmt=new Intl.DateTimeFormat('en-CA',{timeZone:'Europe/Rome',year:'numeric',month:'2-digit',day:'2-digit'});
  function day(ts){var p={}; dayFmt.formatToParts(new Date(ts)).forEach(function(v){p[v.type]=+v.value;});return dayNumber(p.year,p.month-1,p.day);}
  var pools={};
  function pool(issued){
    if(pools[issued])return pools[issued];
    if(Object.keys(pools).length>20)pools={};
    var skip=new Set();
    // Sfide valide sette giorni; escludiamo 430 giornate dall'emissione, oltre il margine di 400.
    for(var i=0;i<430;i++){var d=new Date(EPOCH+(issued-1+i)*864e5);skip.add(solutionFor(d.getUTCFullYear(),d.getUTCMonth(),d.getUTCDate()).word);}
    var p=ANS.filter(function(w){return !skip.has(w)&&VALID[w];});
    return pools[issued]=p;
  }
  var ordersLocal={};
  function words(issued,seed){
    var key=issued+':'+seed;if(ordersLocal[key])return ordersLocal[key];
    var a=pool(issued).slice(),rnd=mulberry32(seed>>>0);
    for(var j=a.length-1;j>0;j--){var k=Math.floor(rnd()*(j+1)),x=a[j];a[j]=a[k];a[k]=x;}
    if(Object.keys(ordersLocal).length>20)ordersLocal={};
    return ordersLocal[key]=a;
  }
  function word(s){var a=words(s.issued,s.seed);return a[s.index%a.length];}
  function make(mode,seed,now,id,issued){
    if(['inferno','blitz','sfida'].indexOf(mode)<0)throw Error('modalità');
    if(!Number.isInteger(seed)||seed<0||seed>4294967295)throw Error('seed');
    var today=day(now), d=issued===undefined?today:issued;
    if(!Number.isInteger(d)||d<1||d>today||(mode==='sfida'&&today-d>7))throw Error('Sfida scaduta o non valida');
    return {v:1,mode:mode,id:id,issued:d,seed:seed,index:0,rows:[],round:'playing',status:'playing',wins:0,rounds:0,deadline:mode==='blitz'?now+180000:null,rev:0};
  }
  function token(s){return s.issued.toString(36)+'-'+s.seed.toString(16).padStart(8,'0');}
  function parseToken(t,now){var m=/^([0-9a-z]{1,6})-([0-9a-f]{8})$/.exec(t);if(!m)throw Error('Link non valido');var d=parseInt(m[1],36),seed=parseInt(m[2],16);var s=make('sfida',seed,now,'sfida:'+t,d);if(token(s)!==t)throw Error('Link non valido');return s;}
  function hardError(rows,answer,guess){
    var fixed={},min={};
    rows.forEach(function(r){
      var ev=evaluate(r,answer), count={};
      ev.forEach(function(e,i){var c=r[i];if(e==='c')fixed[i]=c;if(e==='c'||e==='p')count[c]=(count[c]||0)+1;});
      Object.keys(count).forEach(function(c){min[c]=Math.max(min[c]||0,count[c]);});
    });
    for(var i of Object.keys(fixed))if(guess[i]!==fixed[i])return 'Mantieni '+fixed[i].toUpperCase()+' in posizione '+(+i+1)+'.';
    for(var c of Object.keys(min))if(chars(guess).filter(function(x){return x===c;}).length<min[c])return 'Usa almeno '+min[c]+' '+c.toUpperCase()+'.';
    return '';
  }
  function expire(s,now){if(s.mode==='blitz'&&s.status==='playing'&&now>=s.deadline){s.status='done';s.rev++;return true;}return false;}
  function attempt(s,g,now){
    if(expire(s,now)||s.status!=='playing'||s.round!=='playing')return {error:'Partita conclusa'};
    if(typeof g!=='string'||g.length!==LEN||!VALID[g])return {error:'Parola non presente nel dizionario'};
    var w=word(s);
    if(s.mode==='inferno'){var err=hardError(s.rows,w,g);if(err)return {error:err};}
    var ev=evaluate(g,w),visual=accentView(ev,g,w);
    s.rows.push(g);s.rev++;
    if(g===w||s.rows.length===TRIES){
      s.round=g===w?'won':'lost';s.rounds++;if(g===w)s.wins++;
      if(s.mode!=='blitz')s.status='done';
    }
    return {raw:ev,visual:visual,round:s.round};
  }
  function next(s,now){
    if(expire(s,now)||s.mode!=='blitz'||s.status!=='playing'||s.round==='playing')return false;
    s.index++;s.rows=[];s.round='playing';s.rev++;return true;
  }
  function validState(s){
    if(!s||s.v!==1||!['inferno','blitz','sfida'].includes(s.mode)||typeof s.id!=='string'||!Number.isInteger(s.seed)||s.seed<0||s.seed>4294967295||!Number.isInteger(s.issued)||s.issued<1||s.issued>100000||!Number.isInteger(s.index)||s.index<0||s.index>2000||!Number.isInteger(s.rev)||s.rev<0||!Array.isArray(s.rows)||s.rows.length>6||!s.rows.every(function(w){return !!VALID[w];})||!['playing','won','lost'].includes(s.round)||!['playing','done'].includes(s.status)||!Number.isInteger(s.wins)||!Number.isInteger(s.rounds)||s.wins<0||s.wins>s.rounds||s.rounds>s.index+1)return false;
    if(s.mode==='blitz'&&(!Number.isFinite(s.deadline)||s.deadline<=0))return false;
    if(s.mode!=='blitz'&&(s.index!==0||s.deadline!==null||(s.status==='playing')!==(s.round==='playing')))return false;
    if(s.rounds!==s.index+(s.round==='playing'?0:1))return false;
    if(s.round==='won'&&s.wins<1)return false;
    if(s.id.length>120||!/^[-a-z0-9:]+$/.test(s.id)||s.id==='constructor'||s.id==='prototype'||s.id==='__proto__')return false;
    if(s.mode==='sfida'&&s.id!=='sfida:'+token(s))return false;
    if(s.issued>day(Date.now())+1)return false;
    var w=word(s),at=s.rows.indexOf(w);
    if(s.round==='won'&&(at<0||at!==s.rows.length-1))return false;
    if(s.round==='lost'&&(at>=0||s.rows.length!==6))return false;
    if(s.round==='playing'&&(at>=0||s.rows.length>=6))return false;
    return true;
  }
  function mergeRecords(a,b){
    var out=Object.assign(Object.create(null),a||{});Object.keys(b||{}).slice(0,5000).forEach(function(id){var v=b[id];if(validState(v)&&v.id===id&&(!out[id]||v.rev>out[id].rev))out[id]=JSON.parse(JSON.stringify(v));});return out;
  }
  root.PARLYTA_MODES={day,word,pool,make,token,parseToken,hardError,attempt,next,expire,evaluate,accentView,validState,mergeRecords,valid:function(w){return !!VALID[w];}};
  if(typeof module!=='undefined'&&module.exports)module.exports=root.PARLYTA_MODES;
})(typeof window!=='undefined'?window:globalThis);
