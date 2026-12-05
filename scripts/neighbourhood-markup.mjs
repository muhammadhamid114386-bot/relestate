import { locations,collectionUrl } from '../properties.js';
import { e } from '../property-card.js';

const pin='<svg class="neighbourhood-pin" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19.5 9.5c0 5.5-7.5 12-7.5 12S4.5 15 4.5 9.5a7.5 7.5 0 1 1 15 0Z"/><circle cx="12" cy="9.5" r="2.4"/></svg>';
const diagonal='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 19 19 5M5 5h14v14"/></svg>';
const right='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 12h16m-6-6 6 6-6 6"/></svg>';
// Presentation follows the existing location order; names and links come from the shared data.
const presentation=[
  {id:'phase-8',editorial:'Phase 8',image:'phase-8',width:960,height:498,alt:'Illustrative white and timber residence with a landscaped garden; not a verified property in this neighbourhood.'},
  {id:'overseas',editorial:'Overseas',image:'overseas-block',width:615,height:373,alt:'Illustrative stone and timber residence with warm interior lighting; not verified neighbourhood inventory.'},
  {id:'safari',editorial:'Safari',image:'safari-valley',width:960,height:607,alt:'Illustrative contemporary home with a tall stone facade and garden; not a verified property in Safari Valley.'}
];

function neighbourhoodCard(location,index) {
  const item=presentation[index],featured=index===1;
  const title=index===0?'<span>Bahria Town</span><span>Phase 8</span>':index===1?e(location).replace(' ','<br class="neighbourhood-mobile-break"> '):e(location);
  return `<a class="location-card neighbourhood-card${featured?' neighbourhood-card--featured':''} neighbourhood-card--${item.id}" href="${e(collectionUrl({location}))}" aria-label="Explore illustrative properties in ${e(location)}" data-neighbourhood="${item.id}" data-reveal="neighbourhood-card" style="--stagger:${index*85}ms">
    <div class="location-top">${pin}<span class="neighbourhood-region"><span class="neighbourhood-region-desktop">Rawalpindi / </span>Bahria Town</span><span class="neighbourhood-index">${String(index+1).padStart(2,'0')}</span></div>
    <p class="neighbourhood-editorial-title">${item.editorial}</p>
    <div class="location-bottom"><h3>${title}</h3><span class="neighbourhood-round-arrow">${diagonal}</span></div>
    <p class="neighbourhood-card-description"><span class="neighbourhood-description-desktop">Explore the illustrative collection</span><span class="neighbourhood-description-mobile">Explore collection</span></p>
    <div class="neighbourhood-architecture"><img src="./assets/images/neighbourhoods/${item.image}.webp" alt="${item.alt}" width="${item.width}" height="${item.height}" loading="lazy" decoding="async"></div>
  </a>`;
}

export function neighbourhoodSection() {
  return `<section class="editorial-section neighbourhood-section" id="locations" aria-labelledby="neighbourhood-title">
    <div class="frame neighbourhood-content">
      <header class="neighbourhood-header">
        <div class="neighbourhood-heading">
          <p class="neighbourhood-eyebrow" data-reveal="text"><span class="neighbourhood-eyebrow-icon">${pin}</span><span>A sense of place</span><span class="neighbourhood-eyebrow-line" aria-hidden="true"></span></p>
          <h2 id="neighbourhood-title"><span data-reveal="text">Discover your next</span><em data-reveal="text" style="--stagger:70ms">neighbourhood.<svg class="neighbourhood-underline" viewBox="0 0 320 28" preserveAspectRatio="none" aria-hidden="true"><path d="M6 23C95 3 218 1 313 15" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" pathLength="1"/></svg></em></h2>
        </div>
        <div class="neighbourhood-support"><p data-reveal="text" style="--stagger:120ms">Explore the locations that shape your everyday living experience.</p><a class="neighbourhood-explore" href="./properties.html" data-reveal="text" style="--stagger:160ms">Explore all locations ${right}</a></div>
      </header>
      <div class="location-grid neighbourhood-grid">${locations.map(neighbourhoodCard).join('')}</div>
      <p class="neighbourhood-disclosure">Architectural illustrations · Explore the illustrative collection. Current properties and availability require confirmation.</p>
    </div>
    <svg class="neighbourhood-bottom-waves" viewBox="0 0 1440 110" preserveAspectRatio="none" aria-hidden="true"><path d="M0 9C155 18 248 104 457 110H0ZM1440 0C1287 47 1233 94 1040 110h400Z" fill="#ccd9a5"/><path d="M0 37C141 12 249 104 429 110H0ZM1440 27C1298 77 1224 106 1088 110h352Z" fill="#103d30"/></svg>
  </section>`;
}
