import { readFile,writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { homepage,listing } from './homepage-markup.mjs';
import { propertyDialog,extraDialogs,propertyOptions } from './dialog-markup.mjs';
import { disableOutboundLinks } from './demo-markup.mjs';
const root=fileURLToPath(new URL('../',import.meta.url));
export async function renderPages() {
  let source=await readFile(resolve(root,'index.html'),'utf8');
  const previousHome=source;
  if(source.includes('<!-- PHASE_TWO_START -->'))source=source.replace(/<!-- PHASE_TWO_START -->[\s\S]*?<!-- PHASE_TWO_END -->/,homepage());
  else {
    const begin=source.indexOf('    <div class="intro-strip'),end=source.indexOf('  </main>',begin);
    if(begin<0||end<0)throw new Error('Homepage insertion boundaries were not found.');
    source=source.slice(0,begin)+homepage()+'\n'+source.slice(end);
  }
  source=source.replace('<body>','<body class="phase-two">');
  if(!source.includes('name="robots"'))source=source.replace('<meta name="theme-color"','<meta name="robots" content="noindex, nofollow">\n  <meta name="theme-color"');
  if(!source.includes('href="./homepage.css"'))source=source.replace('<link rel="stylesheet" href="./hero.css">','<link rel="stylesheet" href="./hero.css">\n  <link rel="stylesheet" href="./homepage.css">');
  source=source.replace(/  <link[^>]*(?:fonts\.googleapis\.com|fonts\.gstatic\.com|images\.pexels\.com)[^>]*>\s*\n/g,'');
  source=source.replace(/<dialog class="detail-dialog[\s\S]*?<\/dialog>/,propertyDialog);
  if(!source.includes('id="gallery-dialog"'))source=source.replace('</body>',()=>extraDialogs+'\n</body>');
  else source=source.replace(/<dialog class="gallery-dialog"[\s\S]*?<\/dialog>\s*<dialog class="seller-dialog"[\s\S]*?<\/dialog>/,()=>extraDialogs);
  if(!source.includes('id="viewing-property"'))source=source.replace('<form id="viewing-form">','<form id="viewing-form"><label class="field viewing-property">Property (optional)<select id="viewing-property" name="property">'+propertyOptions+'</select></label>');
  if(!source.includes('id="search-browse"'))source=source.replace('<button class="hero-button hero-button-emerald" id="search-enquire">','<p id="search-match-count" class="search-match-count"></p><a class="editorial-link" id="search-browse" href="./properties.html">Explore matching concepts ↗</a><button class="hero-button hero-button-emerald" id="search-enquire">');
  source=source.replace('aria-label="View saved inspiration"','aria-label="View saved properties"');
  source=source.replace(/<select id="viewing-property"[^>]*>[\s\S]*?<\/select>/,()=>'<select id="viewing-property" name="property" aria-label="Viewing property">'+propertyOptions+'</select>');
  source=source.replace('<a href="#about">Locations</a>','<a href="#locations">Locations</a>');
  source=source.replace('Tell us a little about your next move. Ayaan Noor will take it from there.','Prepare a message in your browser. Nothing is sent automatically.');
  source=source.replace('The collection shows architectural inspiration. Live property availability is confirmed directly with Demo Net.','The collection contains fictional demonstration homes. Current property availability needs direct confirmation.');
  source=disableOutboundLinks(source);
  if(source!==previousHome)await writeFile(resolve(root,'index.html'),source);
  const head=source.slice(0,source.indexOf('<body')).replace(/<title>.*?<\/title>/,'<title>Illustrative property collection — Demo Net concept</title>').replace(/\s*<link rel="stylesheet" href="\.\/(?:concierge|neighbourhoods)\.css">/g,'');
  const iconStart=source.indexOf('<svg class="icon-definitions"'),icons=source.slice(iconStart,source.indexOf('</svg>',iconStart)+6);
  const shared=source.slice(source.indexOf('</main>')+7,source.indexOf('</body>'));
  const collection=listing().replace('<h2>A home for your','<h1 id="collection-title">A home for your').replace('next chapter.</h2>','next chapter.</h1>');
  const collectionSource=disableOutboundLinks(head+'<body class="phase-two">\n<a class="skip-link" href="#main">Skip to content</a>\n'+icons+'\n'+collection+shared+'</body>\n</html>\n');
  const previousCollection=await readFile(resolve(root,'properties.html'),'utf8').catch(()=>'');
  if(collectionSource!==previousCollection)await writeFile(resolve(root,'properties.html'),collectionSource);
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url))await renderPages();
