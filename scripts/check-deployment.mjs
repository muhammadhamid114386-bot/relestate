import { publicAssets } from './build.mjs';
import assert from 'node:assert/strict';
import { appendFile, readFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';

if (!process.env.DEPLOYMENT_URL) throw new Error('DEPLOYMENT_URL is required.');
const base = new URL(process.env.DEPLOYMENT_URL);
const expectedRevision = process.env.EXPECTED_REVISION || process.env.GITHUB_SHA;
if (base.protocol !== 'https:' || base.username || base.password) throw new Error('Use a public HTTPS deployment URL.');
if (!/^[a-f0-9]{40}$/i.test(expectedRevision || '')) throw new Error('A full expected commit SHA is required.');
const assets = publicAssets;
const hash = createHash('sha256');
for (const asset of assets) {
  hash.update(asset + '\0');
  hash.update(await readFile(new URL('../' + asset, import.meta.url)));
}
const expectedAssetHash = hash.digest('hex');
let lastError;

async function get(path) {
  const url = new URL(path, base);
  url.searchParams.set('verify', expectedRevision);
  const response = await fetch(url, { cache: 'no-store', signal: AbortSignal.timeout(10000) });
  const bytes = await response.arrayBuffer();
  const body = /text|javascript|json|svg/.test(response.headers.get('content-type') || '') ? new TextDecoder().decode(bytes) : '';
  assert.equal(response.status, 200, path + ' returned HTTP ' + response.status);
  assert.ok(!body.includes('FUNCTION_INVOCATION_FAILED'), path + ' still invokes a failing function');
  return { body, type: response.headers.get('content-type') || '' };
}

for (let attempt = 1; attempt <= 40; attempt++) {
  try {
    const metadata = JSON.parse((await get('/deployment.json')).body);
    assert.equal(metadata.assetHash, expectedAssetHash, 'Production alias has not switched to these source assets yet');
    if (metadata.revision !== 'local') assert.equal(metadata.revision, expectedRevision, 'Production alias has not switched to this commit yet');
    assert.deepEqual(metadata.files.slice().sort(), assets.slice().sort());
    const home = await get('/');
    assert.match(home.type, /text\/html/);
    assert.match(home.body, /Demo Net/);
    assert.match(home.body, /id="hero-title"/);
    const responses = await Promise.all(assets.map(asset => get('/' + asset)));
    assert.match(responses[1].type, /text\/css/);
    assert.match(responses[2].type, /javascript/);
    assert.match(responses[3].type, /javascript/);
    assert.match(responses[4].type, /image\/svg\+xml/);
    console.log('VERIFIED: ' + base.origin + ' serves the homepage and all static assets over HTTP 200.');
    console.log('VERIFIED REVISION: ' + metadata.revision);
    if (process.env.GITHUB_STEP_SUMMARY) {
      await appendFile(process.env.GITHUB_STEP_SUMMARY, 'Live Vercel check passed: ' + base.origin + '\n\nRevision: ' + metadata.revision + '\n\nHomepage, modules, images, fonts and licences all returned HTTP 200.\n');
    }
    lastError = null;
    break;
  } catch (error) {
    lastError = error;
    console.log('Deployment check ' + attempt + '/40: ' + error.message);
    if (attempt < 40) await new Promise(resolve => setTimeout(resolve, 4000));
  }
}
if (lastError) throw lastError;

