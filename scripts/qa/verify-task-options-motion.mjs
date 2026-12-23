const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || 'playwright');
import fs from 'node:fs/promises';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
const out = new URL('../../docs/screenshots/task-options-motion/', import.meta.url).pathname;
await fs.mkdir(out,{recursive:true});
if (process.env.MOTION_EXPORT_DIR) {
  const dir = process.env.MOTION_EXPORT_DIR;
  await fs.mkdir(`${dir}/sketch-card-demo`, { recursive: true });
  await fs.copyFile(`${dir}/sketch-card-demo.html`, `${dir}/sketch-card-demo/index.html`);
}
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH || '/usr/bin/chromium-browser',headless:true,args:['--no-sandbox']});
const report=[],errors=[];
const notes='Revisar o alinhamento do papel e das sombras.\nConferir os controles em telas estreitas.\nManter os valores depois de recolher.\nTestar uma anotação com várias linhas.\nReabrir sem perder o planejamento.\nComparar a transição com calma.';
async function openPage(width,height=1100){const p=await browser.newPage({viewport:{width,height},deviceScaleFactor:1,reducedMotion:'no-preference'});p.on('pageerror',e=>errors.push(e.message));await p.goto(process.env.MOTION_URL || 'http://localhost:8770/sketch-card-demo/');await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(600);assert.equal(await p.getByTestId('motion-b-example').count(),0);await p.getByTestId('motion-show-comparison').click();return p;}
async function tap(p,id){await p.getByTestId(`${id}-toggle`).evaluate(el=>el.click());}
async function sample(p,id){return p.getByTestId(id).evaluate(root=>{
 const svg=root.querySelector('svg'),paper=root.querySelector('[data-testid$="-paper"]'),paths=[...svg.querySelectorAll('path')];
 return {h:paper.getBoundingClientRect().height,svgHeight:Number(svg.getAttribute('height')),d:paths.find(n=>n.getAttribute('transform')==='translate(3 4)')?.getAttribute('d'),outline:paths.find(n=>n.getAttribute('stroke-linejoin')==='round')?.getAttribute('d'),stroke:paths.find(n=>n.getAttribute('stroke-linejoin')==='round')?.getAttribute('stroke-width'),transform:root.querySelector('[data-testid$="-chevron"]').style.transform};
});}
for(const width of [320,390]){
 const p=await openPage(width),result={width,examples:[]};
 assert.equal((await p.getByTestId('motion-a').boundingBox()).height,79);
 await p.getByTestId('task-options-motion-experiment').screenshot({path:`${out}/recolhidos-${width}.png`});
 for(const id of ['motion-a','motion-b']){
  await tap(p,id);await p.waitForTimeout(450);
  const body=p.getByTestId(`${id}-body`),fields=p.getByTestId(`${id}-fields`);
  await fields.getByLabel('Anotações livres',{exact:true}).fill(notes);await p.waitForTimeout(450);
  await fields.getByRole('button',{name:'Aumentar sessões estimadas',exact:true}).click();
  const card=await p.getByTestId(id).boundingBox(),example=await p.getByTestId(`${id}-example`).boundingBox();
  assert.ok(example.y+example.height>=card.y+card.height-1,'example contains whole panel');
  await p.getByTestId(`${id}-example`).screenshot({path:`${out}/${id}-longo-${width}.png`});
  const g=await sample(p,id);assert.equal(g.d,g.outline);assert.equal(g.stroke,'2');assert.ok(Math.abs(g.svgHeight-g.h-9)<.15);
  const noteMetrics=await fields.getByLabel('Anotações livres',{exact:true}).evaluate(n=>({height:n.clientHeight,scroll:n.scrollHeight}));assert.ok(noteMetrics.scroll<=noteMetrics.height+1);
  await tap(p,id);await p.waitForTimeout(25);
  if(await body.count()){assert.equal(await body.getAttribute('aria-hidden'),'true');assert.equal(await body.getAttribute('inert'),'');}
  assert.equal(await p.getByTestId(id).getByRole('textbox',{name:'Anotações livres'}).count(),0);
  await p.waitForTimeout(260);assert.equal(await body.count(),0);assert.equal((await p.getByTestId(id).boundingBox()).height,79);
  await p.getByTestId(`${id}-toggle`).focus();await p.keyboard.press('Tab');assert.equal(await p.evaluate(id=>document.activeElement?.closest(`[data-testid="${id}-body"]`)!=null,id),false);
  await tap(p,id);await p.waitForTimeout(450);assert.equal(await fields.getByLabel('Anotações livres',{exact:true}).inputValue(),notes);assert.equal(await fields.getByLabel('5 sessões estimadas',{exact:true}).count(),1);
  result.examples.push({id,expandedHeight:card.height,reopenedHeight:(await p.getByTestId(id).boundingBox()).height,noteMetrics});
  await tap(p,id);await p.waitForTimeout(270);
 }
 assert.equal(result.examples[0].reopenedHeight,result.examples[1].reopenedHeight);
 await p.evaluate(()=>{window.motionFrames=[];window.recordMotion=true;const loop=()=>{if(!window.recordMotion)return;const root=document.querySelector('[data-testid="motion-a"]'),paper=root.querySelector('[data-testid="motion-a-paper"]'),svg=root.querySelector('svg'),paths=[...svg.querySelectorAll('path')];window.motionFrames.push({t:performance.now(),h:paper.getBoundingClientRect().height,svgHeight:Number(svg.getAttribute('height')),shadow:paths.find(n=>n.getAttribute('transform')==='translate(3 4)')?.getAttribute('d'),outline:paths.find(n=>n.getAttribute('stroke-linejoin')==='round')?.getAttribute('d')});requestAnimationFrame(loop)};requestAnimationFrame(loop)});
 await tap(p,'motion-a');await p.waitForTimeout(55);await tap(p,'motion-a');await p.waitForTimeout(45);await tap(p,'motion-a');await p.waitForTimeout(400);assert.equal(await p.getByTestId('motion-a-toggle').getAttribute('aria-expanded'),'true');
 await tap(p,'motion-a');await p.waitForTimeout(50);await tap(p,'motion-a');await p.waitForTimeout(35);await tap(p,'motion-a');await p.waitForTimeout(300);
 const frames=await p.evaluate(()=>{window.recordMotion=false;return window.motionFrames});assert.ok(frames.some(f=>f.h>71&&f.h<300));assert.ok(frames.every(f=>f.shadow===f.outline&&Math.abs(f.svgHeight-f.h-9)<.15),'same path and height every frame');assert.equal(await p.getByTestId('motion-a-body').count(),0);
 for(let i=0;i<6;i++){await tap(p,'motion-b');await p.waitForTimeout(25);}await p.waitForTimeout(180);assert.equal(await p.getByTestId('motion-b-body').count(),0);
 await tap(p,'motion-b');await p.waitForTimeout(200);await p.getByTestId('motion-b-fields').getByLabel('Anotações livres',{exact:true}).fill('Somente B');await tap(p,'motion-b');await tap(p,'motion-a');await p.waitForTimeout(400);assert.equal(await p.getByTestId('motion-a-fields').getByLabel('Anotações livres',{exact:true}).inputValue(),notes);await tap(p,'motion-a');await p.waitForTimeout(260);
 await p.emulateMedia({reducedMotion:'reduce'});await p.waitForTimeout(80);
 for(const id of ['motion-a','motion-b']){await tap(p,id);await p.waitForTimeout(60);const a=await sample(p,id);await p.waitForTimeout(100);const b=await sample(p,id);assert.equal(a.h,b.h);assert.match(b.transform,/180deg/);await tap(p,id);await p.waitForTimeout(30);assert.equal(await p.getByTestId(`${id}-body`).count(),0);assert.equal((await sample(p,id)).h,70);}
 result.frames=frames;result.reducedMotion=true;report.push(result);await p.close();
}
assert.deepEqual(errors,[]);await fs.writeFile(`${out}/validation.json`,JSON.stringify({platform:'Expo Web / Chromium / Linux',report,errors},null,2));console.log('VALIDATION PASSED',report.map(r=>({width:r.width,frames:r.frames.length,examples:r.examples})));
const p=await openPage(840,1200);
const aBox=await p.getByTestId('motion-a-example').boundingBox(),bBox=await p.getByTestId('motion-b-example').boundingBox();assert.equal(aBox.y,bBox.y);assert.ok(bBox.x>aBox.x+aBox.width);
for(const id of ['motion-a','motion-b']){await tap(p,id);await p.waitForTimeout(400);await p.getByTestId(`${id}-fields`).getByLabel('Anotações livres',{exact:true}).fill('Anotação preservada ao recolher e reabrir.');await p.waitForTimeout(300);await tap(p,id);await p.waitForTimeout(260);}
await p.getByTestId('task-options-motion-experiment').scrollIntoViewIfNeeded();
const framesDir=await fs.mkdtemp('/tmp/task-options-motion-recording-');const cdp=await p.context().newCDPSession(p),captures=[];let chain=Promise.resolve();
cdp.on('Page.screencastFrame',event=>{const i=captures.length;captures.push({t:event.metadata.timestamp,file:`${framesDir}/${String(i).padStart(5,'0')}.jpg`});chain=chain.then(()=>fs.writeFile(captures[i].file,Buffer.from(event.data,'base64')));void cdp.send('Page.screencastFrameAck',{sessionId:event.sessionId});});
await cdp.send('Page.startScreencast',{format:'jpeg',quality:90,maxWidth:840,maxHeight:1200,everyNthFrame:1});await p.waitForTimeout(700);
await tap(p,'motion-a');await tap(p,'motion-b');await p.waitForTimeout(1500);await tap(p,'motion-a');await tap(p,'motion-b');await p.waitForTimeout(1000);
await tap(p,'motion-a');await p.waitForTimeout(65);await tap(p,'motion-a');await p.waitForTimeout(55);await tap(p,'motion-a');await p.waitForTimeout(1000);await tap(p,'motion-b');await p.waitForTimeout(1200);
await tap(p,'motion-a');await tap(p,'motion-b');await p.waitForTimeout(700);await tap(p,'motion-a');await tap(p,'motion-b');await p.waitForTimeout(1200);
await cdp.send('Page.stopScreencast');await chain;
const concat=captures.map((f,i)=>`file '${f.file}'\nduration ${Math.max(.01,(captures[i+1]?.t??f.t+.1)-f.t)}`).join('\n')+`\nfile '${captures.at(-1).file}'\n`;await fs.writeFile(`${framesDir}/concat.txt`,concat);
execFileSync('ffmpeg',['-y','-loglevel','error','-f','concat','-safe','0','-i',`${framesDir}/concat.txt`,'-vf','fps=30,format=yuv420p','-c:v','libx264','-threads','2','-crf','20','-movflags','+faststart',`${out}/comparacao-a-b.mp4`]);
await p.getByTestId('task-options-motion-experiment').screenshot({path:`${out}/comparacao-aberta.png`});console.log('VIDEO',`${out}/comparacao-a-b.mp4`,'frames',captures.length);await browser.close();
