/* Proibita 2.0 — interfaccia locale, separata dai progressi ufficiali della 1.0.
   Usa solo in lettura lo storico giornaliero; la beta non accredita XP globali. */
(function(){
'use strict';
const M=window.PARLYTA_MODES,Q=window.PARLYTA_QUIPS||{},$=id=>document.getElementById(id);
const PREVIEW=new URLSearchParams(location.search).has('anteprima');
const PREFIX=PREVIEW?'parlyta-prova:proibita:':'parlyta-v2:proibita:',KEY=PREFIX+'records',DRAFT=PREFIX+'draft';
const dailyURL=PREVIEW?'./?anteprima':'./';
document.querySelectorAll('.mode-day-link,#mode-back').forEach(a=>a.href=dailyURL);
let settings={};try{settings=JSON.parse(localStorage.getItem('parlyta:settings')||'{}')||{};}catch(e){}
const snd=window.PSND||{}, sound=(k,...args)=>{if(settings.sound&&typeof snd[k]==='function')snd[k](...args);};
if(snd.enable)snd.enable(settings.sound===true);
const bookEmpty=()=>Object.create(null),clone=o=>JSON.parse(JSON.stringify(o));
let book=bookEmpty(),s=null,cur='',openId=null,modalFocus=null,known={fixed:{},min:{}},storageWarning=false;
let draftsTimer=null,recent=[],finalLine='',definitionPromise;
const rows=[],keys={},R={a:1,x:1.5,p:2,c:3},CLS={a:'absent',p:'present',c:'correct',x:'half'};
const LABEL={a:'assente',p:'presente in un altro posto, da riutilizzare',c:'posizione corretta, da mantenere',x:'vocale presente con accento, solo indizio'};
function readJSON(key,storage=localStorage){try{return JSON.parse(storage.getItem(key)||'null');}catch(e){return null;}}
function rawBook(){return readJSON(KEY)||bookEmpty();}
function read(){return M.mergeRecords(book,rawBook());}
function write(next){
 try{localStorage.setItem(KEY,JSON.stringify(next));storageWarning=false;return true;}catch(e){storageWarning=true;return false;}
}
function feedback(t,error=false){$('mode-feedback').textContent=t;$('mode-feedback').dataset.error=error?'1':'0';}
function progress(){
 const h=readJSON('parlyta-v2:stats'),d=Object.create(null);
 for(const [n,k] of Object.entries(h&&h.hist||{}))d[n]={k,t:h.t&&h.t[n]};
 const today=M.day(Date.now()),st=readJSON('parlyta-v2:state');
 // In caso di scrittura interrotta, conta anche uno stato odierno concluso coerente.
 if(st&&st.n===today&&Array.isArray(st.rows)&&st.rows.every(M.valid)&&!Object.hasOwn(d,today)){
   if(st.status==='won'&&st.rows.length>=1&&st.rows.length<=6&&st.rows.at(-1)===st.word)d[today]=st.rows.length;
   else if(st.status==='lost'&&st.rows.length===6&&!st.rows.includes(st.word))d[today]=0;
 }
 return M.unlockProgress(d,readJSON('parlyta-v2:recoveries'),Date.now());
}
function active(){return Object.values(book).filter(x=>x.round==='playing').sort((a,b)=>b.issued-a.issued||b.rev-a.rev||a.id.localeCompare(b.id))[0];}
function latestDone(){return Object.values(book).filter(x=>x.round!=='playing').sort((a,b)=>b.finished-a.finished||b.id.localeCompare(a.id))[0];}
function refreshUnlock(){
 const p=progress(),can=p.unlocked||PREVIEW;
 $('mode-lock-count').textContent=p.count+'/'+p.target;
 $('mode-lock-meter').value=p.count;
 $('mode-lock-title').textContent=p.unlocked?'Modalità sbloccata per sempre':'Sblocco permanente';
 $('mode-lock-detail').textContent=p.unlocked?'Hai raggiunto 30 vittorie nette. Puoi giocare quando vuoi.':'Ogni vittoria giornaliera o recuperata: +1. Se non concludi la partita entro il recupero, −1. Una sconfitta giocata non toglie punti.';
 $('mode-lock-expiry').hidden=p.unlocked;
 $('mode-start').disabled=!can;
 $('mode-start').textContent=!can?'Bloccata · mancano '+(p.target-p.count):active()?'Riprendi la partita':'Inizia a giocare';
 $('mode-preview').hidden=!PREVIEW;
 return can;
}
function showModal(id){
 if(openId)$(openId).hidden=true;else modalFocus=document.activeElement;
 openId=id;$(id).hidden=false;$('app').inert=true;
 const focus=$(id).querySelector('.close');if(focus)focus.focus();
}
function hideModal(){
 if(!openId)return;$(openId).hidden=true;openId=null;$('app').inert=false;
 if(modalFocus&&modalFocus.isConnected&&!modalFocus.closest('[hidden]'))modalFocus.focus();modalFocus=null;
}
function showPicker(){book=read();refreshUnlock();showModal('mode-picker');}
function closePicker(){if(!s){location.href=dailyURL;return;}hideModal();}
function identity(){return s?s.id+'|'+s.rows.join(','):'';}
function validDraft(d){return d&&d.identity===identity()&&typeof d.text==='string'&&/^[a-zàèìòù]{0,5}$/.test(d.text)&&Number.isFinite(d.at);}
function restoreDraft(){
 const a=readJSON(DRAFT,sessionStorage),b=readJSON(DRAFT),d=[a,b].filter(validDraft).sort((a,b)=>b.at-a.at)[0];
 cur=s&&s.round==='playing'&&d?d.text:'';
}
function flushDraft(d){
 clearTimeout(draftsTimer);draftsTimer=null;if(!validDraft(d)||!s||s.round!=='playing')return;
 // Non sovrascrivere una bozza dopo che una seconda scheda ha avanzato.
 const current=rawBook()[s.id];if(current&&JSON.stringify(current.rows)!==JSON.stringify(s.rows))return;
 const prev=readJSON(DRAFT);if(validDraft(prev)&&prev.at>d.at)return;
 try{localStorage.setItem(DRAFT,JSON.stringify(d));}catch(e){}
}
let pendingDraft;
function queueDraft(){
 if(!s||s.round!=='playing')return;
 pendingDraft={identity:identity(),text:cur,at:Date.now()};
 clearTimeout(draftsTimer);
 try{sessionStorage.setItem(DRAFT,JSON.stringify(pendingDraft));draftsTimer=setTimeout(()=>flushDraft(pendingDraft),120);}
 catch(e){flushDraft(pendingDraft);}
}
function syncBeforeMove(){
 const next=read(),other=next[s.id];book=next;
 if(other&&JSON.stringify(other)!==JSON.stringify(s)){s=clone(other);restoreDraft();draw();feedback('Partita aggiornata in un’altra scheda.');return false;}
 return true;
}
function persist(){
 const next=read();book=M.mergeRecords(next,{[s.id]:s});
 if(!book[s.id]){feedback('Non posso salvare questa partita.',true);return false;}
 const merged=book[s.id];
 if(JSON.stringify(merged)!==JSON.stringify(s)){s=clone(merged);restoreDraft();}
 if(!write(book)){feedback('Memoria locale non disponibile. Esporta il backup dalle statistiche.',true);return false;}
 return true;
}
function build(){
 const grid=document.createElement('div');grid.className='grid';grid.setAttribute('role','grid');
 for(let i=0;i<6;i++){
   const row=document.createElement('div');row.className='row';row.setAttribute('role','row');const ts=[];
   for(let j=0;j<5;j++){const t=document.createElement('div');t.className='tile';t.setAttribute('role','gridcell');row.append(t);ts.push(t);}
   grid.append(row);rows.push(ts);
 }
 $('board').append(grid);
 for(const line of ['q w e r t y u i o p','a s d f g h j k l','Invio z x c v b n m Canc','à è ì ò ù']){
   const row=document.createElement('div');row.className='krow';
   for(const k of line.split(' ')){
     const b=document.createElement('button');b.type='button';b.dataset.k=k;
     b.className='key'+(k==='Invio'?' enter':k==='Canc'?' del':'àèìòù'.includes(k)?' accent':'');
     b.textContent=k==='Canc'?'⌫':k;b.setAttribute('aria-label',k==='Canc'?'Cancella':k.toUpperCase());
     b.addEventListener('click',e=>{press(k);if(e.detail!==0)b.blur();});if(k.length===1)keys[k]=b;row.append(b);
   }$('keyboard').append(row);
 }
}
function tile(t,letter,kind,cursor,lock,label){
 if(t.textContent!==letter)t.textContent=letter;
 if(kind)t.dataset.s=kind;else delete t.dataset.s;
 t.classList.toggle('cursor',cursor);
 if(lock)t.dataset.fixed=lock.toUpperCase();else delete t.dataset.fixed;
 t.setAttribute('aria-label',label);
}
function activeRow(){
 if(!s||s.round!=='playing')return;
 const i=s.rows.length;
 rows[i].forEach((t,j)=>{
   const letter=cur[j]||'',fixed=known.fixed[j];
   tile(t,letter,letter?'filled':null,j===cur.length,fixed,'Tentativo '+(i+1)+', lettera '+(j+1)+': '+(letter?letter.toUpperCase():'vuota')+(fixed?', obbligatoria '+fixed.toUpperCase():''));
 });
 $('keyboard').querySelector('.enter').classList.toggle('ready',cur.length===5);
}
function draw(){
 if(!s)return;const w=M.word(s),ks=Object.create(null);known=M.constraints(s.rows,w);
 $('mode-meter').textContent=s.rows.length+'/6 tentativi · '+Object.keys(known.fixed).length+'/4 esatte'+(PREVIEW?' · prova':'');
 rows.forEach((ts,i)=>{
   const g=s.rows[i],ev=g?M.accentView(M.evaluate(g,w),g,w):null;
   ts.forEach((t,j)=>{
     let letter=g?g[j]:'';
     tile(t,letter,ev?CLS[ev[j]]:null,false,null,'Tentativo '+(i+1)+', lettera '+(j+1)+': '+(letter?letter.toUpperCase()+', '+LABEL[ev[j]]:'vuota'));
     if(ev&&(!ks[letter]||R[ev[j]]>R[ks[letter]]))ks[letter]=ev[j];
   });
 });
 Object.keys(keys).forEach(k=>{
   const b=keys[k];Object.values(CLS).forEach(v=>b.classList.toggle(v,ks[k]&&CLS[ks[k]]===v));
   if(known.min[k])b.dataset.required=String(known.min[k]);else delete b.dataset.required;
   b.setAttribute('aria-label',k.toUpperCase()+(ks[k]?', '+LABEL[ks[k]]:'')+(known.min[k]?', almeno '+known.min[k]+' occorrenze':''));
 });
 const end=s.round!=='playing';$('keyboard').hidden=end;$('mode-end').hidden=!end;
 if(!end)activeRow();
 else mascot(s.round==='won'?'victory':'defeat');
}
const L={
 first:{common:['Hai iniziato. Adesso cerca di non fare il fenomeno.','Indizi raccolti. Cerca di non farti fregare.','Non devi indovinarla, genio. Ricordatelo.','La trappola è appena cominciata.'],rare:['Pensa al contrario, cazzo. Non alla cazzo di cane.','La parola la sa pure mia nonna. Tu devi evitarla.']},
 near:{common:['Quattro giuste. Ora devi sopravvivere.','Un passo dal disastro. Fai il bravo.','Non fare quella faccia: adesso comincia il casino.','Ti sei messo in un bel vicolo cieco.','Quattro lettere. Non azzardarti a completare il puzzle.','Una lettera ti separa dalla figura di merda.'],rare:['Se indovini adesso ti prendo a peperonate.','Ti sei ficcato in un labirinto con le chiavi in mano. Complimenti, coglione.']},
 far:{common:['Allontanati, sì. Ma mica fino a Marte.','Non hai ancora trovato un cazzo.','Serve un po’ di precisione, anche al contrario.','Hai schivato la parola. Ma anche tutti gli indizi.','Non serve sbagliare a caso.'],rare:['Se il tuo piano è non capire niente, stai andando splendidamente.','Persino per perdere al contrario ci vuole un minimo di cervello.']},
 mid:{common:['Continua così. Ma non troppo bene.','Conserva gli indizi, cambia il resto.','Sei in equilibrio sul filo del rasoio.','Stai prendendo confidenza. Mi preoccupa.','Attenzione: ogni lettera corretta ti incatena.','Non ti innamorare della soluzione.'],rare:['Un rompicapo al contrario e tu riesci comunque a incasinarti.','La tua logica mi sta facendo venire l’ulcera.']},
 last:{common:['Ultimo tentativo. Non fare cazzate.','Un’ultima parola senza cadere nella trappola.','Ci siamo. Devi sbagliare bene.','Se fai centro adesso, sono cazzi tuoi.'],rare:['Un ultimo passo, essere umano. Ti prego, non rovinare tutto.','Hai sudato per sei lettere di troppo. Ora usa quella testa.']},
 forbiddenEarly:{common:['Nella classica ci metti sei tentativi. Qui, guarda caso, subito. Sei un fenomeno del cazzo.','Dovevi NON indovinarla. Non era un concetto difficile.','Hai fatto il contrario del contrario. Maremma.','Perfetto. Hai indovinato la parola che non dovevi indovinare.'],rare:['Un capolavoro d’idiozia applicata. Ti meriti una statua nel cesso.','Sai fare la cosa giusta nel momento sbagliato. Che cazzo di talento.']},
 forbidden:{common:['Avevi un compito: non dirla. L’hai detta.','Ti sei avvicinato per poi buttarti nel fosso.','Proprio quella parola. PROPRIO quella.','Hai fatto centro nella trappola. Congratulazioni, genio.'],rare:['Sei riuscito a perdere vincendo. Non so se insultarti o brevettarti.','Sei il peggior nemico di te stesso. E anche mio.']},
 notClose:{common:['Sei sopravvissuto, ma eri troppo lontano.','Non indovinare, non significa non capire un cazzo.','Quattro lettere, non un giro turistico.','Hai evitato la trappola ma non hai centrato l’obiettivo.'],rare:['Ti sei allontanato così tanto che per rientrare ti serve il navigatore.','Se l’ignoranza fosse un’arte, ti avrebbero già esposto al Louvre.']},
 won:{common:['Hai sbagliato alla perfezione. Bravo, bastardo.','Finalmente qualcuno che sa NON indovinare.','Sei un genio al contrario. Mi stai simpatico.','Sei uscito dalla trappola senza farla scattare.','La parola ti voleva fregare. L’hai fregata tu.','Sei sopravvissuto. Non montarti la testa.'],rare:['Hai trasformato il fallimento in una disciplina olimpica. Grandissimo.','Hai insultato la logica e pure vinto. Ti rispetto, pezzo di merda.']}
};
function choose(normal,rare){
 const base=normal||[],r=rare||[],p=r.length&&Math.random()<.2?r:base;
 let available=p.filter(t=>!recent.includes(t));
 if(!available.length)available=p.length?p:r;
 if(!available.length)return '';
 const result=available[Math.floor(Math.random()*available.length)];recent.push(result);recent=recent.slice(-16);return result;
}
function line(type){const p=L[type];return choose(p.common,p.rare);}
function mascot(m){
 const img=$('mascot-img');img.src='img/'+m+'.webp';img.dataset.m=m;img.className='mimg';
 if(m!=='neutral')img.classList.add('a-'+m);
}
function comment(g,res){
 const correct=res.raw.filter(e=>e==='c').length;
 if(res.round!=='playing')return;
 const exact=Q.parole&&Q.parole[g],group=Q.argomenti&&Q.argomenti.find(x=>x.words.includes(g));
 const type=s.rows.length===5?'last':correct===4?'near':s.rows.length===1?'first':correct<=1?'far':'mid';
 let result='';
 if(type!=='last'&&type!=='near'&&Math.random()<.60){
   if(exact)result=choose(exact[0],exact[1]);else if(group)result=choose(group.lines);
 }
 feedback(result||line(type));
 mascot(correct===4?'grimace':correct<=1?'furious':correct===3?'happy':'neutral');
}
function press(k){
 if(!s||openId||s.round!=='playing')return;
 sound('unlock');
 if(k==='Canc'){if(cur){cur=cur.slice(0,-1);activeRow();queueDraft();sound('del');}return;}
 if(k==='Invio'){
   if(cur.length!==5){feedback('Scrivi cinque lettere.',true);sound('nope');return;}
   if(!syncBeforeMove())return;
   const guess=cur,res=M.attempt(s,guess,Date.now());
   if(res.error){feedback(res.error,true);sound('nope');return;}
   const priorXP=M.xpOf(book,M.day(Date.now()));cur='';pendingDraft=null;clearTimeout(draftsTimer);
   try{sessionStorage.removeItem(DRAFT);}catch(e){}
   const saved=persist();draw();
   if(s.round==='playing'){queueDraft();if(saved)comment(guess,res);}
   else{
     finalLine=line(s.reason==='forbidden'?(s.rows.length<=2?'forbiddenEarly':'forbidden'):s.reason==='not-close'?'notClose':'won');
     sound(s.round==='won'?'win':'lose');
     openResult(Math.max(0,M.xpOf(book,s.finished)-priorXP));
   }
   return;
 }
 if(cur.length<5){cur+=k;activeRow();queueDraft();sound('key');}
}
function start(forceNew=false){
 book=read();if(!refreshUnlock()){showPicker();return;}
 if(!forceNew)s=active()?clone(active()):null;
 else s=null;
 if(!s){
   const rnd=new Uint32Array(2);crypto.getRandomValues(rnd);
   const id=Date.now().toString(36)+'-'+rnd[0].toString(16)+'-'+rnd[1].toString(16);
   s=M.make(rnd[0],Date.now(),id,latestDone()?M.word(latestDone()):undefined);
   // Una partita nuova non modifica mai la parola giornaliera o lo storico 1.0.
   persist();
 }
 restoreDraft();finalLine='';hideModal();mascot('neutral');draw();
 if(storageWarning)feedback('Memoria locale non disponibile. Esporta il backup.',true);
 else feedback('Scrivi una parola. Conserva gli indizi, evita la soluzione.');
}
function definitions(){
 if(window.PARLYTA_DEFS)return Promise.resolve(window.PARLYTA_DEFS);
 if(!definitionPromise)definitionPromise=new Promise((resolve,reject)=>{
  const el=document.createElement('script');el.src='data/defs.js';el.onload=()=>resolve(window.PARLYTA_DEFS||{});el.onerror=()=>{definitionPromise=null;reject(Error('Definizione non disponibile'));};document.head.append(el);
 });return definitionPromise;
}
function openResult(earned){
 if(!s||s.round==='playing')return;
 const id=s.id,w=M.word(s),won=s.round==='won',el=$('mode-end-mascot');
 $('mode-outcome').textContent=won?'Hai evitato la parola!':s.reason==='forbidden'?'Hai indovinato. Hai perso.':'Troppo lontano';
 el.src='img/'+(won?'victory':'defeat')+'.webp';el.dataset.m=won?'victory':'defeat';
 $('mode-final-quip').textContent=finalLine||(finalLine=line(won?'won':s.reason==='not-close'?'notClose':s.rows.length<=2?'forbiddenEarly':'forbidden'));
 $('end-word').textContent=w.toUpperCase();
 $('mode-earned').textContent=earned===undefined?(won?'Vittoria · 6/6':'Sconfitta · '+s.rows.length+'/6'):(won?earned?'+'+earned+' XP della Proibita':'Vittoria · limite XP giornaliero raggiunto':'0 XP');
 $('mode-def').textContent='Caricamento definizione…';
 showModal('mode-result-modal');
 definitions().then(defs=>{if(!s||s.id!==id)return;const box=$('mode-def');box.replaceChildren();let d=defs[w];if(!Array.isArray(d))d=d?[d]:[];if(!d.length)box.textContent='Definizione non disponibile.';else for(let t of d){const p=document.createElement('p');p.textContent=t;box.append(p);}}).catch(()=>{if(s&&s.id===id)$('mode-def').textContent='Impossibile caricare la definizione.';});
}
function showStats(){
 book=read();const done=Object.values(book).filter(x=>x.round!=='playing'),wins=done.filter(x=>x.round==='won').length,xp=M.xpOf(book,M.day(Date.now()));
 const list=$('mode-record-list');list.replaceChildren();
 for(const [label,val] of [['Giocate',done.length],['Vittorie',wins],['Parola indovinata',done.filter(x=>x.reason==='forbidden').length],['Vittorie %',done.length?Math.round(wins*100/done.length)+'%':'—']]){
   const cell=document.createElement('div'),b=document.createElement('b'),small=document.createElement('small');b.textContent=val;small.textContent=label;cell.append(b,small);list.append(cell);
 }
 $('mode-xp').textContent=xp+' / '+M.XP_CAP+' XP';$('mode-xp-meter').value=xp;
 $('mode-import-status').textContent='';showModal('mode-stats');
}
$('mode-start').onclick=()=>start();$('mode-close').onclick=closePicker;$('btn-help').onclick=showPicker;
$('mode-records').onclick=showStats;$('mode-stats-close').onclick=hideModal;
$('mode-next').onclick=$('mode-result-next').onclick=()=>start(true);
$('mode-result-open').onclick=()=>openResult();$('mode-result-close').onclick=hideModal;
$('mascot').onclick=()=>feedback(choose(Q.troll,Q.rare&&Q.rare.troll)||line('mid'));
$('mode-export').onclick=()=>{
 const a=document.createElement('a'),u=URL.createObjectURL(new Blob([JSON.stringify({app:'parlyta-proibita',v:2,preview:PREVIEW,records:read()})],{type:'application/json'}));
 a.href=u;a.download='parlyta-proibita'+(PREVIEW?'-prova':'')+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(u),1500);
};
$('mode-import').onclick=()=>$('mode-file').click();
$('mode-file').onchange=async e=>{
 const f=e.target.files[0];e.target.value='';if(!f)return;
 try{
   if(f.size>3000000)throw Error('File troppo grande.');
   const d=JSON.parse(await f.text());
   if(d.app!=='parlyta-proibita'||d.v!==2||d.preview!==PREVIEW||!d.records||typeof d.records!=='object'||Array.isArray(d.records))throw Error('Backup non compatibile.');
   if(Object.entries(d.records).some(([id,v])=>id!==v?.id||!M.validState(v)))throw Error('Backup con partite non valide.');
   const before=read(),next=M.mergeRecords(before,d.records);
   if(JSON.stringify(next)===JSON.stringify(before)){$('mode-import-status').textContent='Già tutto aggiornato.';return;}
   if(!confirm('Unire i progressi della Proibita? Nessuna partita esistente verrà cancellata.'))return;
   if(!write(next))throw Error('Memoria locale non disponibile.');
   book=next;if(s&&book[s.id]){s=clone(book[s.id]);restoreDraft();draw();}
   showStats();$('mode-import-status').textContent='Backup unito.';
 }catch(err){$('mode-import-status').textContent=err.message||'Backup non valido.';}
};
document.addEventListener('keydown',e=>{
 if(openId){
   const dialog=$(openId);
   if(e.key==='Escape'){e.preventDefault();if(openId==='mode-picker')closePicker();else hideModal();}
   if(e.key==='Tab'){const nodes=[...dialog.querySelectorAll('button,a,input')].filter(n=>!n.hidden&&n.getClientRects().length&&!n.disabled);
     if(nodes.length&&(e.shiftKey&&document.activeElement===nodes[0]||!e.shiftKey&&document.activeElement===nodes[nodes.length-1])){e.preventDefault();nodes[e.shiftKey?nodes.length-1:0].focus();}}
   return;
 }
 if(e.ctrlKey||e.altKey||e.metaKey||e.isComposing)return;
 const k=e.key.toLowerCase(),norm={'é':'è','á':'à','í':'ì','ó':'ò','ú':'ù'}[k]||k;
 if(k==='enter'||k==='backspace'){if(k==='enter'&&document.activeElement?.tagName==='BUTTON')return;e.preventDefault();press(k==='enter'?'Invio':'Canc');}
 else if(/^[a-zàèìòù]$/.test(norm)){e.preventDefault();press(norm);}
});
window.addEventListener('storage',e=>{
 if(e.key===KEY){book=read();if(s&&book[s.id]&&JSON.stringify(book[s.id])!==JSON.stringify(s)){s=clone(book[s.id]);restoreDraft();draw();feedback('Partita aggiornata in un’altra scheda.');}}
 if(openId==='mode-picker'&&['parlyta-v2:stats','parlyta-v2:state','parlyta-v2:recoveries'].includes(e.key))refreshUnlock();
});
window.addEventListener('pagehide',()=>{if(pendingDraft)flushDraft(pendingDraft);});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&pendingDraft)flushDraft(pendingDraft);else if(!document.hidden&&openId==='mode-picker')refreshUnlock();});
  function inkShadows() {
    var h = document.documentElement, p = document.createElement('i');
    p.style.cssText = 'position:absolute;visibility:hidden;pointer-events:none;width:0;height:0;transition:none!important;animation:none!important';   // niente transizioni: con animazioni spente (.01ms) la lettura subito dopo il cambio darebbe ancora il colore precedente
    document.body.appendChild(p);
    var DARK = '0 1px 0 rgb(0 0 0 / .26), 0 2px 5px rgb(0 0 0 / .24)', LIGHT = '0 1px 0 rgb(255 255 255 / .42), 0 -1px 0 rgb(0 0 0 / .08)';
    var KDARK = '0 1px 0 rgb(255 255 255 / .22)', KLIGHT = '0 1px 1px rgb(0 0 0 / .3)';   // tasti: testo scuro = rilievo chiaro sotto; testo chiaro = ombra sotto
    function lin(v) { v /= 255; return v <= .04045 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); }
    /* colore calcolato -> [r,g,b] in sRGB, qualunque formato restituisca il browser (rgb, oklch, oklab, color()...) */
    function okRgb(L, a, b) {
      var l = L + .3963377774 * a + .2158037573 * b, m = L - .1055613458 * a - .0638541728 * b, s = L - .0894841775 * a - 1.291485548 * b;
      l = l * l * l; m = m * m * m; s = s * s * s;
      var lr = [4.0767416621 * l - 3.3077115913 * m + .2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - .3413193965 * s, -.0041960863 * l - .7034186147 * m + 1.707614701 * s];
      return lr.map(function (v) { v = Math.max(0, Math.min(1, v)); return 255 * (v <= .0031308 ? 12.92 * v : 1.055 * Math.pow(v, 1 / 2.4) - .055); });
    }
    var cvx;
    function toRgb(s, fb) {
      var m = /^rgba?\(([^)]*)\)/.exec(s), n;
      if (m) { n = m[1].match(/[\d.]+/g); if (n && n.length >= 3) return n.slice(0, 3).map(Number); }
      try {      // canvas: converte in sRGB qualunque colore che il browser sa leggere; se lo rifiuta la tinta resta quella di controllo
        if (!cvx) { var cv = document.createElement('canvas'); cv.width = cv.height = 1; cvx = cv.getContext('2d', { willReadFrequently: true }); }
        if (cvx) {
          cvx.clearRect(0, 0, 1, 1); cvx.fillStyle = '#010203'; cvx.fillStyle = s;
          if (cvx.fillStyle !== '#010203') { cvx.fillRect(0, 0, 1, 1); var d = cvx.getImageData(0, 0, 1, 1).data; return [d[0], d[1], d[2]]; }
        }
      } catch (e) { /* si prova a mano */ }
      m = /^ok(lch|lab)\(([^)]*)\)/.exec(s);      // a mano, per i browser senza colori in canvas
      if (m) {
        n = m[2].split('/')[0].trim().split(/[\s,]+/).map(parseFloat);
        if (n.length >= 3 && n.every(isFinite)) { if (m[1] === 'lch') { var hh = n[2] * Math.PI / 180; n = [n[0], n[1] * Math.cos(hh), n[1] * Math.sin(hh)]; } return okRgb(n[0], n[1], n[2]); }
      }
      return fb;
    }
    [['correct', '--on-correct'], ['present', '--on-present'], ['absent', '--on-absent'], ['base', '--fg'], ['lk-correct', '--k-correct-fg'], ['lk-present', '--k-present-fg'], ['lk-base', '--k-unused-fg']].forEach(function (x) {
      p.style.color = 'var(' + x[1] + ')';
      var c = toRgb(getComputedStyle(p).color, [255, 255, 255]);
      var L = .2126 * lin(c[0]) + .7152 * lin(c[1]) + .0722 * lin(c[2]);
      h.style.setProperty(x[0].indexOf('lk-') === 0 ? '--' + x[0] : '--ls-' + x[0], L > .4 ? (x[0].indexOf('lk-') === 0 ? KDARK : DARK) : (x[0].indexOf('lk-') === 0 ? KLIGHT : LIGHT));
      var hk = { correct: '--hk-c', present: '--hk-p', 'lk-correct': '--hk-kc', 'lk-present': '--hk-kp' }[x[0]]; if (hk) h.style.setProperty(hk, L > .4 ? '.3' : '1');   // inchiostro chiaro: meno luce sopra
    });
    /* tessera e tasto "mezzi colori": l'inchiostro e' quello che resta piu' leggibile su tutte e due le meta' */
    function rgbOf(css) { p.style.color = css; return toRgb(getComputedStyle(p).color, [128, 128, 128]); }
    function lumOf(c) { return .2126 * lin(c[0]) + .7152 * lin(c[1]) + .0722 * lin(c[2]); }
    function crOf(a, b) { var x = lumOf(a), y = lumOf(b); if (x < y) { var t = x; x = y; y = t; } return (x + .05) / (y + .05); }
    function mixC(c, t, k) { return c.map(function (v, i) { return v + (t[i] - v) * k; }); }
    function pickInk(f1, f2, cands) {      // contrasto peggiore su entrambe le meta', anche con la luce e l'ombra della sfumatura
      var A = rgbOf(f1), B = rgbOf(f2), fills = [A, B, mixC(A, [255, 255, 255], .14), mixC(B, [255, 255, 255], .14), mixC(A, [0, 0, 0], .12), mixC(B, [0, 0, 0], .12)], best = null, bs = -1;
      cands.forEach(function (cd) { var c = rgbOf(cd), m = Math.min.apply(null, fills.map(function (f) { return crOf(c, f); })); if (m > bs) { bs = m; best = cd; } });
      return { ink: best, score: bs };
    }
    [['half', 'var(--m-c, var(--correct-bg, var(--correct)))', 'var(--m-p, var(--present-bg, var(--present)))', ['var(--on-correct)', 'var(--on-present)', '#10101a', '#ffffff'], '--on-half', '--ls-half', '--hk-h', DARK, LIGHT],
     ['khalf', 'var(--m-kc, var(--k-correct, var(--correct-bg, var(--correct))))', 'var(--m-kp, var(--k-present, var(--present-bg, var(--present))))', ['var(--k-correct-fg, var(--on-correct))', 'var(--k-present-fg, var(--on-present))', '#10101a', '#ffffff'], '--k-half-fg', '--lk-half', '--hk-kh', KDARK, KLIGHT]
    ].forEach(function (x) {
      var pk = pickInk(x[1], x[2], x[3]), L = lumOf(rgbOf(pk.ink));
      h.style.setProperty(x[4], pk.ink); h.style.setProperty(x[5], L > .4 ? x[7] : x[8]); h.style.setProperty(x[6], L > .4 ? '.3' : '1');
      if (x[0] === 'half') {       // se nessun inchiostro basta su tutte e due le meta', la lettera prende un contorno sottile del tono opposto
        h.style.setProperty('--half-sw', pk.score < 4 ? '2.4px' : '0px'); h.style.setProperty('--half-sc', L > .4 ? 'rgb(0 0 0 / .5)' : 'rgb(255 255 255 / .6)');
      }
    });
    p.remove();
  }

inkShadows();build();book=read();showPicker();
})();
