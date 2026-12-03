import { imageUrl,media } from './media.js';
import { formatPrice,propertyTypes } from './properties.js';
export const e=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export const arrow='<svg class="icon" aria-hidden="true"><use href="#i-arrow"/></svg>';
export const icon=name=>`<svg class="icon" aria-hidden="true"><use href="#i-${name}"/></svg>`;
export function photo(key,cls='',sizes='(max-width:640px) 100vw, 50vw',width=1200) {
  const asset=media[key],srcset=asset.local?'':` srcset="${[480,800,1200,1600].map(w=>e(imageUrl(key,w))+' '+w+'w').join(', ')}" sizes="${sizes}"`;
  return `<img class="${cls}" src="${e(imageUrl(key,width))}"${srcset} alt="${e(asset.alt)}" width="1200" height="800" loading="lazy" decoding="async">`;
}
export function propertyCard(property,compact=false) {
  const amount=formatPrice(property.pricePKR).replace('PKR ','');
  return `<article class="property-card${compact?' compact-property':''}" data-property-card="${property.id}">
  <div class="property-photo"><a href="./properties.html?property=${property.id}" data-property="${property.id}" aria-label="View ${e(property.title)}">${photo(property.imageKey,'','(max-width:640px) 100vw, 33vw',800)}</a><button class="property-save" data-save="${property.id}" aria-label="Save ${e(property.title)}" aria-pressed="false">${icon('bookmark')}</button></div>
  <div class="property-copy"><div class="property-meta"><p class="property-category">${propertyTypes[property.propertyType]}</p><span class="property-card-demo">Demo concept</span></div>
  <h3><a href="./properties.html?property=${property.id}" data-property="${property.id}">${e(property.title)}</a></h3><p class="property-address">${icon('pin')}<span>${e(property.location)}</span></p>
  <dl class="property-spec-line"><div><dt>Area</dt><dd>${property.areaValue} <span>${property.areaUnit}</span></dd></div><div><dt>Bedrooms</dt><dd>${property.bedrooms}</dd></div><div><dt>Bathrooms</dt><dd>${property.bathrooms}</dd></div></dl>
  <div class="property-bottom"><div class="property-price"><span>Illustrative price</span><p class="property-price-amount"><span>PKR </span><strong>${amount}</strong></p></div><a class="property-view" href="./properties.html?property=${property.id}" data-property="${property.id}" aria-label="Details of ${e(property.title)}"><span>Details</span>${arrow}</a></div></div></article>`;
}
