import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { createEnquiryMessage,demoProfile } from '../data.js';
import { disableOutboundLinks } from '../scripts/demo-markup.mjs';
import { properties,filterProperties,getProperty,formatPrice,collectionUrl,readCriteria,matchMessage } from '../properties.js';

test('one disclosed dataset supports numeric filtering, features and saved IDs',()=>{
  assert.equal(properties.length,6);assert.equal(new Set(properties.map(item=>item.id)).size,6);
  assert.ok(properties.every(item=>item.isDemo&&!item.isVerified&&item.availability==='illustrative'&&Number.isFinite(item.pricePKR)));
  const exact=filterProperties(properties,{location:'Overseas Block',size:'10 Marla',bedrooms:'5+',budget:'3-5',features:['Garden']});
  assert.deepEqual(exact.map(item=>item.id),['amber-house']);
  assert.equal(getProperty('amber-house').pricePKR,48500000);
  assert.equal(filterProperties(properties,{budget:'under-2'}).length,0);
  assert.equal(filterProperties(properties,{type:'furnished'}).length,2);
  assert.equal(filterProperties(properties,{type:'furnished',budget:'3-5',features:['Garden']}).length,0);
  assert.deepEqual(filterProperties(properties,{saved:true},['missing','urban-retreat']).map(item=>item.id),['urban-retreat']);
  assert.deepEqual(filterProperties(properties,{size:'1 Kanal'}).map(item=>item.id),['horizon-villa']);
  const sorted=filterProperties(properties,{sort:'price-low'});assert.equal(sorted[0].id,'courtyard-residence');assert.equal(sorted.at(-1).id,'horizon-villa');
  assert.equal(properties.length,6);assert.equal(formatPrice(48500000),'PKR 4.85 Crore');
});

test('collection URLs round-trip selected preferences and concierge copy uses real choices',()=>{
  const values={location:'Overseas Block',type:'designer',budget:'3-5',size:'10 Marla',bedrooms:'5+',features:['Garden','Parking'],saved:true,sort:'price-high'};
  assert.deepEqual(readCriteria(new URL(collectionUrl(values),'https://example.com').search),values);
  assert.equal(collectionUrl({location:'Open to suggestions',size:'Flexible',budget:"Let's discuss"}),'./properties.html');
  const message=matchMessage(values);assert.match(message,/Designer house/);assert.match(message,/Garden, Parking/);assert.match(message,/fictional|illustrative/);assert.doesNotMatch(message,/AI|confirmed booking|received your enquiry/);
});

test('buyer brief preserves international names in a local-only demo preview', () => {
  const message = createEnquiryMessage({name: '  Ali & Zoë  ', intent: 'buy', area: 'Phase 8', budget: 'PKR 3–5 crore', size: '7 Marla', bedrooms: '4+', phone: '+92 300 1234567', notes: 'Garden & study\nQuiet street.'});
  assert.match(message,/Demo enquiry preview/);
  assert.ok(message.includes(demoProfile.company));
  assert.match(message,/no enquiry is sent/);
  assert.doesNotMatch(message,/https?:\/\/|wa\.me|tel:|mailto:/);
  assert.match(message, /Ali & Zoë/);
  assert.match(message, /Budget: PKR 3–5 crore/);
  assert.match(message, /Garden & study\nQuiet street\./);
  assert.doesNotMatch(message, /undefined|null/);
});

test('shareable pages contain fictional contacts and no outbound anchor destinations',async()=>{
  assert.equal(demoProfile.email,'hello@example.com');
  for(const file of ['index.html','properties.html']){
    const html=await readFile(new URL('../'+file,import.meta.url),'utf8');
    assert.doesNotMatch(html,/Abdul Basit|Real Net|Muhammad Hamid|923314115172|itshamid\.com|Rahim Heights/i);
    assert.ok(html.includes(demoProfile.phone));assert.ok(html.includes(demoProfile.email));
    assert.match(html,/data-demo-link/);
    for(const [,href]of html.matchAll(/<a\b[^>]*\bhref="([^"]*)"/g)){
      const target=new URL(href,'https://demo.invalid/');
      assert.equal(target.origin,'https://demo.invalid',file+': outbound anchor '+href);
      assert.equal(target.protocol,'https:');assert.notEqual(href,'');assert.notEqual(href,'#');
    }
  }
});

test('demo link sanitation preserves internal navigation and strips external targets',()=>{
  const links='<a href="https://example.com" target="_blank" rel="noopener">External</a><a href="tel:+12025550147">Call</a><a href="mailto:hello@example.com">Email</a><a href="//example.com">Social</a><a href="">Empty</a><a href="#">Blank</a><a href="./properties.html?type=villa">Homes</a><a href="#about">About</a>';
  const result=disableOutboundLinks(links);
  assert.equal((result.match(/data-demo-link/g)||[]).length,6);
  assert.doesNotMatch(result,/target=|rel=|href="(?:https?:|tel:|mailto:|\/\/|"|#")/);
  assert.match(result,/href="\.\/properties\.html\?type=villa"/);assert.match(result,/href="#about"/);
  assert.equal(disableOutboundLinks(result),result);
});

test('seller brief uses expected price and does not promise a confirmed booking', () => {
  const message = createEnquiryMessage({name: 'Hamid', intent: 'sell'});
  assert.match(message, /Looking to: Sell my property/);
  assert.match(message, /Expected price: Let's discuss/);
  assert.doesNotMatch(message, /Budget:|confirmed|guaranteed/i);
});

test('enquiry requires a name and bounds supplied data', () => {
  assert.throws(() => createEnquiryMessage({name: ' '}), /enter your name/);
  const message = createEnquiryMessage({name: 'A'.repeat(120), intent: '__proto__', notes: 'N'.repeat(1500)});
  assert.match(message, /Explore my options/);
  assert.ok(!message.includes('A'.repeat(81)));
  assert.ok(!message.includes('N'.repeat(1201)));
});

test('document links resolve, IDs are unique, and images have accessibility metadata', async () => {
  const html = await readFile(new URL('../index.html', import.meta.url), 'utf8');
  const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map(match => match[1]);
  assert.equal(new Set(ids).size, ids.length, 'duplicate element IDs');
  for (const [, target] of html.matchAll(/href="#([^"]+)"/g)) assert.ok(ids.includes(target), 'missing anchor target: ' + target);
  for (const [, target] of html.matchAll(/aria-controls="([^"]+)"/g)) assert.ok(ids.includes(target), 'missing controlled target: ' + target);
  const images = [...html.matchAll(/<img\b[^>]*>/g)].map(match => match[0]);
  for (const image of images) {
    assert.match(image, /\balt="/);
    assert.match(image, /\bwidth="/);
    assert.match(image, /\bheight="/);
  }
  assert.equal((html.match(/<h1\b/g) || []).length, 1);
  assert.match(html, /fictional demonstration|fictional demonstration data/);
  assert.match(html, /name="robots" content="noindex, nofollow"/);
  assert.doesNotMatch(html, /href="#"|lorem ipsum|onclick=/i);
  assert.match(html, /name="consent" required/);
});

test('CSS honours reduced motion and keeps blur on the navigation backdrop', async () => {
  const css = (await Promise.all(['styles.css','hero.css','homepage.css'].map(file => readFile(new URL('../' + file, import.meta.url), 'utf8')))).join('\n');
  assert.match(css, /prefers-reduced-motion:reduce/);
  assert.match(css, /backdrop-filter:\s*blur\(16px\)/);
  assert.doesNotMatch(css, /(?:^|[;{])\s*filter:\s*blur/);
  assert.doesNotMatch(css, /\.optical[^{}]*\{[^}]*backdrop-filter/);
});

