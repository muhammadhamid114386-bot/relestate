import {test,expect} from '@playwright/test';
import {locations,properties,filterProperties} from '../properties.js';

test('neighbourhood cards navigate to the existing filtered inventory and CTA opens all homes',async({page})=>{
  for(const [index,location] of locations.entries()){
    await page.goto('/#locations');
    const card=page.locator('#locations .location-card').nth(index);
    await expect(card).toHaveAccessibleName('Explore illustrative properties in '+location);
    await card.click();
    expect(new URL(page.url()).searchParams.get('location')).toBe(location);
    await expect(page.locator('#collection-results [data-property-card]')).toHaveCount(filterProperties(properties,{location}).length);
    await expect(page.locator('#collection-filters [name=location]')).toHaveValue(location);
  }
  await page.goto('/#locations');await page.getByRole('link',{name:'Explore all locations',exact:true}).click();
  expect(new URL(page.url()).pathname).toBe('/properties.html');
  await expect(page.locator('#collection-results [data-property-card]')).toHaveCount(properties.length);
});

test('neighbourhood grid keeps equal portrait cards and the aligned mobile landscape at ten widths',async({page})=>{
  await page.emulateMedia({reducedMotion:'reduce'});await page.goto('/#locations');
  for(const width of [1920,1440,1280,1024,768,430,390,375,360,320]){
    await page.setViewportSize({width,height:1000});
    const result=await page.locator('#locations').evaluate(section=>{
      const box=node=>{const r=node.getBoundingClientRect();return {x:r.x,y:r.y,width:r.width,height:r.height,right:r.right,bottom:r.bottom};};
      const cards=[...section.querySelectorAll('.location-card')];
      const collides=(a,b)=>a.x<b.right&&a.right>b.x&&a.y<b.bottom&&a.bottom>b.y;
      return {
        cards:cards.map(box),
        overflowing:document.documentElement.scrollWidth>innerWidth,
        titlesClear:cards.every(card=>!collides(box(card.querySelector('h3')),box(card.querySelector('.neighbourhood-round-arrow')))),
        copyContained:cards.every(card=>[...card.querySelectorAll('.location-top,h3,.neighbourhood-card-description')].every(node=>{const r=box(node),parent=box(card);return r.x>=parent.x&&r.right<=parent.right+1&&r.bottom<=parent.bottom;})),
        center:getComputedStyle(cards[1]).backgroundColor,
        background:getComputedStyle(section).backgroundImage,
        waves:box(section.querySelector('.neighbourhood-bottom-waves'))
      };
    });
    const [first,second,third]=result.cards;
    expect(result.overflowing,`${width}px overflow`).toBe(false);
    expect(result.titlesClear,`${width}px title/arrow collision`).toBe(true);
    expect(result.copyContained,`${width}px copy escaped its card`).toBe(true);
    expect(result.center).toBe('rgb(16, 61, 48)');
    expect(result.background).toBe('none');
    expect(Math.abs(first.width-second.width)).toBeLessThan(1);
    expect(first.height).toBe(second.height);
    if(width>1050){
      expect(first.height).toBe(third.height);expect(Math.abs(first.width-third.width)).toBeLessThan(1);
      expect(Math.abs(first.y-third.y)).toBeLessThan(1);
    }else{
      expect(third.y).toBeGreaterThanOrEqual(first.bottom);
      expect(Math.abs(third.x-first.x)).toBeLessThan(1);
      expect(Math.abs(third.right-second.right)).toBeLessThan(1);
      expect(third.width).toBeGreaterThan(third.height);
    }
    if(width<=640){expect(first.height).toBeGreaterThan(first.width);expect(first.height).toBeGreaterThanOrEqual(240);expect(first.height).toBeLessThanOrEqual(290);expect(third.height).toBeLessThanOrEqual(210);}
    expect(result.waves.y,`${width}px waves are restricted to the lower section`).toBeGreaterThan(first.y);
  }
});

test('neighbourhood artwork and genuine serif load locally with illustrative labels',async({page})=>{
  const errors=[];page.on('pageerror',error=>errors.push(error.message));
  await page.goto('/#locations');await page.locator('#locations').scrollIntoViewIfNeeded();
  await page.locator('#locations img').evaluateAll(images=>Promise.all(images.map(image=>image.decode())));
  expect(await page.locator('#locations img').evaluateAll(images=>images.every(image=>image.complete&&image.naturalWidth>0&&image.loading==='lazy'&&/illustrative/i.test(image.alt)))).toBe(true);
  const sources=await page.locator('#locations img').evaluateAll(images=>images.map(image=>image.getAttribute('src')));
  expect(new Set(sources).size).toBe(3);
  await page.evaluate(()=>document.fonts.ready);
  expect(await page.evaluate(()=>document.fonts.check('400 76px "Instrument Serif Upright"'))).toBe(true);
  await expect(page.locator('.neighbourhood-disclosure')).toContainText('Architectural illustrations');
  expect(errors).toEqual([]);
});

test('neighbourhood links have a visible keyboard focus and reduced motion removes travel',async({page})=>{
  await page.emulateMedia({reducedMotion:'reduce'});await page.goto('/#locations');
  const card=page.locator('#locations .location-card').first();
  await card.focus();await page.keyboard.press('Tab');await expect(page.locator('#locations .location-card').nth(1)).toBeFocused();
  const focused=page.locator('#locations .location-card').nth(1);
  expect(await focused.evaluate(node=>parseFloat(getComputedStyle(node).outlineWidth))).toBeGreaterThanOrEqual(2);
  expect(await page.locator('#locations').evaluate(node=>node.getAnimations({subtree:true}).length)).toBe(0);
  await page.keyboard.press('Enter');await expect(page.locator('#collection-results [data-property-card]')).toHaveCount(1);
});

test('desktop neighbourhood hover lifts cards without changing their theme',async({page},testInfo)=>{
  test.skip(testInfo.project.name==='mobile','Desktop hover only');
  await page.goto('/#locations');
  const card=page.locator('#locations .location-card').nth(1);await card.scrollIntoViewIfNeeded();
  await expect(card).toHaveClass(/is-visible/);
  await page.waitForTimeout(900);
  const before=await card.boundingBox();await card.hover();
  await expect.poll(async()=>before.y-(await card.boundingBox()).y).toBeGreaterThan(3);
  expect(await card.evaluate(node=>getComputedStyle(node).backgroundColor)).toBe('rgb(16, 61, 48)');
});
