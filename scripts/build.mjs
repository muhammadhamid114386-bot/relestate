import { copyFile, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { basename, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const projectRoot = fileURLToPath(new URL('../', import.meta.url));
export const outputDirectory = resolve(projectRoot, 'dist');
export const publicAssets = ['index.html', 'styles.css', 'app.js', 'data.js', 'favicon.svg'];

export async function buildSite() {
  // Resolve and verify the exact project output before removing a previous build.
  if (dirname(outputDirectory) !== resolve(projectRoot) || basename(outputDirectory) !== 'dist') {
    throw new Error('Build output must be the dist directory inside this project.');
  }
  await rm(outputDirectory, { recursive: true, force: true });
  await mkdir(outputDirectory, { recursive: true });
  await Promise.all(publicAssets.map(asset => copyFile(resolve(projectRoot, asset), resolve(outputDirectory, asset))));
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
