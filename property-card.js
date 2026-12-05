import { imageUrl,media } from './media.js';
import { formatPrice,propertyTypes } from './properties.js';
export const e=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export const arrow='<svg class="icon" aria-hidden="true"><use href="#i-arrow"/></svg>';
export const icon=name=>`<svg class="icon" aria-hidden="true"><use href="#i-${name}"/></svg>`;
export function photo(key,cls='',sizes='(max-width:640px) 100vw, 50vw',width=1200) {
  const asset=media[key],srcset=asset.local?'':` srcset="${[480,800,1200,1600].map(w=>e(imageUrl(key,w))+' '+w+'w').join(', ')}" sizes="${sizes}"`;
  return `<img class="${cls}" src="${e(imageUrl(key,width))}"${srcset} alt="${e(asset.alt)}" width="1200" height="800" loading="lazy" decoding="async">`;
}
const cardIconPaths={
  family:'<path d="m3 11 9-8 9 8M5 10v11h14V10M9 21v-7h6v7"/>',
  designer:'<path d="m3 8 4-5h10l4 5-9 13Z M3 8h18M7 3l5 18 5-18M7 8l5-5 5 5"/>',
  villa:'<path d="m3 7 4 5 5-8 5 8 4-5-2 13H5ZM5 17h14"/><circle cx="3" cy="6" r="1"/><circle cx="12" cy="3" r="1"/><circle cx="21" cy="6" r="1"/>',
  furnished:'<path d="M5 12V7a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v5M5 12H3v7h18v-7h-2v4H5ZM6 19v2m12-2v2M12 5v10"/>',
  heart:'<path d="M20.8 4.6a5.6 5.6 0 0 0-7.9 0l-.9.9-.9-.9a5.6 5.6 0 0 0-7.9 7.9L12 21l8.8-8.5a5.6 5.6 0 0 0 0-7.9Z"/>',
  camera:'<path d="M3 7h4l2-3h6l2 3h4v14H3Z"/><circle cx="12" cy="13" r="4"/>',
  bed:'<path d="M3 18v3m18-3v3M3 18V9h18v9ZM5 9V5h14v4M3 14h18M7 6v3m10-3v3"/>',
  bath:'<path d="M5 11V8a7 7 0 0 1 14 0M8 11V8h12v3M8 8l3-3M9 14v1m5-1v1m5-1v1M9 19v1m5-1v1m5-1v1"/>',
  area:'<path d="M8 3H3v5m13-5h5v5M3 16v5h5m8 0h5v-5M3 3l6 6m12 12-6-6"/>',
  pin:'<path d="M19.5 9.5c0 5.5-7.5 12-7.5 12S4.5 15 4.5 9.5a7.5 7.5 0 1 1 15 0Z"/><circle cx="12" cy="9.5" r="2.4"/>',
  right:'<path d="M4 12h16m-6-6 6 6-6 6"/>',
  external:'<path d="M14 3h7v7M21 3 10 14M10 4H4v17h17v-6"/>'
};
export const cardIcon=name=>`<svg class="signature-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${cardIconPaths[name]||cardIconPaths.family}</svg>`;

export function propertyGallery(property) {
  const usable=key=>typeof key==='string'&&Object.hasOwn(media,key)&&Boolean(media[key].local||media[key].id);
  const images=Array.isArray(property.images)?property.images.filter(usable):[];
  const primary=usable(property.imageKey)?property.imageKey:images[0];
  return [...new Set([primary,...images].filter(Boolean))];
}

function statusLabel(property) {
  if(property.isDemo)return 'Demo';
  const statuses={'for-sale':'For Sale','for-rent':'For Rent',sold:'Sold',rented:'Rented','under-offer':'Under Offer'};
  return statuses[String(property.status||property.availability||'').trim().toLowerCase().replace(/\s+/g,'-')]||'';
}

export function propertyCard(property,options={}) {
  if(!property?.id)return '';
  const compact=options===true||options==='compact'||options?.size==='compact';
  const gallery=propertyGallery(property),primary=gallery[0],count=gallery.length;
  const id=e(property.id),title=e(property.title||'Property details');
  const href='./properties.html?property='+encodeURIComponent(property.id);
  const hasPrice=Number.isFinite(property.pricePKR)&&property.pricePKR>=0;
  const amount=hasPrice?formatPrice(property.pricePKR).replace(/^PKR /,''):'Price on request';
  const status=statusLabel(property),category=Object.hasOwn(propertyTypes,property.propertyType)?property.propertyType:'unknown';
  const categoryLabel=propertyTypes[category]||'Property';
  const numeric=value=>Number.isFinite(value)&&value>=0?String(value):'—';
  const area=Number.isFinite(property.areaValue)&&property.areaValue>0&&property.areaUnit?`${property.areaValue} ${property.areaUnit}`:'—';
  const image=primary?photo(primary,'property-primary-image',compact?'(max-width:640px) 100vw, 240px':'(max-width:640px) calc(100vw - 40px), (max-width:1100px) 45vw, 440px',800):'';
  return `<article class="property-card signature-card${compact?' compact-property':''}" data-property-card="${id}" data-card-size="${compact?'compact':'standard'}" ${compact?'':`data-reveal="property-card" style="--stagger:${Math.min(Number(options?.index)||0,5)*75}ms"`}>
    <div class="property-photo">
      <a class="property-image-link" href="${href}" data-property="${id}" aria-label="View ${title}"><span class="property-image-fallback"${primary?' hidden':''}>${cardIcon('family')}<span>Image unavailable</span></span>${image}</a>
      <span class="property-category-badge" data-category="${category}">${cardIcon(category)}<span>${e(categoryLabel)}</span></span>
      <button type="button" class="property-save" data-save="${id}" aria-label="Save ${title}" aria-pressed="false">${cardIcon('heart')}</button>
      ${count?`<button type="button" class="property-photo-count" data-property-gallery="${id}" aria-label="Open ${count} ${count===1?'photo':'photos'} of ${title}">${cardIcon('camera')}<span>${count} ${count===1?'Photo':'Photos'}</span></button>`:`<span class="property-photo-count property-photos-unavailable">${cardIcon('camera')}<span>No photos</span></span>`}
    </div>
    <div class="property-copy">
      <div class="property-price-row"><div class="property-price"><p class="property-price-amount">${hasPrice?'<span>PKR</span> ':''}<strong>${e(amount)}</strong>${property.rentalPeriod?` <small>${e(property.rentalPeriod)}</small>`:''}</p>${property.isDemo?'<span class="property-price-note">Illustrative price</span>':''}</div>${status?`<span class="property-status">${e(status)}</span>`:''}</div>
      <h3 class="property-title"><a href="${href}" data-property="${id}">${title}</a></h3>
      <p class="property-address">${cardIcon('pin')}<span>${e(property.location||'Location to confirm')}</span></p>
      <dl class="property-spec-line" aria-label="Property specifications">${[['bedrooms','Bedrooms',numeric(property.bedrooms),'bed'],['bathrooms','Bathrooms',numeric(property.bathrooms),'bath'],['area','Area',area,'area']].map(([key,label,value,image])=>`<div data-spec="${key}"><dt>${label}</dt><dd>${cardIcon(image)}<span${value==='—'?' aria-label="Not provided"':''}>${e(value)}</span></dd></div>`).join('')}</dl>
      <div class="property-actions"><a class="property-view" href="${href}" data-property="${id}" aria-label="View details of ${title}"><span>View Details</span>${cardIcon('right')}</a><a class="property-new-tab" href="${href}" target="_blank" rel="noopener noreferrer" aria-label="Open ${title} in a new tab">${cardIcon('external')}</a></div>
    </div>
  </article>`;
}
