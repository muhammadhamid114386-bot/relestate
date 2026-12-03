import { imageUrl,media } from './media.js';
import { propertySize,formatPrice,propertyTypes } from './properties.js';
export const e=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export const arrow='<svg class="icon" aria-hidden="true"><use href="#i-arrow"/></svg>';
export const icon=name=>`<svg class="icon" aria-hidden="true"><use href="#i-${name}"/></svg>`;
export function photo(key,cls='',sizes='(max-width:640px) 100vw, 50vw',width=1200) {
  const asset=media[key],srcset=asset.local?'':` srcset="${[480,800,1200,1600].map(w=>e(imageUrl(key,w))+' '+w+'w').join(', ')}" sizes="${sizes}"`;
  return `<img class="${cls}" src="${e(imageUrl(key,width))}"${srcset} alt="${e(asset.alt)}" width="1200" height="800" loading="lazy" decoding="async">`;
}
export function propertyCard(property,compact=false) {
  return `<article class="property-card${compact?' compact-property':''}" data-property-card="${property.id}">
  <div class="property-photo"><a href="./properties.html?property=${property.id}" data-property="${property.id}" aria-label="View ${property.title}">${photo(property.imageKey,'','(max-width:640px) 100vw, 33vw',800)}</a><span class="property-disclosure">Demo concept</span><button class="property-save" data-save="${property.id}" aria-label="Save ${property.title}" aria-pressed="false">${icon('bookmark')}</button></div>
  <div class="property-copy"><p class="property-category">${propertyTypes[property.propertyType]}</p><h3><a href="./properties.html?property=${property.id}" data-property="${property.id}">${property.title}</a></h3><p class="property-address">${e(property.location)}</p><dl class="property-spec-line"><div><dt>Area</dt><dd>${propertySize(property)}</dd></div><div><dt>Bedrooms</dt><dd>${property.bedrooms} beds</dd></div><div><dt>Bathrooms</dt><dd>${property.bathrooms} baths</dd></div></dl><div class="property-bottom"><div><span>Illustrative price</span><strong>${formatPrice(property.pricePKR)}</strong></div><a class="round-link" href="./properties.html?property=${property.id}" data-property="${property.id}" aria-label="Details of ${property.title}">${arrow}</a></div></div></article>`;
}
