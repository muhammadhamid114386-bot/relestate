import { copyFile, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { basename, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { renderPages } from './render-pages.mjs';

const projectRoot = fileURLToPath(new URL('../', import.meta.url));
export const outputDirectory = resolve(projectRoot, 'dist');
export const publicAssets = ["index.html","styles.css","app.js","data.js","favicon.svg","properties.html","homepage.css","media.js","properties.js","property-card.js","property-ui.js","ui.js","concierge.js","concierge.css","assets/images/concierge/concierge-house.webp","assets/images/concierge/family-residence.svg","assets/images/concierge/designer-house.svg","assets/images/concierge/furnished-residence.svg","assets/images/concierge/luxury-villa.svg","assets/images/concierge/not-sure-yet.svg","gallery.js","viewing.js","seller.js","hero.css","hero.js","optical-glass.js","assets/images/hero-residence.jpg","assets/images/hero-residence-mobile.jpg","assets/images/featured-amber-house.jpg","assets/fonts/PlusJakartaSans.ttf","assets/fonts/InstrumentSerif-Italic.ttf","assets/fonts/PlusJakartaSans-OFL.txt","assets/fonts/InstrumentSerif-OFL.txt"];

publicAssets.push('neighbourhoods.css','assets/fonts/InstrumentSerif-Regular.ttf','assets/images/neighbourhoods/phase-8.webp','assets/images/neighbourhoods/overseas-block.webp','assets/images/neighbourhoods/safari-valley.webp');
publicAssets.push('property-cards.css');

export async function buildSite() {
  await renderPages();
  // Resolve and verify the exact project output before removing a previous build.
  if (dirname(outputDirectory) !== resolve(projectRoot) || basename(outputDirectory) !== 'dist') {
    throw new Error('Build output must be the dist directory inside this project.');
  }
  await rm(outputDirectory, { recursive: true, force: true });
  await mkdir(outputDirectory, { recursive: true });
  await Promise.all(publicAssets.map(async asset => { const destination = resolve(outputDirectory, asset); await mkdir(dirname(destination), { recursive: true }); await copyFile(resolve(projectRoot, asset), destination); }));
  const revision = process.env.VERCEL_GIT_COMMIT_SHA || process.env.GITHUB_SHA || 'local';
  const hash = createHash('sha256');
  for (const asset of publicAssets) {
    hash.update(asset + '\0');
    hash.update(await readFile(resolve(outputDirectory, asset)));
  }
  const manifest = { revision, assetHash: hash.digest('hex'), files: publicAssets };
  await writeFile(resolve(outputDirectory, 'deployment.json'), JSON.stringify(manifest, null, 2) + '\n');
  console.log('Built static website in dist: ' + publicAssets.length + ' public assets. No server functions.');
  return manifest;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  await buildSite();
}

