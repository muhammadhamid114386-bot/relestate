import { properties,getProperty,filterProperties,readCriteria,collectionUrl,propertySize,formatPrice,propertyTypes,matchMessage } from './properties.js';
import { imageUrl } from './media.js';
import { propertyCard,propertyGallery,e } from './property-card.js';
import { $,$$,openDialog,notify } from './ui.js';
const storageKey='realnet-saved-properties';
function loadSaved() {
  try {
    let values=JSON.parse(localStorage.getItem(storageKey)||'null');
    if(!Array.isArray(values)) {
      const old=JSON.parse(localStorage.getItem('realnet-saved')||'[]'),legacy={'modern-retreat':'urban-retreat','room-to-grow':'courtyard-residence','quieter-pace':'corner-house'};
      values=Array.isArray(old)?old.map(id=>legacy[id]||id):[];
    }
    return [...new Set(values)].filter(id=>getProperty(id));
  } catch { return []; }
}
export function initProperties({openEnquiry,openViewing,openGallery}) {
  let saved=loadSaved(),selected,detailOrigin,criteria=readCriteria(location.search);
  const listing=$('#collection-results'),form=$('#collection-filters');
  const updateSaved=()=>{
    $$('[data-saved-count]').forEach(node=>{node.textContent=String(saved.length);node.hidden=!saved.length;});
    $$('[data-save]').forEach(button=>{
      const property=getProperty(button.dataset.save);if(!property)return;
      const active=saved.includes(property.id);button.setAttribute('aria-pressed',String(active));button.setAttribute('aria-label',(active?'Unsave ':'Save ')+property.title);
      const label=button.querySelector('span');if(label)label.textContent=active?'Saved to shortlist':'Save to shortlist';
    });
    if(selected){const active=saved.includes(selected.id);$('#detail-save').setAttribute('aria-pressed',String(active));$('#detail-save').setAttribute('aria-label',(active?'Unsave ':'Save ')+selected.title);$('#detail-save span').textContent=active?'Saved to shortlist':'Save property';}
  };
  function syncForm() {
    if(!form)return;
    for(const name of ['location','type','budget','size','bedrooms'])form.elements[name].value=criteria[name]||'';
    $$('input[name=features]').forEach(input=>{input.checked=criteria.features?.includes(input.value)||false;});
    $('#saved-only').checked=Boolean(criteria.saved);$('#collection-sort').value=criteria.sort||'featured';
  }
  function renderCollection(updateAddress=true) {
    if(!listing)return;
    const visible=filterProperties(properties,criteria,saved);
    listing.innerHTML=visible.map((property,index)=>propertyCard(property,{index})).join('');
    listing.hidden=!visible.length;$('#empty-state').hidden=Boolean(visible.length);
    $('#collection-count').textContent=visible.length+' demo '+(visible.length===1?'home':'homes')+(criteria.saved?' in your shortlist':'');
    const chips=[];
    for(const key of ['location','type','budget','size','bedrooms'])if(criteria[key])chips.push([key,(key==='type'?propertyTypes[criteria[key]]:criteria[key])||criteria[key]]);
    if(criteria.features?.length)chips.push(['features',criteria.features.join(', ')]);
    if(criteria.saved)chips.push(['saved','My shortlist']);
    $('#active-filters').innerHTML=chips.map(([key,label])=>`<button data-clear="${key}" aria-label="Remove ${e(label)} filter">${e(label)} ×</button>`).join('');
    if(updateAddress){const url=new URL(collectionUrl(criteria),location.href);history.replaceState(null,'',url.pathname+url.search);}
    updateSaved();
  }
  function toggleSaved(id) {
    if(!getProperty(id))return;
    const active=saved.includes(id);saved=active?saved.filter(item=>item!==id):[...saved,id];
    try{localStorage.setItem(storageKey,JSON.stringify(saved));}catch{}
    updateSaved();if(listing&&criteria.saved){renderCollection();(document.querySelector('[data-save="'+id+'"]')||$('#reset-filters')).focus({preventScroll:true});}
    notify(active?'Removed from your shortlist.':'Saved to your shortlist on this browser.');
  }
  function showProperty(id,trigger=document.activeElement,updateAddress=true) {
    const property=getProperty(id);if(!property)return;
    selected=property;detailOrigin=trigger;
    $('#detail-title').textContent=property.title;$('#detail-location').textContent=property.location;
    $('#detail-description').textContent=property.description;
    $('#detail-image').src=imageUrl(property.imageKey,1400);$('#detail-image').alt=property.alt;
    $('#detail-specs').innerHTML=`<div><dt>Area</dt><dd>${propertySize(property)}</dd></div><div><dt>Bedrooms</dt><dd>${property.bedrooms} beds</dd></div><div><dt>Bathrooms</dt><dd>${property.bathrooms} baths</dd></div>`;
    $('#detail-price').textContent=formatPrice(property.pricePKR);const note=document.createElement('span');note.textContent='Illustrative price';$('#detail-price').append(note);
    $('#detail-features').replaceChildren(...property.features.map(feature=>{const node=document.createElement('li');node.textContent=feature;return node;}));
    openDialog($('#detail-dialog'),trigger);updateSaved();
    if(listing&&updateAddress){const url=new URL(location.href);url.searchParams.set('property',id);history.pushState(null,'',url);}
  }
  document.addEventListener('click',event=>{
    const save=event.target.closest('[data-save]');if(save){event.preventDefault();toggleSaved(save.dataset.save);return;}
    const gallery=event.target.closest('[data-property-gallery]');if(gallery){event.preventDefault();const property=getProperty(gallery.dataset.propertyGallery);if(property){const images=propertyGallery(property);if(images.length)openGallery(images[0],images);}return;}
    const property=event.target.closest('[data-property]');if(property&&!event.metaKey&&!event.ctrlKey&&!event.shiftKey&&!event.altKey){event.preventDefault();showProperty(property.dataset.property,property);}
    const clear=event.target.closest('[data-clear]');if(clear){criteria[clear.dataset.clear]=clear.dataset.clear==='features'?[]:clear.dataset.clear==='saved'?false:'';syncForm();renderCollection();$('#reset-filters').focus({preventScroll:true});}
  });
  $('#detail-save').addEventListener('click',()=>{if(selected)toggleSaved(selected.id);});
  $('#detail-viewing').addEventListener('click',()=>{$('#detail-dialog').close();openViewing(detailOrigin,{property:selected.id});});
  $('#detail-enquire').addEventListener('click',()=>{
    $('#detail-dialog').close();openEnquiry('buy','I am interested in the '+selected.title+' demonstration concept. Please share current homes with a similar character and confirm actual details.',{area:selected.location,size:propertySize(selected),bedrooms:selected.bedrooms+'+',returnFocus:detailOrigin});
  });
  $('#detail-gallery').addEventListener('click',()=>{if(selected){const images=propertyGallery(selected);if(images.length)openGallery(images[0],images);}});
  $('#detail-dialog').addEventListener('close',()=>{if(listing&&new URL(location.href).searchParams.has('property')){const url=new URL(location.href);url.searchParams.delete('property');history.replaceState(null,'',url);}});
  if(form) {
    syncForm();renderCollection(false);
    form.addEventListener('submit',event=>{event.preventDefault();const data=new FormData(form);criteria={...criteria,...Object.fromEntries(data),features:data.getAll('features')};renderCollection();form.querySelector('details').open=false;});
    $('#collection-sort').addEventListener('change',event=>{criteria.sort=event.target.value;renderCollection();});
    $('#saved-only').addEventListener('change',event=>{criteria.saved=event.target.checked;renderCollection();});
    $('#reset-filters').addEventListener('click',()=>{criteria=readCriteria('');syncForm();renderCollection();});
    $('#empty-enquiry').addEventListener('click',()=>openEnquiry('buy',matchMessage(criteria),{area:criteria.location,size:criteria.size}));
    $('#collection-saved').addEventListener('click',()=>{criteria.saved=true;syncForm();renderCollection();$('#collection').scrollIntoView({behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'});});
    addEventListener('popstate',()=>{criteria=readCriteria(location.search);syncForm();renderCollection(false);const id=new URL(location.href).searchParams.get('property');if(id)showProperty(id,$('#collection-saved'),false);else $('#detail-dialog').close();});
    const initial=new URL(location.href).searchParams.get('property');if(initial)showProperty(initial,$('#collection-saved'),false);
  }
  addEventListener('storage',event=>{if(event.key===storageKey||event.key===null){saved=loadSaved();updateSaved();if(listing&&criteria.saved)renderCollection(false);}});
  updateSaved();
  return {showProperty,refreshSaved:updateSaved,openSaved(){location.href=collectionUrl({saved:true});},discover(criteria){const normalized={...criteria,location:criteria.area||criteria.location};return {matches:filterProperties(properties,normalized,saved),url:collectionUrl(normalized)};},browse(type){location.href=collectionUrl({type:type==='all'?'':type});}};
}
