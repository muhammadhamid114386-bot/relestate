import { initHero } from './hero.js';
import { createEnquiryMessage } from './data.js';
import { media,imageUrl } from './media.js';
import { icon } from './property-card.js';
import { $,$$,openDialog,notify,initDialogs,initMotion,copyText } from './ui.js';
import { initProperties } from './property-ui.js';
import { initConcierge } from './concierge.js';
import { initGallery } from './gallery.js';
import { initViewing } from './viewing.js';
import { initSeller } from './seller.js';

initDialogs();
const menuToggle=$('#menu-toggle');
function closeMenu() {
  if(!menuToggle)return;
  menuToggle.setAttribute('aria-expanded','false');menuToggle.setAttribute('aria-label','Open navigation');
  menuToggle.innerHTML=icon('menu');$('#mobile-nav').hidden=true;document.body.classList.remove('mobile-menu-open');
}
if(menuToggle) {
  menuToggle.addEventListener('click',()=>{
    const open=menuToggle.getAttribute('aria-expanded')!=='true';
    menuToggle.setAttribute('aria-expanded',String(open));menuToggle.setAttribute('aria-label',open?'Close navigation':'Open navigation');
    menuToggle.innerHTML=icon(open?'close':'menu');$('#mobile-nav').hidden=!open;document.body.classList.toggle('mobile-menu-open',open);
    if(open)queueMicrotask(()=>$('#mobile-nav a').focus());
  });
  $$('#mobile-nav a').forEach(anchor=>anchor.addEventListener('click',closeMenu));
  document.addEventListener('click',event=>{if(!event.composedPath().includes($('.signature-navbar')))closeMenu();});
  document.addEventListener('keydown',event=>{if(event.key==='Escape'&&menuToggle.getAttribute('aria-expanded')==='true'){closeMenu();menuToggle.focus();}});
  matchMedia('(min-width:1101px)').addEventListener('change',event=>{if(event.matches)closeMenu();});
}
function openEnquiry(intent='buy',notes='',prefill={}) {
  const origin=prefill.returnFocus||(document.activeElement?.closest('#mobile-nav')?menuToggle:document.activeElement);
  closeMenu();$('#enquiry-intent').value=['buy','sell','explore','overseas'].includes(intent)?intent:'buy';
  $('#enquiry-notes').value=notes;
  for(const name of ['area','size','budget','bedrooms']) {
    const select=$('#enquiry-form select[name='+name+']'),value=prefill[name]||select.options[0].value;
    if(![...select.options].some(option=>option.value===value))select.add(new Option(value,value));
    select.value=value;
  }
  $('#enquiry-form').hidden=false;$('#enquiry-result').hidden=true;
  $('#enquiry-title').textContent=intent==='sell'?"Your property's next chapter.":'A home starts with you.';
  openDialog($('#enquiry-dialog'),origin);
}
$$('[data-enquire]').forEach(button=>button.addEventListener('click',()=>openEnquiry(button.dataset.enquire)));
$('#enquiry-form').addEventListener('submit',event=>{
  event.preventDefault();if(!event.currentTarget.reportValidity())return;
  const values=Object.fromEntries(new FormData(event.currentTarget)),message=createEnquiryMessage(values);
  $('#enquiry-preview').textContent=message;
  event.currentTarget.hidden=true;$('#enquiry-result').hidden=false;$('#enquiry-dialog').scrollTop=0;$('#copy-enquiry').focus();
});
$('#copy-enquiry').addEventListener('click',()=>copyText($('#enquiry-preview').textContent));
$('#edit-enquiry').addEventListener('click',()=>{$('#enquiry-result').hidden=true;$('#enquiry-form').hidden=false;$('#enquiry-form input[name=name]').focus();});
const openGallery=initGallery();
const openViewing=initViewing({openEnquiry,closeMenu});
const propertyUI=initProperties({openEnquiry,openViewing,openGallery});
initConcierge({openEnquiry,refreshSaved:propertyUI.refreshSaved});initSeller();
initHero({openDialog,openEnquiry,closeMenu,notify,openSaved:propertyUI.openSaved,showFeatured(){propertyUI.showProperty('amber-house');},discoverProperties:propertyUI.discover,browseProperties:propertyUI.browse});

const faqAnimations=new WeakMap();
function toggleFAQ(item,opening) {
  const content=item.querySelector('.faq-answer'),summary=item.querySelector('summary');
  faqAnimations.get(item)?.cancel();summary.setAttribute('aria-expanded',String(opening));item.querySelector('.faq-toggle').textContent=opening?'−':'+';
  if(matchMedia('(prefers-reduced-motion:reduce)').matches){item.open=opening;return;}
  const from=opening?0:content.getBoundingClientRect().height;
  if(opening)item.open=true;
  const to=opening?content.scrollHeight:0;
  const animation=content.animate([{height:from+'px',opacity:opening?.5:1},{height:to+'px',opacity:opening?1:0}],{duration:260,easing:'cubic-bezier(.22,1,.36,1)'});
  faqAnimations.set(item,animation);animation.onfinish=()=>{item.open=opening;faqAnimations.delete(item);};
}
$$('.phase-faq details').forEach(item=>{
  const summary=item.querySelector('summary');summary.setAttribute('aria-expanded',String(item.open));
  summary.addEventListener('click',event=>{
    event.preventDefault();const opening=!item.open;
    if(opening)$$('.phase-faq details[open]').forEach(other=>{if(other!==item)toggleFAQ(other,false);});
    toggleFAQ(item,opening);
  });
});
function openInformation(key) {
  const container=$('#info-content');container.replaceChildren();
  $('#info-title').textContent=key==='privacy'?'Your details, in your hands.':'Architecture, with context.';
  const paragraphs=key==='privacy'?[
    'This website concept does not send enquiry forms to a server or store your personal enquiry details. Enquiries are local demo previews. Contact, social and directions links are disabled, and no messages are sent.',
    'Your shortlist stores property IDs on this browser. There is no account, cross-device sync or personal-data storage. Remove saved properties or clear browser storage to reset it.',
    'The brand, specialist, telephone, email and office address are fictional placeholders. Stock photographs load from Unsplash; that service receives standard browser image requests. Fonts and supplied illustrations are hosted with this website.',
    'The site is an independent design concept. All six property records, locations assigned to them, specifications and prices are illustrative, not confirmed inventory.'
  ]:[
    'The hero and Amber House use architectural illustrations supplied for this design concept. The remaining residential and interior photographs are free Unsplash stock references. No image represents a confirmed Demo Net listing or an authenticated photograph of a named neighbourhood.',
    'The specialist is a fictional demo character. The profile uses an architectural reference, and Step inside opens a stock image gallery. Social profile labels are inactive placeholders.',
    'Stock images are used under the Unsplash free licence. Natural image colours are retained.'
  ];
  for(const text of paragraphs){const p=document.createElement('p');p.textContent=text;container.append(p);}
  if(key==='credits'){
    const list=document.createElement('ul');
    for(const [name,asset] of Object.entries(media))if(asset.id){const li=document.createElement('li');li.textContent=name+' / Unsplash / '+asset.id;list.append(li);}container.append(list);
    const p=document.createElement('p');p.textContent='Unsplash free stock licence. Image credits are informational in this demo.';container.append(p);
  }
  openDialog($('#info-dialog'));
}
$('#privacy-open').addEventListener('click',()=>openInformation('privacy'));$('#credits-open').addEventListener('click',()=>openInformation('credits'));
$('#year').textContent=String(new Date().getFullYear());
document.addEventListener('error',event=>{if(event.target instanceof HTMLImageElement){event.target.classList.add('image-unavailable');if(!event.target.alt)event.target.alt='Architectural reference image unavailable.';}},true);
initMotion();
