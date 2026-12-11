// Run after npm run build. Renders only local built website files, with no provider settings.
import assert from "node:assert/strict";
import { createServer } from "node:http";
import { readFile, mkdir, mkdtemp, writeFile } from "node:fs/promises";
import { resolve, sep, extname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { tmpdir } from "node:os";
import { spawn } from "node:child_process";

const root=fileURLToPath(new URL("../",import.meta.url));
const dist=resolve(root,"dist");
const types={'.html':'text/html; charset=utf-8','.css':'text/css','.js':'text/javascript','.png':'image/png','.webp':'image/webp','.svg':'image/svg+xml','.woff':'font/woff'};
const server=createServer(async(req,res)=>{
  const path=new URL(req.url,'http://localhost').pathname;
  const file=resolve(dist,'.'+(path==='/features'||path==='/features/'?'/features/index.html':path));
  if(!file.startsWith(dist+sep)){res.writeHead(403);res.end();return;}
  try {const bytes=await readFile(file);res.setHeader('Content-Type',types[extname(file)]||'application/octet-stream');res.end(bytes);}
  catch{res.writeHead(404);res.end('Not found');}
});
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
const url=`http://127.0.0.1:${server.address().port}/features/`;
const profile=await mkdtemp(join(tmpdir(),'tgd-features-browser-'));
const browser=spawn(process.env.FEATURES_BROWSER||'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',['--headless','--no-first-run','--remote-debugging-port=0','--user-data-dir='+profile,'about:blank']);
const timeout=setTimeout(()=>{browser.kill();console.error('Features browser check timed out');process.exit(1);},60000);
try {
  const port=await new Promise((resolve,reject)=>{browser.on('error',reject);browser.once('exit',()=>reject(Error('Browser exited')));browser.stderr.on('data',bytes=>{const m=String(bytes).match(/DevTools listening on ws:\/\/127\.0\.0\.1:(\d+)/);if(m)resolve(m[1]);});});
  const tab=(await(await fetch(`http://127.0.0.1:${port}/json/list`)).json()).find(t=>t.type==='page');
  const ws=new WebSocket(tab.webSocketDebuggerUrl);await new Promise(resolve=>ws.addEventListener('open',resolve,{once:true}));
  let id=0;const pending=new Map(),errors=[];
  ws.addEventListener('message',({data})=>{const m=JSON.parse(data);if(m.id){pending.get(m.id)?.(m);pending.delete(m.id);}if(m.method==='Runtime.exceptionThrown')errors.push(m.params.exceptionDetails);});
  const send=(method,params={})=>new Promise((resolve,reject)=>{pending.set(++id,m=>m.error?reject(Error(m.error.message)):resolve(m.result));ws.send(JSON.stringify({id,method,params}));});
  const evaluate=async expression=>{const result=await send('Runtime.evaluate',{awaitPromise:true,returnByValue:true,expression});assert.ok(!result.exceptionDetails,result.exceptionDetails?.exception?.description);return result.result.value;};
  await send('Runtime.enable');await send('Page.enable');
  await send('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]});
  for(const width of [1440,1280,1100,768,390,320]) {
    await send('Emulation.setDeviceMetricsOverride',{width,height:900,deviceScaleFactor:1,mobile:width<640});
    const loaded=new Promise(resolve=>ws.addEventListener('message',function load({data}){if(JSON.parse(data).method==='Page.loadEventFired'){ws.removeEventListener('message',load);resolve();}}));
    await send('Page.navigate',{url});await loaded;
    const result=await evaluate(`(async()=>{
      await document.fonts.ready;
      const wait=f=>new Promise((resolve,reject)=>{const start=Date.now();const check=()=>{const v=f();if(v)return resolve(v);if(Date.now()-start>10000)return reject(Error('Menu script did not initialise'));setTimeout(check,30);};check();});
      await wait(()=>document.querySelector('.navigation-ready'));
      const visible=el=>el.getClientRects().length&&getComputedStyle(el).visibility!=='hidden';
      const small=[...document.querySelectorAll('a,button,summary')].filter(visible).filter(el=>{const r=el.getBoundingClientRect();return r.height<43.9||r.width<43.9}).map(el=>({text:el.textContent.trim(),h:el.getBoundingClientRect().height,w:el.getBoundingClientRect().width}));
      const lum=rgb=>rgb.map(n=>n/255).map(n=>n<=.04045?n/12.92:((n+.055)/1.055)**2.4).reduce((n,v,i)=>n+v*[.2126,.7152,.0722][i],0);
      const ratio=(a,b)=>(Math.max(lum(a),lum(b))+.05)/(Math.min(lum(a),lum(b))+.05);
      const rgb=color=>color.match(/[\\d.]+/g).slice(0,3).map(Number);
      const contrast=[...document.querySelectorAll('.feature h2,.feature-copy,.feature-label')].map(el=>ratio(rgb(getComputedStyle(el).color),[11,25,43]));
      const nav=document.querySelector('.navigation-links a[href="/features"]');
      return{overflow:document.documentElement.scrollWidth>innerWidth+1,cards:document.querySelectorAll('[data-feature]').length,planned:[...document.querySelectorAll('[data-feature]')].filter(el=>el.querySelector('.status')).map(el=>el.dataset.feature),small,contrast:Math.min(...contrast),active:nav.getAttribute('aria-current'),footer:!!document.querySelector('footer a[href="/features"]'),title:document.querySelectorAll('h1').length,errors:[...document.images].filter(img=>!img.complete||!img.naturalWidth).map(img=>img.src)};
    })()`);
    assert.equal(result.overflow,false,`No horizontal overflow at ${width}px`);
    assert.equal(result.cards,9);assert.deepEqual(result.planned,['premium-designs']);
    assert.deepEqual(result.small,[],`44px tap targets at ${width}px`);
    assert.ok(result.contrast>=4.5,`Text contrast ${result.contrast}`);
    assert.equal(result.active,'page');assert.equal(result.footer,true);assert.equal(result.title,1);assert.deepEqual(result.errors,[]);
    if(width<=1200) {
      assert.equal(await evaluate(`document.querySelector('.navigation-toggle').getAttribute('aria-expanded')`),'false');
      await evaluate(`document.querySelector('.navigation-toggle').focus();document.querySelector('.navigation-toggle').click()`);
      assert.equal(await evaluate(`document.querySelector('.navigation-links a[href="/features"]').getBoundingClientRect().height>=44`),true);
      await send('Input.dispatchKeyEvent',{type:'keyDown',key:'Escape',code:'Escape'});
      await send('Input.dispatchKeyEvent',{type:'keyUp',key:'Escape',code:'Escape'});
      assert.equal(await evaluate(`document.querySelector('.navigation-toggle').getAttribute('aria-expanded')`),'false');
    }
    if(width===1440||width===390) {
      await evaluate(`document.activeElement?.blur();window.scrollTo(0,0)`);
      const layout=await send('Page.getLayoutMetrics');
      const shot=await send('Page.captureScreenshot',{format:'png',captureBeyondViewport:true,clip:{x:0,y:0,width,height:Math.ceil(layout.cssContentSize.height),scale:1}});
      const directory=resolve(root,'docs/screenshots');await mkdir(directory,{recursive:true});
      await writeFile(join(directory,width===1440?'features-desktop.png':'features-phone.png'),Buffer.from(shot.data,'base64'));
    }
    console.log(`Passed ${width}px: 9 sections, coming-soon labels, menu/footer, 44px targets, contrast ${result.contrast.toFixed(2)}:1 and no overflow`);
  }
  const keyboardLoaded=new Promise(resolve=>ws.addEventListener('message',function load({data}){if(JSON.parse(data).method==='Page.loadEventFired'){ws.removeEventListener('message',load);resolve();}}));
  await send('Page.navigate',{url});await keyboardLoaded;
  await send('Input.dispatchKeyEvent',{type:'keyDown',key:'Tab',code:'Tab',windowsVirtualKeyCode:9});
  await send('Input.dispatchKeyEvent',{type:'keyUp',key:'Tab',code:'Tab',windowsVirtualKeyCode:9});
  assert.equal(await evaluate(`document.activeElement.className`),'skip-link');
  await send('Input.dispatchKeyEvent',{type:'keyDown',key:'Enter',code:'Enter',windowsVirtualKeyCode:13});
  await send('Input.dispatchKeyEvent',{type:'keyUp',key:'Enter',code:'Enter',windowsVirtualKeyCode:13});
  assert.equal(await evaluate(`(async()=>{const deadline=Date.now()+2000;while(document.activeElement.id!=='main-content'&&Date.now()<deadline)await new Promise(resolve=>setTimeout(resolve,20));return document.activeElement.id;})()`),'main-content');
  assert.deepEqual(errors,[]);ws.close();
  console.log('Passed keyboard skip-link focus; desktop and phone screenshots saved.');
}finally{clearTimeout(timeout);browser.kill();server.closeAllConnections();await new Promise(resolve=>server.close(resolve));}
