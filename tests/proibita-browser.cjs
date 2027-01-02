/* Test in browser reali, senza aprire il sito pubblico né usare progressi reali. */
const assert=require('node:assert/strict'),http=require('node:http'),fs=require('node:fs'),path=require('node:path');
const engine=process.argv[2]||'chromium',pw=require('playwright'),root=path.resolve(__dirname,'..');
global.window=global;require('../data/answers.js');require('../data/valid.js');require('../data/themes.js');const M=require('../modes-core.js');
const mime={'.html':'text/html','.js':'application/javascript','.css':'text/css','.webp':'image/webp','.woff2':'font/woff2','.png':'image/png','.webmanifest':'application/manifest+json'};
const server=http.createServer((req,res)=>{try{
 const file=path.resolve(root,'.'+decodeURIComponent(new URL(req.url,'http://localhost').pathname));
 const target=file===root?path.join(root,'index.html'):file;if(!target.startsWith(root+path.sep))throw Error('path');
 res.setHeader('content-type',mime[path.extname(target)]||'application/octet-stream');res.end(fs.readFileSync(target));
 }catch(e){res.statusCode=404;res.end();}});
async function run(){
 await new Promise(r=>server.listen(0,'127.0.0.1',r));const url='http://127.0.0.1:'+server.address().port+'/modes.html';
 const browser=await pw[engine].launch({headless:true});
 let passed=0;
 try{
  for(const [w,h,touch] of [[320,568,true],[360,640,true],[390,844,true],[430,932,true],[844,390,true],[1280,800,false],[1440,900,false]]){
   const ctx=await browser.newContext({viewport:{width:w,height:h},hasTouch:touch,...(engine==='firefox'?{}:{isMobile:touch}),deviceScaleFactor:1});
   await ctx.addInitScript(()=>{localStorage.setItem('parlyta:settings',JSON.stringify({theme:'dark',palette:'tramonto',anim:'off',sound:false,vibe:false}));});
   const page=await ctx.newPage(),errors=[];page.on('pageerror',e=>errors.push(String(e)));
   await page.clock.setFixedTime(new Date('2027-01-30T10:00:00Z'));await page.goto(url);
   await page.locator('#mode-picker').waitFor();
   assert.equal(await page.locator('#mode-start').isDisabled(),true);
   assert.equal(await page.locator('#mode-lock-count').textContent(),'0/30');
   // 29 wins: locked, a win through the previous day's recovery reaches 30.
   await page.evaluate(()=>localStorage.setItem('parlyta-v2:stats',JSON.stringify({hist:Object.fromEntries(Array.from({length:29},(_,i)=>[i+1,3]))})));
   await page.reload();await page.locator('#mode-picker').waitFor();
   assert.equal(await page.locator('#mode-lock-count').textContent(),'29/30');assert.equal(await page.locator('#mode-start').isDisabled(),true);
   await page.evaluate(()=>localStorage.setItem('parlyta-v2:recoveries',JSON.stringify({30:{k:6,completedAt:Date.parse('2027-01-31T10:00:00Z')}})));
   await page.clock.setFixedTime(new Date('2027-01-31T12:00:00Z'));await page.reload();
   await page.locator('#mode-start').filter({hasText:'Inizia'}).waitFor();
   assert.equal(await page.locator('#mode-lock-count').textContent(),'30/30');
   // Preview isolation: real statistics are not written during a preview.
   const before=await page.evaluate(()=>localStorage.getItem('parlyta-v2:stats'));
   await page.goto(url+'?anteprima');await page.locator('#mode-start').click();
   await page.evaluate(()=>document.fonts.ready);
   const type=async word=>{for(const c of word){if(/^[a-z]$/.test(c))await page.keyboard.press(c);else await page.locator('#keyboard [data-k="'+c+'"]').click();}};
   const getState=async()=>Object.values(await page.evaluate(()=>JSON.parse(localStorage.getItem('parlyta-prova:proibita:records')))).find(x=>x.round==='playing');
   let st=await getState(),answer=M.word(st),pathToWin=M.witness(answer);
   assert.ok(pathToWin&&pathToWin.length===6);
   // Rapid typing, reload journal, clear via virtual keyboard.
   await page.keyboard.type('caff');await page.locator('#keyboard [data-k="è"]').click();
   assert.equal((await page.locator('#board .row').first().locator('.tile').allTextContents()).join(''),'caffè');
   await page.reload();await page.locator('#mode-start').click();
   assert.equal((await page.locator('#board .row').first().locator('.tile').allTextContents()).join(''),'caffè');
   for(let i=0;i<5;i++)await page.locator('#keyboard [data-k="Canc"]').click();
   await page.reload();await page.locator('#mode-start').click();
   assert.equal((await page.locator('#board .row').first().locator('.tile').allTextContents()).join(''),'');
   // Geometry under different themes, fonts, shapes and effects.
   const geometry=await page.evaluate(()=>{
     const H=document.documentElement;
     const results=[];
     const combos=[
       ['tramonto','dark','fraunces','pebble','original'],
       ['laguna','light','source-serif','mineral','reduced'],
       ['oceano','dark','atkinson','square','flat'],
       ['sorbetto','light','plex-mono','circle','original'],
       ['opera','dark','space-grotesk','squircle','flat']
     ];
     for(const [p,t,f,s,e] of combos){
       Object.assign(H.dataset,{palette:p,theme:t,font:f,shape:s,effects:e});
       const box=document.querySelector('#app').getBoundingClientRect(),tiles=[...document.querySelectorAll('#board .tile')],keys=[...document.querySelectorAll('#keyboard .key')];
       const bad=[...tiles,...keys].some(el=>{let r=el.getBoundingClientRect();return r.width<12||r.height<12||r.left<box.left-1||r.right>box.right+1||r.top<0||r.bottom>innerHeight+1;});
       const last=tiles.at(-1).getBoundingClientRect(),first=keys[0].getBoundingClientRect();
       const overlap=last.bottom>first.top+1&&last.right>first.left+1&&first.right>last.left+1;
       if(bad||overlap||H.scrollWidth>H.clientWidth+2)results.push({p,t,f,s,e,bad,overlap});
     }return results;
   });assert.deepEqual(geometry,[],engine+' '+w+'x'+h+' layout');
   // A bad guess must not consume an attempt and the compulsory positions are visible.
   await type(pathToWin[0]);await page.keyboard.press('Enter');
   assert.equal((await getState()).rows.length,1);
   await type(pathToWin[0]);await page.keyboard.press('Enter');
   assert.match(await page.locator('#mode-feedback').textContent(),/già/);
   assert.equal((await getState()).rows.length,1);
   for(let i=0;i<5;i++)await page.keyboard.press('Backspace');
   for(let i=1;i<6;i++){await type(pathToWin[i]);await page.keyboard.press('Enter');}
   await page.locator('#mode-result-modal').waitFor();assert.match(await page.locator('#mode-outcome').textContent(),/evitato/);
   assert.equal(await page.locator('#end-word').textContent(),answer.toUpperCase());
   await page.locator('#mode-result-next').click();st=await getState();answer=M.word(st);
   await type(answer);await page.keyboard.press('Enter');
   await page.locator('#mode-result-modal').waitFor();assert.match(await page.locator('#mode-outcome').textContent(),/Hai perso/);
   assert.equal(await page.evaluate(()=>localStorage.getItem('parlyta-v2:stats')),before);
   assert.equal(await page.evaluate(()=>localStorage.getItem('parlyta-v2:proibita:records')),null);
   assert.deepEqual(errors,[]);
   console.log('OK '+engine+' '+w+'x'+h+' gate, recupero, input, geometria, vittoria, sconfitta, isolamento');passed++;
   await ctx.close();
  }
 }finally{await browser.close();}
 console.log(passed+' viewport superati');
}
run().catch(e=>{console.error(e);process.exitCode=1;}).finally(()=>server.close());
