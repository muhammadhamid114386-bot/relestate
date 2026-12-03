import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdir, readFile, readdir, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { buildSite, outputDirectory } from '../scripts/build.mjs';

test('production build contains complete static assets and removes stale server output', async () => {
  await mkdir(outputDirectory, { recursive: true });
  await writeFile(resolve(outputDirectory, 'old-server.mjs'), 'This must never be deployed.');
  const manifest = await buildSite();
  const expectedAssets = ["app.js","assets/fonts/InstrumentSerif-Italic.ttf","assets/fonts/InstrumentSerif-OFL.txt","assets/fonts/PlusJakartaSans-OFL.txt","assets/fonts/PlusJakartaSans.ttf","assets/images/featured-amber-house.jpg","assets/images/hero-residence-mobile.jpg","assets/images/hero-residence.jpg","data.js","favicon.svg","hero.css","hero.js","index.html","optical-glass.js","styles.css"];
  const listed = await readdir(outputDirectory, { recursive: true, withFileTypes: true });
  const fileNames = listed.filter(entry => entry.isFile()).map(entry => resolve(entry.parentPath || entry.path, entry.name).slice(outputDirectory.length + 1).replaceAll('\\\\', '/').replaceAll('\\', '/'));
  assert.deepEqual(fileNames.sort(), [...expectedAssets, 'deployment.json'].sort());
  for (const asset of expectedAssets) {
    assert.deepEqual(await readFile(resolve(outputDirectory, asset)), await readFile(new URL('../' + asset, import.meta.url)), asset + ' must match the tested source');
  }
  const deployed = JSON.parse(await readFile(resolve(outputDirectory, 'deployment.json'), 'utf8'));
  assert.equal(deployed.revision, manifest.revision);
  assert.match(deployed.assetHash, /^[a-f0-9]{64}$/);
  assert.deepEqual(deployed.files.slice().sort(), expectedAssets);
  assert.match(await readFile(resolve(outputDirectory, 'index.html'), 'utf8'), /src="\.\/app\.js"/);
});

test('Vercel serves the static build without a function route or server start command', async () => {
  const config = JSON.parse(await readFile(new URL('../vercel.json', import.meta.url), 'utf8'));
  const pkg = JSON.parse(await readFile(new URL('../package.json', import.meta.url), 'utf8'));
  assert.equal(config.framework, null, 'use the Other/static framework preset');
  assert.equal(config.outputDirectory, 'dist');
  assert.equal(config.buildCommand, 'npm run build');
  assert.equal(pkg.scripts.build, 'node scripts/build.mjs');
  assert.equal(config.functions, undefined);
  assert.equal(config.rewrites, undefined);
  assert.equal(config.routes, undefined);
  assert.equal(config.builds, undefined);
});

