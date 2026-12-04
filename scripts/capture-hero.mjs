import { chromium } from '@playwright/test';
import { spawn } from 'node:child_process';
import { mkdir } from 'node:fs/promises';
import assert from 'node:assert/strict';
const server = spawn(process.execPath,['server.mjs','--dist'],{env:{...process.env,PORT:'4188'},stdio:'ignore'});
let browser;
function logReview(name, image) {
  const encoded=image.toString('base64'),size=6000,total=Math.ceil(encoded.length/size);
  for(let index=0;index<total;index++)console.log('HERO_REVIEW_IMAGE '+JSON.stringify({name,index,total,data:encoded.slice(index*size,(index+1)*size)}));
}
try {
  for(let i=0;i<40;i++){try{if((await fetch('http://127.0.0.1:4188')).ok)break;}catch{}await new Promise(r=>setTimeout(r,100));}
  browser=await chromium.launch();
  await mkdir('test-results/hero-review',{recursive:true});
  const desktop=await browser.newPage({viewport:{width:1440,height:900},reducedMotion:'reduce'});
  const errors=[];desktop.on('pageerror',error=>errors.push(error.message));
  await desktop.goto('http://127.0.0.1:4188/',{waitUntil:'domcontentloaded'});
  await desktop.evaluate(async()=>{await document.fonts.ready;await document.fonts.load('800 64px "Plus Jakarta Sans"');await document.fonts.load('italic 64px "Instrument Serif"');});
  await desktop.waitForTimeout(1200);
  console.log('HERO_RENDER_STATE '+JSON.stringify(await desktop.evaluate(()=>({mode:document.querySelector('#featured-residence')?.dataset.glassMode,canvas:typeof CanvasRenderingContext2D,svg:typeof SVGFEDisplacementMapElement,fonts:[...document.fonts].map(f=>({family:f.family,style:f.style,status:f.status})),thumbnails:document.querySelectorAll('.thumbnail').length})))+' ERRORS '+JSON.stringify(errors));
  assert.deepEqual(errors,[],'Hero runtime must not throw.');
  await desktop.locator('#featured-residence[data-glass-mode=displacement]').waitFor({timeout:6000});
  const clip=await desktop.locator('#featured-residence').boundingBox();
  const normal=await desktop.screenshot({type:'png'});
  await desktop.locator('feDisplacementMap').evaluate(node=>node.setAttribute('scale','0'));
  await desktop.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
  const plain=await desktop.screenshot({type:'png'});
  const comparison=await desktop.evaluate(async({a,b,clip})=>{
    const images=await Promise.all([a,b].map(async src=>{const image=new Image();image.src='data:image/png;base64,'+src;await image.decode();const canvas=document.createElement('canvas');canvas.width=image.width;canvas.height=image.height;const context=canvas.getContext('2d');context.drawImage(image,0,0);return context.getImageData(0,0,canvas.width,canvas.height);}));
    let edgeChanged=0,centerChanged=0,edgeSamples=0,centerSamples=0;
    for(let y=Math.ceil(clip.y);y<clip.y+clip.height-1;y++){for(let x=Math.ceil(clip.x);x<clip.x+clip.width-1;x++){const distance=Math.min(x-clip.x,y-clip.y,clip.x+clip.width-x,clip.y+clip.height-y);const i=(y*images[0].width+x)*4;let delta=0;for(let c=0;c<3;c++)delta+=Math.abs(images[0].data[i+c]-images[1].data[i+c]);if(distance<26){edgeSamples++;if(delta>18)edgeChanged++;}else if(distance>60){centerSamples++;if(delta>18)centerChanged++;}}}
    return {edgeChanged,centerChanged,edgeSamples,centerSamples};
  },{a:normal.toString('base64'),b:plain.toString('base64'),clip});
  console.log('OPTICAL_GLASS_PIXELS '+JSON.stringify(comparison));
  assert.ok(comparison.edgeChanged>50,'The lens must change actual image pixels along its perimeter.');
  assert.ok(comparison.centerChanged/Math.max(1,comparison.centerSamples)<0.04,'The center and foreground must remain clear.');
  await desktop.locator('feDisplacementMap').evaluate(node=>node.setAttribute('scale','28'));
  await desktop.screenshot({path:'test-results/hero-review/desktop.jpg',type:'jpeg',quality:78});
  for(const [name,width,height] of [['desktop',1440,900],['laptop',1280,720],['mobile',390,844],['tablet',768,1024]]){
    const page=await browser.newPage({viewport:{width,height},isMobile:width<640,deviceScaleFactor:1,reducedMotion:'reduce'});
    await page.goto('http://127.0.0.1:4188/');
    await page.evaluate(()=>document.fonts.ready);
    const image=await page.locator('.hero-signature').screenshot({path:'test-results/hero-review/'+name+'.jpg',type:'jpeg',quality:62});
    logReview(name,image);
    await page.close();
  }
  await desktop.locator('.nav-dropdown summary').first().hover();
  await desktop.locator('.nav-dropdown[open] .nav-dropdown-panel').waitFor();
  logReview('dropdown',await desktop.screenshot({path:'test-results/hero-review/dropdown.jpg',type:'jpeg',quality:68}));
  await desktop.mouse.move(20,180);
  await desktop.emulateMedia({reducedMotion:'no-preference'});
  await desktop.evaluate(()=>scrollTo({top:300,behavior:'instant'}));
  await desktop.waitForTimeout(600);
  logReview('scroll',await desktop.screenshot({path:'test-results/hero-review/scroll.jpg',type:'jpeg',quality:68}));
  console.log('SCROLL_REVIEW_STATE '+JSON.stringify(await desktop.evaluate(()=>({parallax:document.querySelector('.hero-signature').style.getPropertyValue('--hero-parallax'),navbar:getComputedStyle(document.querySelector('.signature-navbar')).backdropFilter,classes:document.querySelector('.signature-navbar').className}))));
  const mobile=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true,reducedMotion:'reduce'});
  await mobile.goto('http://127.0.0.1:4188/');
  await mobile.evaluate(()=>scrollTo({top:document.querySelector('.hero-signature').offsetHeight+400,behavior:'instant'}));
  await mobile.waitForTimeout(200);
  console.log('MOBILE_NAV_STATE '+JSON.stringify(await mobile.evaluate(()=>{
    const nav=document.querySelector('.signature-navbar'),rect=nav.getBoundingClientRect(),hit=document.elementFromPoint(rect.x+40,rect.y+rect.height/2);
    return {nav:{x:rect.x,y:rect.y,width:rect.width,height:rect.height},hit:hit?.outerHTML.slice(0,240),heroZ:getComputedStyle(document.querySelector('.hero-signature')).zIndex};
  })));
  logReview('mobile-content',await mobile.screenshot({path:'test-results/hero-review/mobile-content.jpg',type:'jpeg',quality:68}));
  for(const [name,width,height] of [['desktop',1440,900],['mobile',390,844]]){
    const entrance=await browser.newPage({viewport:{width,height},isMobile:width<640,deviceScaleFactor:1,reducedMotion:'no-preference'});
    const reviewClock = new Date();
    await entrance.clock.install({time:reviewClock});
    await entrance.clock.pauseAt(new Date(reviewClock.getTime()+1000));
    await entrance.goto('http://127.0.0.1:4188/',{waitUntil:'domcontentloaded'});
    await entrance.waitForFunction(()=>document.querySelector('#brand-intro').classList.contains('intro-running'));
    const stage=async time=>entrance.evaluate(time=>document.querySelector('#brand-intro').getAnimations({subtree:true}).forEach(animation=>{animation.pause();animation.currentTime=time;}),time);
    await stage(330);
    await entrance.evaluate(()=>document.fonts.ready);
    logReview('intro-initial-'+name,await entrance.screenshot({path:'test-results/hero-review/intro-initial-'+name+'.jpg',type:'jpeg',quality:76}));
    await stage(720);
    logReview('intro-letters-'+name,await entrance.screenshot({path:'test-results/hero-review/intro-letters-'+name+'.jpg',type:'jpeg',quality:76}));
    await stage(1350);
    logReview('intro-'+name,await entrance.screenshot({path:'test-results/hero-review/intro-'+name+'.jpg',type:'jpeg',quality:76}));
    await stage(2090);
    logReview('intro-opening-'+name,await entrance.screenshot({path:'test-results/hero-review/intro-opening-'+name+'.jpg',type:'jpeg',quality:72}));
    await entrance.close();
  }
} finally { await browser?.close();server.kill(); }

