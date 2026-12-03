import { chromium } from '@playwright/test';
import { spawn } from 'node:child_process';
import { mkdir,writeFile } from 'node:fs/promises';
import assert from 'node:assert/strict';
const server=spawn(process.execPath,['server.mjs','--dist'],{env:{...process.env,PORT:'4189'},stdio:'ignore'});
let browser;
function emit(name,buffer){const encoded=buffer.toString('base64'),size=6000,total=Math.ceil(encoded.length/size);for(let index=0;index<total;index++)console.log('PAGE_REVIEW_IMAGE '+JSON.stringify({name,index,total,data:encoded.slice(index*size,(index+1)*size)}));}
try{
  for(let i=0;i<40;i++){try{if((await fetch('http://127.0.0.1:4189')).ok)break;}catch{}await new Promise(resolve=>setTimeout(resolve,100));}
  browser=await chromium.launch();await mkdir('test-results/homepage-review',{recursive:true});
  for(const [name,width,height] of [['desktop',1440,900],['laptop',1280,720],['tablet',768,1024],['mobile',390,844]]){
    const page=await browser.newPage({viewport:{width,height},isMobile:width<640,hasTouch:width<640,reducedMotion:'reduce'});
    const errors=[];page.on('pageerror',error=>errors.push(error.message));
    await page.addInitScript(()=>{
      window.lab={lcp:0,cls:0,shifts:[]};let session=0,start=0,last=0;
      try{new PerformanceObserver(list=>{for(const entry of list.getEntries())window.lab.lcp=entry.startTime;}).observe({type:'largest-contentful-paint',buffered:true});}catch{}
      try{new PerformanceObserver(list=>{for(const entry of list.getEntries()){if(entry.hadRecentInput)continue;if(entry.startTime-last>1000||entry.startTime-start>5000){start=entry.startTime;session=0;}session+=entry.value;last=entry.startTime;window.lab.cls=Math.max(window.lab.cls,session);window.lab.shifts.push({value:entry.value,time:entry.startTime,sources:entry.sources.map(source=>({node:source.node?.id||source.node?.className,previous:[source.previousRect.x,source.previousRect.y,source.previousRect.width,source.previousRect.height],current:[source.currentRect.x,source.currentRect.y,source.currentRect.width,source.currentRect.height]}))});}}).observe({type:'layout-shift',buffered:true});}catch{}
    });
    await page.goto('http://127.0.0.1:4189/',{waitUntil:'domcontentloaded'});await page.evaluate(()=>document.fonts.ready);await page.waitForTimeout(600);
    const metrics=await page.evaluate(()=>({...window.lab,fcp:performance.getEntriesByName('first-contentful-paint')[0]?.startTime,domContentLoaded:performance.getEntriesByType('navigation')[0].domContentLoadedEventEnd}));
    for(let y=0;y<await page.evaluate(()=>document.body.scrollHeight);y+=650){await page.evaluate(top=>scrollTo(0,top),y);await page.waitForTimeout(65);}
    await page.evaluate(async()=>{await Promise.all([...document.images].filter(image=>image.getAttribute('src')).map(image=>Promise.race([image.decode().catch(()=>{}),new Promise(resolve=>setTimeout(resolve,8000))])));});
    await page.evaluate(()=>scrollTo(0,0));
    const images=await page.evaluate(()=>[...document.images].filter(image=>image.closest('.phase-home')&&image.src).map(image=>({src:image.currentSrc,width:image.naturalWidth,alt:image.alt})));
    console.log('PAGE_QA '+JSON.stringify({name,width,height,metrics,errors,images}));
    assert.deepEqual(errors,[],'No homepage runtime exceptions');
    assert.ok(images.every(image=>image.width>0),'All visible architectural stock assets must load');
    const full=await page.screenshot({path:'test-results/homepage-review/'+name+'-full.jpg',fullPage:true,type:'jpeg',quality:72});
    if(name==='desktop'||name==='mobile'){
      const overview=await page.evaluate(async encoded=>{const image=new Image();image.src='data:image/jpeg;base64,'+encoded;await image.decode();const canvas=document.createElement('canvas');canvas.width=600;canvas.height=Math.round(image.height*600/image.width);const context=canvas.getContext('2d');context.drawImage(image,0,0,canvas.width,canvas.height);return canvas.toDataURL('image/jpeg',.65).split(',')[1];},full.toString('base64'));
      emit(name+'-overview',Buffer.from(overview,'base64'));
      for(const id of ['featured-properties','property-concierge','architecture','about','contact']){
        const shot=await page.locator('#'+id).screenshot({path:'test-results/homepage-review/'+name+'-'+id+'.jpg',type:'jpeg',quality:64,style:'.signature-navbar,.skip-link{visibility:hidden!important}'});emit(name+'-'+id,shot);
      }
    }
    await page.close();
  }
  const page=await browser.newPage({viewport:{width:1440,height:900},reducedMotion:'reduce'});await page.goto('http://127.0.0.1:4189/properties.html');
  await page.evaluate(async()=>{await document.fonts.ready;await Promise.all([...document.images].filter(image=>image.closest('#collection-results')).map(image=>image.decode().catch(()=>{})));});
  emit('collection',await page.screenshot({path:'test-results/homepage-review/collection.jpg',type:'jpeg',quality:65,fullPage:true}));
  emit('property-cards-desktop',await page.locator('#collection-results').screenshot({path:'test-results/homepage-review/property-cards-desktop.jpg',type:'jpeg',quality:72}));
  const phone=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true,reducedMotion:'reduce'});
  await phone.goto('http://127.0.0.1:4189/properties.html');await phone.evaluate(()=>document.fonts.ready);
  const first=phone.locator('#collection-results .property-card').first();await first.scrollIntoViewIfNeeded();await first.locator('img').evaluate(image=>image.decode());
  emit('property-card-mobile',await first.screenshot({path:'test-results/homepage-review/property-card-mobile.jpg',type:'jpeg',quality:76}));
  await first.locator('[data-save]').click();
  emit('property-card-saved',await first.screenshot({path:'test-results/homepage-review/property-card-saved.jpg',type:'jpeg',quality:76}));
}finally{await browser?.close();server.kill();}
