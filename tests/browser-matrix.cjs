/* Collaudo CSS e tastiera con browser reali. npm install --no-save playwright
   npx playwright install chromium firefox webkit
   node tests/browser-matrix.cjs chromium|firefox|webkit
   Server effimero localhost; nessun dato o servizio PARLYTA reale. */
const assert=require('node:assert/strict'),http=require('node:http'),fs=require('node:fs'),path=require('node:path');
const draftOnly=process.argv.includes('--draft-only'),engine=process.argv[2]||'chromium', pw=require('playwright'),root=path.resolve(__dirname,'..');
const MIME={'.html':'text/html','.js':'application/javascript','.css':'text/css','.webp':'image/webp','.woff2':'font/woff2','.png':'image/png','.webmanifest':'application/manifest+json'};
const server=http.createServer((req,res)=>{try{
 const file=path.resolve(root,'.'+decodeURIComponent(new URL(req.url,'http://localhost').pathname));
 const target=file===root?path.join(root,'index.html'):file;
 if(!target.startsWith(root+path.sep))throw Error('path');
 res.setHeader('content-type',MIME[path.extname(target)]||'application/octet-stream');res.end(fs.readFileSync(target));
 }catch(e){res.statusCode=404;res.end();}});
async function run(){
 await new Promise(r=>server.listen(0,'127.0.0.1',r));const url='http://127.0.0.1:'+server.address().port+'/';
 const browser=await pw[engine].launch({headless:true});let total=0,problems=[];
 try{
 for(const [w,h,touch] of [[320,568,true],[360,640,true],[390,844,true],[430,932,true],[844,390,true],[1280,800,false]]){
  // Firefox non supporta isMobile; hasTouch è indipendente.
  const context=await browser.newContext({viewport:{width:w,height:h},hasTouch:touch,...(engine==='firefox'?{}:{isMobile:touch}),deviceScaleFactor:1});
  await context.addInitScript(()=>{localStorage.setItem('parlyta:seen','1');localStorage.setItem('parlyta:settings',JSON.stringify({anim:'off',sound:false,vibe:false}));});
  const page=await context.newPage(),errors=[];page.on('pageerror',e=>errors.push(String(e)));
  await page.clock.setFixedTime(new Date('2027-01-03T10:00:00Z'));await page.goto(url);await page.locator('#board .tile').first().waitFor();
  await page.evaluate(()=>document.fonts.ready);
  for(let trial=0;trial<(draftOnly?3:1);trial++){
    await page.keyboard.type('caff');await page.locator('#keyboard button[data-k="è"]').click();
    assert.equal(await page.locator('#board .row').first().locator('.tile').allTextContents().then(x=>x.join('')),'caffè',`${engine} ${w}x${h} trial ${trial}: input`);
    await page.reload();await page.locator('#board .tile').first().waitFor();
    assert.equal(await page.locator('#board .row').first().locator('.tile').allTextContents().then(x=>x.join('')),'caffè',`${engine} ${w}x${h} trial ${trial}: reload`);
    for(let i=0;i<5;i++)await page.locator('#keyboard button[data-k="Canc"]').click();
    await page.reload();await page.locator('#board .tile').first().waitFor();
    assert.equal(await page.locator('#board .row').first().locator('.tile').allTextContents().then(x=>x.join('')),'',`${engine} ${w}x${h} trial ${trial}: empty reload`);
    if(draftOnly)total++;
  }
  if(draftOnly){if(errors.length)problems.push({viewport:[w,h],errors});await context.close();continue;}
  // Geometry uses actual rendered CSS for every combination; rotate secondary switches.
  const results=await page.evaluate(()=>{
    const root=document.documentElement,app=document.querySelector('#app'),proof=document.querySelector('#proof');
    const pals=['sorbetto','maiolica','opera','aurora','tramonto','oceano','classico','laguna'],fonts=['fraunces','source-serif','atkinson','space-grotesk','plex-mono'],shapes=['pebble','circle','squircle','square','mineral'],effects=['original','reduced','flat'];
    let n=0,issues=[];
    for(const mode of ['daily','inf']){
      root.dataset.mode=mode;proof.hidden=mode==='daily';if(mode==='inf'){proof.textContent='Modalità infinita · parola n°100';const b=document.createElement('button');b.className='proof-back';b.textContent='← Parola del giorno';proof.append(b);}
      for(const pal of pals)for(const theme of ['light','dark'])for(const font of fonts)for(const shape of shapes)for(const fx of effects){
        root.dataset.palette=pal;root.dataset.theme=theme;root.dataset.font=font;root.dataset.shape=shape;root.dataset.effects=fx;root.dataset.marks=String(n%2);root.dataset.contrast=String(Math.floor(n/2)%2);root.dataset.muted=String(Math.floor(n/4)%2);
        const keys=[...document.querySelectorAll('#keyboard .key')],tiles=[...document.querySelectorAll('#board .tile')];
        const ar=app.getBoundingClientRect();const bad=[...keys,...tiles].filter(el=>{const r=el.getBoundingClientRect();return r.width<12||r.height<12||r.left<ar.left-1||r.right>ar.right+1;});
        const k=document.querySelector('#keyboard').getBoundingClientRect(),board=document.querySelector('#board').getBoundingClientRect();
        if((bad.length||k.top+2<board.top||root.scrollWidth>root.clientWidth+2)&&issues.length<20)issues.push({mode,pal,theme,font,shape,fx,bad:bad.length,scroll:root.scrollWidth-root.clientWidth});
        n++;
      }
    }return {n,issues};
  });
  total+=results.n;problems.push(...results.issues.map(x=>({...x,viewport:[w,h]})));if(errors.length)problems.push({viewport:[w,h],errors});await context.close();
 }
 console.log(JSON.stringify({engine,scenarios:total,problems},null,2));assert.equal(problems.length,0);
 }finally{await browser.close();}
}
run().catch(e=>{console.error(e);process.exitCode=1;}).finally(()=>server.close());
