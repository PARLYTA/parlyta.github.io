/* Interfaccia beta: nessun server, nessun accesso alle chiavi quotidiane. */
(function(){
'use strict';
const M=window.PARLYTA_MODES,Q=window.PARLYTA_QUIPS,$=id=>document.getElementById(id),KEY='parlyta-extra:v1';
let book={},s=null,cur='',last='',pendingLink='',blocked=false,modalFocus=null;
function read(){try{const d=JSON.parse(localStorage.getItem(KEY)||'{}');return M.mergeRecords({},d);}catch(e){return {};}}
function save(){
 if(!s)return;
 const latest=read(),other=latest[s.id];
 if(other&&other.rev>s.rev){s=other;cur='';feedback('Partita aggiornata in un’altra scheda.');return false;}
 book=M.mergeRecords(latest,book);book[s.id]=JSON.parse(JSON.stringify(s));
 try{localStorage.setItem(KEY,JSON.stringify(book));return true;}catch(e){feedback('Memoria locale non disponibile: esporta il backup.');return false;}
}
function rnd(){const a=new Uint32Array(2);crypto.getRandomValues(a);return a;}
function current(mode){return Object.values(book).filter(x=>x.mode===mode&&x.status==='playing').sort((a,b)=>b.issued-a.issued||b.rev-a.rev)[0];}
function name(mode){return {inferno:'🌶 Inferno',blitz:'⚡ Blitz',sfida:'↗ Sfida un amico'}[mode];}
function displayModal(id){modalFocus=document.activeElement;$(id).hidden=false;$(id).querySelector('button').focus();}
function hideModal(id){if($(id).hidden)return;$(id).hidden=true;if(modalFocus&&modalFocus.isConnected&&!modalFocus.closest('[hidden]'))modalFocus.focus();modalFocus=null;}
function modalOpen(){return !$('mode-picker').hidden||!$('mode-stats').hidden;}
function feedback(t){$('mode-feedback').textContent=t;}
function quip(pool){if(!pool||!pool.length)return '';const l=pool.filter(x=>x!==last);last=(l.length?l:pool)[Math.floor(Math.random()*(l.length||pool.length))];return last;}
function comment(guess,res){const c=res.raw.filter(x=>x==='c').length,p=res.raw.filter(x=>x==='p').length;
  const exact=Q.parole&&Q.parole[guess], group=Q.argomenti&&Q.argomenti.find(g=>g.words.includes(guess));
  let q=res.round==='won'?Q.vittoria:res.round==='lost'?Q.sconfitta:c===4?Q.quasi:c+p===0?Q.zero:c>=3?Q.contento:Q.neutro;
  if(res.round==='playing'&&Math.random()<.65){if(exact)q=exact[0];else if(group)q=group.lines;}
  feedback(quip(q));$('mascot-img').src='img/'+(res.round==='won'?'victory':res.round==='lost'?'defeat':c>=3?'happy':c+p===0?'furious':'neutral')+'.webp';
}
const rows=[],keys={},R={a:1,x:1.5,p:2,c:3},CLS={a:'absent',p:'present',c:'correct',x:'half'};
const LABEL={a:'assente',p:'presente in un altro posto',c:'giusta',x:'vocale presente con accento'};
function build(){
 const grid=document.createElement('div');grid.className='grid';grid.setAttribute('role','grid');
 for(let i=0;i<6;i++){const row=document.createElement('div');row.className='row';row.setAttribute('role','row');const ts=[];for(let j=0;j<5;j++){const t=document.createElement('div');t.className='tile';t.setAttribute('role','gridcell');row.append(t);ts.push(t);}grid.append(row);rows.push(ts);}
 $('board').append(grid);
 for(const line of ['q w e r t y u i o p','a s d f g h j k l','Invio z x c v b n m Canc','à è ì ò ù']){
  const row=document.createElement('div');row.className='krow';for(const k of line.split(' ')){const b=document.createElement('button');b.type='button';b.className='key'+(k==='Invio'?' enter':k==='Canc'?' del':'àèìòù'.includes(k)?' accent':'');b.textContent=k==='Canc'?'⌫':k;b.setAttribute('aria-label',k==='Canc'?'Cancella':k.toUpperCase());b.addEventListener('click',e=>{press(k);if(e.detail!==0)b.blur();});if(k.length===1)keys[k]=b;row.append(b);} $('keyboard').append(row);
 }
}
function draw(){
 if(!s)return;if(M.expire(s,Date.now())){cur='';save();}const w=M.word(s),ks={};
 $('mode-name').textContent=name(s.mode);$('mode-meter').textContent=s.mode==='blitz'?s.wins+' risolte':s.round==='playing'?'':s.round==='won'?'Risolta':'';
 rows.forEach((ts,i)=>{const g=s.rows[i],ev=g?M.accentView(M.evaluate(g,w),g,w):null;ts.forEach((t,j)=>{
 const letter=g?g[j]:s.round==='playing'&&i===s.rows.length?cur[j]||'':'',kind=ev?CLS[ev[j]]:letter?'filled':null;
 if(t.textContent!==letter)t.textContent=letter;
 if(kind&&t.getAttribute('data-s')!==kind)t.setAttribute('data-s',kind);else if(!kind&&t.hasAttribute('data-s'))t.removeAttribute('data-s');
 t.classList.toggle('cursor',!g&&s.round==='playing'&&s.status==='playing'&&i===s.rows.length&&j===cur.length);
 t.setAttribute('aria-label','Tentativo '+(i+1)+', lettera '+(j+1)+': '+(letter?letter.toUpperCase()+(ev?', '+LABEL[ev[j]]:''):'vuota'));
 if(ev&&(!ks[letter]||R[ev[j]]>R[ks[letter]]))ks[letter]=ev[j];
 });});
 Object.keys(keys).forEach(k=>Object.values(CLS).forEach(v=>keys[k].classList.toggle(v,ks[k]&&CLS[ks[k]]===v)));
 const end=s.status==='done'||s.round!=='playing';$('keyboard').hidden=end;$('mode-end').hidden=!end;
 $('mode-next').hidden=!(s.mode==='blitz'&&s.status==='playing'&&s.round!=='playing');
 $('mode-share').hidden=!(s.mode==='sfida'&&s.status==='done');
 $('mode-result').textContent=s.mode==='blitz'&&s.status==='done'?'Tempo scaduto · '+s.wins+' parole risolte':s.round==='won'?'Risolta in '+s.rows.length+'/6':s.round==='lost'?'Non risolta · '+w.toUpperCase():'';
 meter();if(window.__parlytaInk)window.__parlytaInk();
}
function meter(){
 if(!s||s.mode!=='blitz')return;
 const sec=s.status==='done'?0:Math.max(0,Math.ceil((s.deadline-Date.now())/1000));
 const t=Math.floor(sec/60)+':'+String(sec%60).padStart(2,'0')+' · '+s.wins+' risolte';
 if($('mode-meter').textContent!==t)$('mode-meter').textContent=t;
}
function tick(){
 if(!s||s.mode!=='blitz')return;
 if(M.expire(s,Date.now())){cur='';save();draw();feedback('Tempo scaduto!');return;}
 meter();
}
function syncBeforeMove(){
 const other=read()[s.id];if(other&&other.rev>=s.rev&&JSON.stringify(other)!==JSON.stringify(s)){
 s=other;cur='';draw();feedback('Partita aggiornata in un’altra scheda.');return false;
 }return true;
}
function press(k){
 if(!s||blocked||modalOpen()||s.status!=='playing'||s.round!=='playing')return;
 if(M.expire(s,Date.now())){save();draw();return;}
 if(k==='Canc'){cur=cur.slice(0,-1);draw();return;}
 if(k==='Invio'){
  if(cur.length!==5){feedback('Scrivi cinque lettere.');return;}
  if(!syncBeforeMove())return;const guess=cur,res=M.attempt(s,guess,Date.now());if(res.error){feedback(res.error);if(s.status==='done'){save();draw();}return;}
  cur='';save();draw();comment(guess,res);return;
 }
 if(cur.length<5){cur+=k;draw();}
}
function activate(st){
 s=st;cur='';pendingLink='';$('mode-copy').hidden=true;$('mode-link-note').hidden=true;$('mode-link-value').hidden=true;hideModal('mode-picker');hideModal('mode-stats');save();draw();feedback(s.mode==='inferno'?'Lettere giuste fisse. Riusa tutte quelle presenti.':s.mode==='blitz'?'Il timer continua anche cambiando scheda.':'Confronto manuale: il link non mostra la soluzione.');
 if(s.mode==='sfida'){pendingLink=location.origin+location.pathname+'#sfida='+M.token(s);$('mode-copy').hidden=false;$('mode-link-note').hidden=false;$('mode-link-value').value=pendingLink;$('mode-link-value').hidden=false;$('mode-link-note').textContent='Sfida pronta: copia il link e invialo a chi vuoi. Vale 7 giorni.';feedback('Sfida pronta. Apri ☰ per copiare il link.');}
}
function start(mode){
 book=read();let old=mode!=='sfida'?current(mode):null;
 if(old&&mode==='blitz'&&M.expire(old,Date.now())){s=old;save();old=null;}
 if(old){activate(old);return;}
 const numbers=rnd(),now=Date.now();let st=M.make(mode,numbers[0],now,numbers[0].toString(16)+'-'+numbers[1].toString(16)+'-'+now.toString(36));
 if(mode==='sfida')st.id='sfida:'+M.token(st);activate(st);
}
function startLink(){
 const m=/^#sfida=([0-9a-z-]+)$/.exec(location.hash);if(!m)return false;
 try{const st=M.parseToken(m[1],Date.now());activate(book[st.id]||st);return true;}catch(e){$('mode-link-note').hidden=false;$('mode-link-note').textContent=e.message;return false;}
}
async function copy(text){try{if(navigator.share){await navigator.share({text});return;}await navigator.clipboard.writeText(text);feedback('Copiato');}catch(e){feedback('Impossibile condividere automaticamente. Copia il link dalla barra indirizzi.');}}
$('mode-copy').onclick=async()=>{try{await navigator.clipboard.writeText(pendingLink);$('mode-link-note').textContent='Link copiato.';}catch(e){$('mode-link-value').focus();$('mode-link-value').select();$('mode-link-note').textContent='Seleziona e copia il link.';}};
$('mode-share').onclick=()=>copy('PARLYTA · sfida '+M.token(s)+' · '+(s.round==='won'?s.rows.length+'/6':'X/6')+'\n'+s.rows.map(g=>M.accentView(M.evaluate(g,M.word(s)),g,M.word(s)).map(e=>({c:'🟥',p:'🟨',a:'⬛',x:'🟨'})[e]).join('')).join('\n'));
document.querySelectorAll('[data-mode-start]').forEach(b=>b.onclick=()=>start(b.dataset.modeStart));
$('mode-close').onclick=()=>{if(s)hideModal('mode-picker');else location.href='./';};
$('mode-select').onclick=$('mode-again').onclick=()=>displayModal('mode-picker');
$('mode-next').onclick=()=>{if(!syncBeforeMove())return;if(M.next(s,Date.now())){cur='';save();draw();feedback('Prossima parola.');}else draw();};
$('mascot').onclick=()=>feedback(quip(Q.troll));
$('mode-records').onclick=()=>{book=read();const r=Object.values(book).filter(v=>v.status==='done'),inf=r.filter(v=>v.mode==='inferno'),blitz=r.filter(v=>v.mode==='blitz'),challenge=r.filter(v=>v.mode==='sfida');
 const list=$('mode-record-list');list.replaceChildren();for(const [label,val] of [['Inferno · vittorie',inf.filter(v=>v.round==='won').length],['Inferno · partite',inf.length],['Blitz · record',Math.max(0,...blitz.map(v=>v.wins))],['Blitz · sessioni',blitz.length],['Sfide · vittorie',challenge.filter(v=>v.round==='won').length]]){const p=document.createElement('p'),strong=document.createElement('strong');p.textContent=label;strong.textContent=String(val);p.append(strong);list.append(p);}displayModal('mode-stats');};
$('mode-stats-close').onclick=()=>hideModal('mode-stats');
$('mode-export').onclick=()=>{const a=document.createElement('a'),u=URL.createObjectURL(new Blob([JSON.stringify({app:'parlyta-extra',v:1,records:read()})],{type:'application/json'}));a.href=u;a.download='parlyta-extra-backup.json';a.click();setTimeout(()=>URL.revokeObjectURL(u),1500);};
$('mode-import').onclick=()=>$('mode-file').click();
$('mode-file').onchange=async e=>{try{const f=e.target.files[0];e.target.value='';if(!f||f.size>3000000)return;const d=JSON.parse(await f.text());if(d.app!=='parlyta-extra'||d.v!==1||!d.records)throw Error('Backup non valido');const next=M.mergeRecords(read(),d.records);if(confirm('Unire '+Object.keys(next).length+' partite locali?')){localStorage.setItem(KEY,JSON.stringify(next));book=next;if(s&&book[s.id])s=book[s.id];draw();hideModal('mode-stats');feedback('Backup unito.');}}catch(e){feedback('Backup non valido.');}};
document.addEventListener('keydown',e=>{if(modalOpen()){
 const dialog=!$('mode-stats').hidden?$('mode-stats'):$('mode-picker');
 if(e.key==='Escape'){e.preventDefault();if(dialog.id==='mode-picker'&&!s)location.href='./';else hideModal(dialog.id);}
 if(e.key==='Tab'){const nodes=[...dialog.querySelectorAll('button,a,input')].filter(n=>!n.hidden&&n.getClientRects().length&&!n.disabled);if(nodes.length&&(e.shiftKey&&document.activeElement===nodes[0]||!e.shiftKey&&document.activeElement===nodes[nodes.length-1])){e.preventDefault();nodes[e.shiftKey?nodes.length-1:0].focus();}}
 return;
 }if(e.ctrlKey||e.altKey||e.metaKey)return;const k=e.key.toLowerCase(),norm={'é':'è','á':'à','í':'ì','ó':'ò','ú':'ù'}[k]||k;if(k==='enter'||k==='backspace'){if(k==='enter'&&document.activeElement?.tagName==='BUTTON')return;e.preventDefault();press(k==='enter'?'Invio':'Canc');}else if(/^[a-zàèìòù]$/.test(norm))press(norm);});
window.addEventListener('storage',e=>{if(e.key===KEY){book=read();if(s&&book[s.id]&&book[s.id].rev>s.rev){s=book[s.id];cur='';draw();feedback('Aggiornato in un’altra scheda.');}}});
document.addEventListener('visibilitychange',()=>{if(!document.hidden){tick();if(s)draw();}});
build();book=read();if(!startLink())displayModal('mode-picker');setInterval(tick,200);
})();
