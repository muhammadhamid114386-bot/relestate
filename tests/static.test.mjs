import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { homes, filterHomes, createEnquiryMessage, createWhatsAppUrl } from '../data.js';

test('inspiration filters respect categories, saved state, and missing IDs', () => {
  assert.equal(filterHomes(homes, 'all').length, 3);
  assert.ok(filterHomes(homes, 'family').every(home => home.category === 'family'));
  assert.equal(filterHomes(homes, 'family').length, 1);
  assert.equal(filterHomes(homes, 'modern').length, 2);
  assert.deepEqual(filterHomes(homes, 'saved', []), []);
  assert.deepEqual(filterHomes(homes, 'saved', ['missing', homes[1].id]), [homes[1]]);
  assert.equal(homes.length, 3, 'filtering must not mutate source data');
});

test('buyer brief preserves international names and encodes WhatsApp safely', () => {
  const message = createEnquiryMessage({name: '  Ali & Zoë  ', intent: 'buy', area: 'Phase 8', budget: 'PKR 3–5 crore', size: '7 Marla', bedrooms: '4+', phone: '+92 300 1234567', notes: 'Garden & study\nQuiet street.'});
  const url = new URL(createWhatsAppUrl(message));
  assert.equal(url.hostname, 'wa.me');
  assert.equal(url.pathname, '/923314115172');
  assert.equal(url.searchParams.get('text'), message);
  assert.match(message, /Ali & Zoë/);
  assert.match(message, /Budget: PKR 3–5 crore/);
  assert.match(message, /Garden & study\nQuiet street\./);
  assert.doesNotMatch(message, /undefined|null/);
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
  assert.match(html, /Stock images for inspiration/);
  assert.doesNotMatch(html, /href="#"|lorem ipsum|onclick=/i);
  assert.match(html, /name="consent" required/);
});

test('CSS honours reduced motion and keeps blur on the navigation backdrop', async () => {
  const css = (await Promise.all(['styles.css','hero.css'].map(file => readFile(new URL('../' + file, import.meta.url), 'utf8')))).join('\n');
  assert.match(css, /prefers-reduced-motion:reduce/);
  assert.match(css, /backdrop-filter:\s*blur\(16px\)/);
  assert.doesNotMatch(css, /(?:^|[;{])\s*filter:\s*blur/);
  assert.doesNotMatch(css, /\.optical[^{}]*\{[^}]*backdrop-filter/);
});

