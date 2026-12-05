import { test,expect } from '@playwright/test';
import { properties,formatPrice } from '../properties.js';
import { propertyGallery } from '../property-card.js';

test.beforeEach(async({page})=>{
  await page.addInitScript(()=>sessionStorage.setItem('realnet-door-intro-v2','played'));
});

async function flexibleMatches(page) {
  const form=page.locator('#concierge-form');
  for(const label of ['Not sure yet','Flexible location','Prefer to discuss','Flexible']) {
    await form.getByLabel(label,{exact:true}).check();await page.locator('#wizard-next').click();
  }
  for(let i=0;i<3;i++)await page.locator('#wizard-next').click();
  await expect(page.locator('#wizard-step [data-property-card]')).toHaveCount(properties.length);
}

test('signature cards render actual prices, categories, specifications and gallery counts',async({page})=>{
  const errors=[];page.on('pageerror',error=>errors.push(error.message));
  await page.goto('/properties.html');
  for(const property of properties) {
    const card=page.locator(`#collection-results [data-property-card="${property.id}"]`);
    await expect(card).toHaveAttribute('data-card-size','standard');
    await expect(card.locator('.property-price-amount')).toHaveText(formatPrice(property.pricePKR));
    await expect(card.locator('.property-category-badge')).toHaveAttribute('data-category',property.propertyType);
    await expect(card.locator('.property-status')).toHaveText('Demo');
    await expect(card.locator('.property-price-note')).toHaveText('Illustrative price');
    await expect(card.locator('.property-title')).toHaveText(property.title);
    await expect(card.locator('.property-address')).toHaveText(property.location);
    await expect(card.locator('.property-photo-count')).toHaveText(`${propertyGallery(property).length} Photos`);
    await expect(card.locator('.property-spec-line dt')).toHaveText(['Bedrooms','Bathrooms','Area']);
    await expect(card.locator('.property-spec-line dd')).toHaveText([String(property.bedrooms),String(property.bathrooms),`${property.areaValue} ${property.areaUnit}`]);
    await expect(card.locator('.property-primary-image')).toHaveAttribute('alt',property.alt);
  }
  expect(errors).toEqual([]);
});

test('photo and details controls open real property content and restore keyboard focus',async({page})=>{
  await page.goto('/properties.html');
  const card=page.locator('[data-property-card="courtyard-residence"]');
  const photos=card.locator('[data-property-gallery]');
  await photos.focus();await page.keyboard.press('Enter');
  await expect(page.locator('#gallery-count')).toContainText('01 / 03');
  await expect(page.locator('#gallery-image')).toHaveAttribute('alt',properties[0].alt);
  await page.keyboard.press('ArrowRight');await expect(page.locator('#gallery-count')).toContainText('02 / 03');
  await page.keyboard.press('Escape');await expect(photos).toBeFocused();
  await card.locator('[data-save]').focus();await page.keyboard.press('Space');
  await expect(card.locator('[data-save]')).toHaveAttribute('aria-pressed','true');
  await expect(page.locator('#detail-dialog')).not.toBeVisible();
  const primary=card.locator('.property-view');await primary.focus();await page.keyboard.press('Enter');
  await expect(page.locator('#detail-title')).toHaveText('The Courtyard Residence');
  await expect(page.locator('#detail-price')).toContainText('PKR 2.35 Crore');
  await page.keyboard.press('Escape');await expect(primary).toBeFocused();
  const secondary=card.locator('.property-new-tab');
  await expect(secondary).toHaveAttribute('target','_blank');
  await expect(secondary).toHaveAttribute('rel',/noopener/);
  const popupPromise=page.waitForEvent('popup');await secondary.click();const popup=await popupPromise;
  await expect(popup).toHaveURL(/properties.html\?property=courtyard-residence/);
  await expect(popup.locator('#detail-title')).toHaveText('The Courtyard Residence');
  await expect(popup.locator('#detail-dialog')).toBeVisible();
  await expect(page.locator('#detail-dialog')).not.toBeVisible();await popup.close();
});

test('saved hearts synchronize full, compact and detail instances and across tabs',async({page,context})=>{
  await page.emulateMedia({reducedMotion:'reduce'});await page.goto('/');
  const initial=page.locator('.secondary-properties [data-save="courtyard-residence"]');
  await initial.click();await flexibleMatches(page);
  const compact=page.locator('#wizard-step [data-property-card="courtyard-residence"]');
  await expect(compact).toHaveAttribute('data-card-size','compact');
  await expect(compact.locator('[data-save]')).toHaveAttribute('aria-pressed','true');
  await compact.locator('[data-save]').click();await expect(initial).toHaveAttribute('aria-pressed','false');
  await compact.locator('.property-view').click();await page.locator('#detail-save').click();
  await expect(compact.locator('[data-save]')).toHaveAttribute('aria-pressed','true');
  await expect(initial).toHaveAttribute('aria-pressed','true');await page.keyboard.press('Escape');
  const tab=await context.newPage();await tab.goto('/properties.html');
  const listing=tab.locator('#collection-results [data-property-card="courtyard-residence"]');
  await expect(listing.locator('[data-save]')).toHaveAttribute('aria-pressed','true');
  await listing.evaluate(node=>node.dataset.identity='preserved');
  await compact.locator('[data-save]').click();
  await expect(listing.locator('[data-save]')).toHaveAttribute('aria-pressed','false');
  await expect(listing).toHaveAttribute('data-identity','preserved');
  await listing.locator('[data-save]').click();await expect(initial).toHaveAttribute('aria-pressed','true');
  await tab.locator('#collection-saved').click();await expect(tab.locator('#collection-results [data-property-card]')).toHaveCount(1);
  await compact.locator('[data-save]').click();await expect(tab.locator('#empty-state')).toBeVisible();
  await tab.close();
});

test('closing the property gallery respects focus moved to the next card control',async({page})=>{
  await page.goto('/properties.html');
  const card=page.locator('[data-property-card="courtyard-residence"]');
  await card.locator('[data-property-gallery]').click();
  await page.evaluate(async()=>{
    const dialog=document.querySelector('#gallery-dialog');
    const closed=new Promise(resolve=>dialog.addEventListener('close',resolve,{once:true}));
    dialog.close();document.querySelector('[data-property-card="courtyard-residence"] .property-view').focus();
    await closed;
  });
  await expect(card.locator('.property-view')).toBeFocused();await page.keyboard.press('Enter');
  await expect(page.locator('#detail-dialog')).toBeVisible();
  await expect(page.locator('#detail-title')).toHaveText('The Courtyard Residence');
});

test('full and compact cards remain readable within the page at all ten approved widths',async({page},testInfo)=>{
  test.skip(testInfo.project.name==='mobile','The ten-width matrix is checked once.');
  await page.emulateMedia({reducedMotion:'reduce'});await page.goto('/properties.html');
  for(const width of [1920,1440,1280,1024,768,430,390,375,360,320]) {
    await page.setViewportSize({width,height:1000});
    const result=await page.locator('#collection-results').evaluate(grid=>{
      const bounds=node=>node.getBoundingClientRect();
      const cards=[...grid.querySelectorAll('[data-property-card]')];
      const rects=cards.map(bounds),firstRow=rects.filter(r=>Math.abs(r.top-rects[0].top)<2);
      return {
        overflow:document.documentElement.scrollWidth>innerWidth,
        columns:firstRow.length,
        equalHeight:Math.max(...firstRow.map(r=>r.height))-Math.min(...firstRow.map(r=>r.height))<2,
        valid:cards.every(card=>{
          const photo=bounds(card.querySelector('.property-photo')),save=bounds(card.querySelector('.property-save')),badge=bounds(card.querySelector('.property-category-badge'));
          const actions=[...card.querySelectorAll('.property-actions a')].map(bounds);
          return bounds(card).right<=innerWidth+1&&badge.right<save.left&&save.width>=44&&save.height>=44&&
            actions.every(r=>r.width>=44&&r.height>=44)&&Math.abs(actions[0].top-actions[1].top)<1&&Math.abs(photo.width/photo.height-7/6)<.01&&
            [...card.querySelectorAll('.property-spec-line dd')].every(dd=>dd.scrollWidth<=dd.clientWidth+1);
        })
      };
    });
    expect(result,{message:`${width}px card layout`}).toEqual({overflow:false,columns:width>1100?3:width>640?2:1,equalHeight:true,valid:true});
  }
  await page.setViewportSize({width:1440,height:1000});await page.goto('/');await flexibleMatches(page);
  for(const width of [1920,1440,1280,1024,768,430,390,375,360,320]) {
    await page.setViewportSize({width,height:1000});
    const valid=await page.locator('#wizard-step [data-property-card]').evaluateAll(cards=>{
      const bounds=node=>node.getBoundingClientRect();
      return document.documentElement.scrollWidth<=innerWidth&&cards.every(card=>{
        const rect=bounds(card),badge=bounds(card.querySelector('.property-category-badge')),heart=bounds(card.querySelector('.property-save'));
        return badge.right<heart.left&&[...card.querySelectorAll('.property-spec-line dd')].every(dd=>dd.scrollWidth<=dd.clientWidth+1)&&
          [...card.querySelectorAll('.property-copy *')].every(node=>bounds(node).right<=rect.right+1);
      });
    });
    expect(valid,`${width}px compact card contents fit`).toBe(true);
  }
});

test('missing fields, long titles and category variants use truthful accessible fallbacks',async({page})=>{
  await page.emulateMedia({reducedMotion:'reduce'});await page.goto('/properties.html');
  const title='A very long architectural residence title with a planted courtyard and generous family spaces';
  await page.evaluate(async title=>{
    const {propertyCard}=await import('/property-card.js');
    const grid=document.querySelector('#collection-results');
    grid.innerHTML=propertyCard({id:'qa-empty',title,propertyType:'furnished',images:['invalid','invalid'],pricePKR:null,isDemo:true})+
      propertyCard({id:'qa-rental',title:'Rental formatting fixture',propertyType:'designer',pricePKR:8500000,rentalPeriod:'/ month',availability:'For Rent',images:['living','living','missing'],bedrooms:0,bathrooms:2,areaValue:5,areaUnit:'Marla'});
  },title);
  const empty=page.locator('[data-property-card="qa-empty"]');
  await expect(empty.locator('.property-image-fallback')).toBeVisible();
  await expect(empty.locator('.property-photo-count')).toHaveText('No photos');
  await expect(empty.locator('button[data-property-gallery]')).toHaveCount(0);
  await expect(empty.locator('.property-price-amount')).toHaveText('Price on request');
  await expect(empty.locator('.property-address')).toHaveText('Location to confirm');
  await expect(empty.locator('.property-spec-line dd')).toHaveText(['—','—','—']);
  await expect(empty.locator('.property-title a')).toHaveAccessibleName(title);
  await expect(empty.locator('.property-category-badge')).toHaveAttribute('data-category','furnished');
  const rental=page.locator('[data-property-card="qa-rental"]');
  await expect(rental.locator('.property-price-amount')).toHaveText('PKR 85 Lakh / month');
  await expect(rental.locator('.property-status')).toHaveText('For Rent');
  await expect(rental.locator('.property-price-note')).toHaveCount(0);
  await expect(rental.locator('.property-photo-count')).toHaveText('1 Photo');
  for(const width of [1440,390,320]) {
    await page.setViewportSize({width,height:1000});
    expect(await empty.locator('.property-title').evaluate(node=>node.clientHeight<=parseFloat(getComputedStyle(node).lineHeight)*2+1)).toBe(true);
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  }
});

test('failed property photographs keep a visible fallback and usable controls',async({page})=>{
  await page.route('**/images.unsplash.com/**',route=>route.abort());
  await page.goto('/properties.html');
  const card=page.locator('[data-property-card="courtyard-residence"]');await card.scrollIntoViewIfNeeded();
  await expect(card.locator('.property-primary-image')).toHaveClass(/image-unavailable/);
  await expect(card.locator('.property-image-fallback')).toBeVisible();
  await expect(card.locator('.property-primary-image')).not.toBeVisible();
  await expect(card.locator('[data-save]')).toBeVisible();await expect(card.locator('.property-view')).toBeVisible();
});

test('unavailable browser storage preserves in-session save behavior without runtime errors',async({page})=>{
  const errors=[];page.on('pageerror',error=>errors.push(error.message));
  await page.addInitScript(()=>{
    Storage.prototype.getItem=function(){throw new DOMException('Storage disabled','SecurityError');};
    Storage.prototype.setItem=function(){throw new DOMException('Storage disabled','SecurityError');};
  });
  await page.goto('/properties.html');
  const save=page.locator('[data-property-card="courtyard-residence"] [data-save]');
  await save.click();await expect(save).toHaveAttribute('aria-pressed','true');
  await save.click();await expect(save).toHaveAttribute('aria-pressed','false');expect(errors).toEqual([]);
});

test('reduced motion disables card travel and filtered cards do not replay entrance effects',async({page})=>{
  await page.emulateMedia({reducedMotion:'reduce'});await page.goto('/properties.html');
  const card=page.locator('[data-property-card="courtyard-residence"]');
  await card.locator('[data-save]').click();
  expect(await card.evaluate(node=>node.getAnimations({subtree:true}).length)).toBe(0);
  expect(await card.evaluate(node=>getComputedStyle(node).transform)).toBe('none');
  await page.emulateMedia({reducedMotion:'no-preference'});await page.reload();
  await page.locator('#collection-filters [name=type]').selectOption('family');
  await page.getByRole('button',{name:'Apply filters'}).click();
  const inserted=page.locator('#collection-results [data-property-card]');
  await expect(inserted).toHaveCount(3);
  expect(await inserted.evaluateAll(cards=>cards.every(card=>!card.classList.contains('motion-ready')&&getComputedStyle(card).opacity==='1'))).toBe(true);
});

test('homepage phones show a compact two-by-two collection with working featured-property controls',async({page},testInfo)=>{
  await page.emulateMedia({reducedMotion:'reduce'});await page.goto('/');
  for(const width of testInfo.project.name==='desktop'?[320,360,375,390,430,540,640,641,768,1440]:[390]){
    await page.setViewportSize({width,height:1000});
    const result=await page.locator('.secondary-properties').evaluate(grid=>{
      const rect=node=>node.getBoundingClientRect();
      const cards=[...grid.querySelectorAll('[data-property-card]')].filter(card=>getComputedStyle(card).display!=='none');
      const rows=cards.map(card=>rect(card).top);
      return {
        count:cards.length,
        columns:rows.filter(top=>Math.abs(top-rows[0])<1).length,
        overflow:document.documentElement.scrollWidth>innerWidth,
        flagship:getComputedStyle(document.querySelector('#featured-properties .flagship')).display!=='none',
        maxHeight:Math.max(...cards.map(card=>rect(card).height)),
        valid:cards.every(card=>rect(card).right<=innerWidth+1&&
          [...card.querySelectorAll('.property-copy *')].every(node=>rect(node).right<=rect(card).right+1)&&
          [...card.querySelectorAll('dt,dd')].every(node=>node.scrollWidth<=node.clientWidth+1)&&
          [...card.querySelectorAll('.property-save,.property-photo-count,.property-actions a')].every(node=>rect(node).width>=(innerWidth<=640?44:34)&&rect(node).height>=(innerWidth<=640?44:34)))
      };
    });
    expect(result.count,`${width}px visible cards`).toBe(width<=640?4:3);
    expect(result.columns,`${width}px columns`).toBe(width>1100?3:2);
    expect(result.overflow).toBe(false);expect(result.valid,`${width}px readable contents and controls`).toBe(true);
    expect(result.flagship).toBe(width>640);
    if(width<=430)expect(result.maxHeight).toBeLessThan(470);
  }
  await page.setViewportSize({width:390,height:1000});
  const featured=page.locator('.secondary-properties [data-home-featured]');
  await featured.locator('[data-save]').click();await expect(featured.locator('[data-save]')).toHaveAttribute('aria-pressed','true');
  await expect(page.locator('.flagship [data-save]')).toHaveAttribute('aria-pressed','true');
  await featured.locator('.property-view').click();await expect(page.locator('#detail-title')).toHaveText('The Amber House');
  await page.keyboard.press('Escape');await expect(featured.locator('.property-view')).toBeFocused();
  await featured.locator('[data-property-gallery]').click();await expect(page.locator('#gallery-count')).toContainText('01 / 03');
  await page.keyboard.press('Escape');
  await page.setViewportSize({width:1440,height:1000});await expect(page.locator('#featured-properties .flagship')).toBeVisible();
  await expect(featured).toBeHidden();
});
