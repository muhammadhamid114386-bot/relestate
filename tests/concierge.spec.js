import { test,expect } from '@playwright/test';

async function toDetails(page,{type='Designer house',location='Overseas Block',budget='PKR 3–5 crore',size='10 Marla'}={}) {
  const form=page.locator('#concierge-form');
  for(const label of [type,location,budget,size]) {
    await form.getByLabel(label,{exact:true}).check();
    await page.locator('#wizard-next').click();
  }
  await form.getByLabel('Garden',{exact:true}).check();
  await page.locator('#wizard-next').click();
  await expect(page.locator('#wizard-question')).toHaveText('The finishing touches.');
}

test('concierge validates required choices and keeps native keyboard radio controls',async({page})=>{
  await page.goto('/#property-concierge');
  await expect(page.locator('#wizard-back')).toBeDisabled();
  await expect(page.locator('[data-step="7"]')).toBeDisabled();
  await page.locator('#wizard-next').click();
  await expect(page.locator('#wizard-error')).toHaveText('Please choose an option to continue.');
  const family=page.locator('#concierge-form input[value=family]');
  await expect(family).toBeFocused();
  await page.keyboard.press('Space');await expect(family).toBeChecked();
  await page.keyboard.press('ArrowRight');
  await expect(page.locator('#concierge-form input[value=designer]')).toBeChecked();
  await page.locator('#wizard-next').click();
  await expect(page.locator('#wizard-question')).toBeFocused();
  await expect(page.locator('.wizard-progress')).toHaveAttribute('aria-valuenow','2');
  await expect(page.locator('[data-step="0"]')).toBeEnabled();
});

test('concierge review edits recompute matches and preserve optional notes safely',async({page})=>{
  const outgoing=[];page.on('request',request=>{if(request.method()!=='GET')outgoing.push(request.url());});
  await page.goto('/');await toDetails(page);
  const form=page.locator('#concierge-form');
  await form.getByLabel('Bedrooms',{exact:true}).selectOption('5+');
  await form.getByLabel('Preferred viewing',{exact:true}).selectOption('Virtual walkthrough');
  await form.getByLabel('Anything else?',{exact:true}).fill('Office <script>alert(1)</script> & garden.');
  await page.locator('#wizard-next').click();
  await expect(page.locator('.wizard-summary')).toContainText('5+ bedrooms · Virtual walkthrough');
  await page.locator('[data-edit-step="0"]').click();
  await expect(page.locator('#concierge-form input[value=designer]')).toBeChecked();
  await page.getByLabel('Luxury villa',{exact:true}).check();
  if(await page.locator('.concierge-stepper').isVisible())await page.locator('[data-step="6"]').click();
  else for(let i=0;i<6;i++)await page.locator('#wizard-next').click();
  await expect(page.locator('#wizard-step')).toContainText('No exact matches');
  await page.locator('#wizard-next').click();
  await expect(page.locator('#wizard-message')).toContainText('Property type: Luxury villa');
  await expect(page.locator('#wizard-message')).toContainText('Office <script>alert(1)</script> & garden.');
  await expect(page.locator('#wizard-message')).toContainText('Preferred viewing: Virtual walkthrough');
  await expect(page.locator('#wizard-step script')).toHaveCount(0);
  expect(outgoing).toEqual([]);
});

test('concierge copies the actual enquiry and start again clears the whole search',async({page,context})=>{
  await context.grantPermissions(['clipboard-read','clipboard-write']);
  await page.goto('/');await toDetails(page);
  await page.locator('#wizard-next').click();await page.locator('#wizard-next').click();
  await expect(page.locator('#wizard-step [data-property-card]')).toHaveCount(1);
  await expect(page.locator('#wizard-step [data-property-card]')).toContainText('The Amber House');
  await expect(page.locator('.wizard-progress')).toHaveAttribute('aria-valuenow','8');
  const message=await page.locator('#wizard-message').textContent();
  await page.locator('#wizard-copy').click();
  expect((await page.evaluate(()=>navigator.clipboard.readText())).replace(/\r\n/g,'\n')).toBe(message);
  await page.locator('#wizard-next').click();
  await expect(page.locator('#wizard-step-count')).toHaveText('01 / 08');
  await expect(page.locator('#concierge-form input:checked')).toHaveCount(0);
  await expect(page.locator('[data-step="6"]')).toBeDisabled();
  await expect(page.locator('#wizard-back')).toBeDisabled();
});

test('concierge reduced motion keeps the house and underline visible and removes travel',async({page})=>{
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.goto('/#property-concierge');
  await expect(page.locator('.concierge-house img')).toBeVisible();
  await expect(page.locator('.handwritten-underline')).toBeVisible();
  await page.getByLabel('Designer house',{exact:true}).check();await page.locator('#wizard-next').click();
  expect(await page.locator('#property-concierge').evaluate(node=>node.getAnimations({subtree:true}).length)).toBe(0);
  await expect(page.locator('#wizard-question')).toBeFocused();
});

test('concierge fits seven widths with legible artwork and a two-line desktop title',async({page})=>{
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.goto('/#property-concierge');
  for(const width of [1440,1280,1024,768,390,360,320]){
    await page.setViewportSize({width,height:950});
    const result=await page.locator('#property-concierge').evaluate(section=>{
      const box=node=>node.getBoundingClientRect();
      const options=[...section.querySelectorAll('.wizard-option')];
      const heading=section.querySelector('#concierge-title');
      return {
        overflow:document.documentElement.scrollWidth>innerWidth,
        cards:options.every(option=>{
          const art=box(option.querySelector('.concierge-option-art')),label=box(option.querySelector('.concierge-option-label'));
          return label.right<=art.left+1&&box(option).right<=innerWidth;
        }),
        desktopLines:box(heading).height/parseFloat(getComputedStyle(heading).lineHeight),
        houseBelowText:innerWidth>1000||box(section.querySelector('.concierge-house')).left>=box(section.querySelector('.concierge-intro')).right-5||box(section.querySelector('.concierge-house')).top>=box(section.querySelector('.concierge-intro')).bottom-5
      };
    });
    expect(result.overflow,`${width}px page overflow`).toBe(false);
    expect(result.cards,`${width}px option labels overlap artwork`).toBe(true);
    if(width>=1280)expect(result.desktopLines).toBeLessThan(2.25);
    if(width<=640)expect(result.houseBelowText,`${width}px house overlaps editorial text`).toBe(true);
  }
});
