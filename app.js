import { initHero } from './hero.js';
import { homes, plans, filterHomes, createEnquiryMessage, createWhatsAppUrl } from './data.js';

const $ = selector => document.querySelector(selector);
const $$ = selector => [...document.querySelectorAll(selector)];
const icon = name => {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.classList.add('icon');
  svg.setAttribute('aria-hidden', 'true');
  const use = document.createElementNS('http://www.w3.org/2000/svg', 'use');
  use.setAttribute('href', '#i-' + name);
  svg.append(use);
  return svg;
};

let detailContext = null;
let activeFilter = 'all';
let activeHomeId = homes[0].id;
let activePlan = 'buy';
let toastTimer;
let lastDialogTrigger = null;

function readSaved() {
  try {
    const value = JSON.parse(localStorage.getItem('realnet-saved') || '[]');
    return Array.isArray(value) ? [...new Set(value)].filter(id => homes.some(home => home.id === id)) : [];
  } catch {
    return [];
  }
}
let saved = readSaved();
function persistSaved() {
  try { localStorage.setItem('realnet-saved', JSON.stringify(saved)); } catch { /* Favourites still work for this visit if storage is unavailable. */ }
}
function notify(message) {
  $('#toast').textContent = message;
  $('#toast').classList.add('visible');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => $('#toast').classList.remove('visible'), 2600);
}
function visibleHomes() { return filterHomes(homes, activeFilter, saved); }
function currentHome() { return homes.find(home => home.id === activeHomeId) || homes[0]; }

function renderCollection() {
  const visible = visibleHomes();
  $('#saved-count').textContent = String(saved.length);
  $$('[data-saved-count]').forEach(node => { node.textContent = String(saved.length); node.hidden = saved.length === 0; });
  $('#collection-display').hidden = visible.length === 0;
  $('#empty-state').hidden = visible.length > 0;
  $$('.filter').forEach(button => {
    const selected = button.dataset.filter === activeFilter;
    button.classList.toggle('active', selected);
    button.setAttribute('aria-pressed', String(selected));
  });
  if (!visible.length) {
    $('#collection-count').textContent = 'NO SAVED INSPIRATION YET';
    return;
  }
  if (!visible.some(home => home.id === activeHomeId)) activeHomeId = visible[0].id;
  const home = currentHome();
  const index = visible.findIndex(item => item.id === home.id);
  $('#featured-image').src = home.image;
  $('#featured-image').alt = home.alt;
  $('#featured-title').textContent = home.title;
  $('#featured-description').textContent = home.summary;
  $('#featured-tag').textContent = home.tag;
  $('#collection-count').textContent = String(index + 1).padStart(2, '0') + ' — ' + String(visible.length).padStart(2, '0');
  const isSaved = saved.includes(home.id);
  $('#save-home').setAttribute('aria-pressed', String(isSaved));
  $('#save-home').setAttribute('aria-label', (isSaved ? 'Unsave ' : 'Save ') + home.title.replace(/\.$/, ''));
  $('#previous-home').disabled = visible.length < 2;
  $('#next-home').disabled = visible.length < 2;
  const thumbnails = $('#collection-thumbnails');
  thumbnails.replaceChildren();
  thumbnails.style.gridTemplateColumns = 'repeat(' + visible.length + ', minmax(0, 1fr))';
  visible.forEach((item, itemIndex) => {
    const button = document.createElement('button');
    button.className = 'thumbnail' + (item.id === home.id ? ' active' : '');
    button.setAttribute('aria-label', 'Show ' + item.title.replace(/\.$/, ''));
    button.setAttribute('aria-pressed', String(item.id === home.id));
    const image = document.createElement('img');
    image.src = item.thumbnail;
    image.alt = '';
    image.width = 190;
    image.height = 130;
    image.loading = 'lazy';
    const copy = document.createElement('span');
    copy.className = 'thumbnail-copy';
    const number = document.createElement('span');
    number.className = 'thumbnail-index';
    number.textContent = '0' + (itemIndex + 1);
    const title = document.createElement('span');
    title.className = 'thumbnail-title';
    title.textContent = item.title;
    const tag = document.createElement('span');
    tag.className = 'thumbnail-tag';
    tag.textContent = item.category === 'family' ? 'Family spaces' : 'Modern retreats';
    copy.append(number, title, tag);
    button.append(image, copy);
    button.addEventListener('click', () => { activeHomeId = item.id; renderCollection(); });
    thumbnails.append(button);
  });
}

$$('.filter').forEach(button => button.addEventListener('click', () => {
  activeFilter = button.dataset.filter;
  renderCollection();
}));
$('#reset-filters').addEventListener('click', () => { activeFilter = 'all'; renderCollection(); });
$('#save-home').addEventListener('click', () => {
  const home = currentHome();
  const isSaved = saved.includes(home.id);
  saved = isSaved ? saved.filter(id => id !== home.id) : [...saved, home.id];
  persistSaved();
  renderCollection();
  notify(isSaved ? 'Removed from your favourites.' : 'Saved for a second look.');
  if (activeFilter === 'saved' && !visibleHomes().length) $('#reset-filters').focus();
});
function moveCollection(direction) {
  const visible = visibleHomes();
  if (visible.length < 2) return;
  const index = visible.findIndex(home => home.id === activeHomeId);
  activeHomeId = visible[(index + direction + visible.length) % visible.length].id;
  renderCollection();
}
$('#previous-home').addEventListener('click', () => moveCollection(-1));
$('#next-home').addEventListener('click', () => moveCollection(1));

const menuToggle = $('#menu-toggle');
function closeMenu() {
  menuToggle.setAttribute('aria-expanded', 'false');
  menuToggle.setAttribute('aria-label', 'Open navigation');
  menuToggle.replaceChildren(icon('menu'));
  $('#mobile-nav').hidden = true;
  document.body.classList.remove('mobile-menu-open');
}
menuToggle.addEventListener('click', () => {
  const open = menuToggle.getAttribute('aria-expanded') !== 'true';
  menuToggle.setAttribute('aria-expanded', String(open));
  menuToggle.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
  menuToggle.replaceChildren(icon(open ? 'close' : 'menu'));
  $('#mobile-nav').hidden = !open;
  document.body.classList.toggle('mobile-menu-open', open);
  if (open) queueMicrotask(() => $('#mobile-nav a').focus());
});
$$('#mobile-nav a').forEach(anchor => anchor.addEventListener('click', closeMenu));
document.addEventListener('click', event => {
  if (!event.composedPath().includes($('.header'))) closeMenu();
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && menuToggle.getAttribute('aria-expanded') === 'true') {
    closeMenu();
    menuToggle.focus();
  }
});
const desktopMedia = matchMedia('(min-width:1101px)');
desktopMedia.addEventListener('change', event => { if (event.matches) closeMenu(); });

function openDialog(dialog) {
  lastDialogTrigger = document.activeElement;
  dialog.showModal();
}
$$('[data-close-dialog]').forEach(button => button.addEventListener('click', () => button.closest('dialog').close()));
$$('dialog').forEach(dialog => {
  dialog.addEventListener('click', event => {
    if (event.target !== dialog) return;
    const box = dialog.getBoundingClientRect();
    if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) dialog.close();
  });
  dialog.addEventListener('close', () => {
    if (!document.querySelector('dialog[open]') && lastDialogTrigger?.isConnected) lastDialogTrigger.focus({ preventScroll: true });
  });
});

function openEnquiry(nextIntent = 'buy', notes = '', prefill = {}) {
  const trigger = document.activeElement;
  const openedFromMenu = Boolean(trigger?.closest('#mobile-nav'));
  closeMenu();
  $('#enquiry-intent').value = ['buy', 'sell', 'explore', 'overseas'].includes(nextIntent) ? nextIntent : 'buy';
  $('#enquiry-notes').value = notes;
  for (const name of ['area','size','budget']) {
    if (!prefill[name]) continue;
    const select = $('#enquiry-form select[name=' + name + ']');
    if (![...select.options].some(option => option.value === prefill[name])) select.add(new Option(prefill[name], prefill[name]));
    select.value = prefill[name];
  }
  $('#enquiry-result').hidden = true;
  $('#enquiry-form').hidden = false;
  $('#enquiry-title').innerHTML = nextIntent === 'sell' ? 'Your next chapter<br>starts <em>here.</em>' : 'A home starts<br>with <em>you.</em>';
  openDialog($('#enquiry-dialog'));
  lastDialogTrigger = prefill.returnFocus || (openedFromMenu ? menuToggle : trigger);
}
$$('[data-enquire]').forEach(button => button.addEventListener('click', () => openEnquiry(button.dataset.enquire)));
$('#similar-enquiry').addEventListener('click', () => openEnquiry('buy', 'I like the architectural style of "' + currentHome().title + '" Please share current homes with a similar feel.'));

$('#view-details').addEventListener('click', () => {
  detailContext = null;
  const home = currentHome();
  $('#detail-title').textContent = home.title;
  $('#detail-description').textContent = home.description;
  $('#detail-image').src = home.image;
  $('#detail-image').alt = home.alt;
  openDialog($('#detail-dialog'));
});
$('#detail-enquire').addEventListener('click', () => {
  const detailTrigger = lastDialogTrigger;
  $('#detail-dialog').close();
  openEnquiry('buy', detailContext || 'I like the architectural style of "' + currentHome().title + '" Please share current homes with a similar feel.');
  lastDialogTrigger = detailTrigger;
});

function selectPlan(key, moveFocus = false) {
  activePlan = key;
  const plan = plans[key];
  const buttons = $$('[data-plan]');
  buttons.forEach(button => {
    const active = button.dataset.plan === key;
    button.classList.toggle('active', active);
    button.setAttribute('aria-selected', String(active));
    button.tabIndex = active ? 0 : -1;
    if (active && moveFocus) button.focus();
  });
  $('#plan-panel').setAttribute('aria-labelledby', 'tab-' + key);
  $('#plan-label').textContent = plan.label;
  $('#plan-title').textContent = plan.title;
  $('#plan-description').textContent = plan.description;
  $('#plan-index').textContent = '0' + (Object.keys(plans).indexOf(key) + 1) + ' / 03';
  $('#plan-checklist').replaceChildren(...plan.steps.map((step, index) => {
    const item = document.createElement('li');
    const number = document.createElement('span');
    number.textContent = '0' + (index + 1);
    item.append(number, document.createTextNode(step));
    return item;
  }));
}
$$('[data-plan]').forEach(button => {
  button.addEventListener('click', () => selectPlan(button.dataset.plan));
  button.addEventListener('keydown', event => {
    const keys = Object.keys(plans);
    const index = keys.indexOf(button.dataset.plan);
    let next;
    if (event.key === 'ArrowRight') next = (index + 1) % keys.length;
    if (event.key === 'ArrowLeft') next = (index - 1 + keys.length) % keys.length;
    if (event.key === 'Home') next = 0;
    if (event.key === 'End') next = keys.length - 1;
    if (next !== undefined) {
      event.preventDefault();
      selectPlan(keys[next], true);
    }
  });
});
$('#plan-enquire').addEventListener('click', () => openEnquiry(activePlan));
$$('.faq-list details').forEach(item => item.addEventListener('toggle', () => {
  if (item.open) $$('.faq-list details').forEach(other => { if (other !== item) other.open = false; });
}));

$('#enquiry-form').addEventListener('submit', event => {
  event.preventDefault();
  const form = event.currentTarget;
  if (!form.reportValidity()) return;
  const details = Object.fromEntries(new FormData(form).entries());
  const message = createEnquiryMessage(details);
  $('#enquiry-preview').textContent = message;
  $('#whatsapp-send').href = createWhatsAppUrl(message);
  form.hidden = true;
  $('#enquiry-result').hidden = false;
  $('#enquiry-dialog').scrollTop = 0;
  $('#whatsapp-send').focus();
});
$('#edit-enquiry').addEventListener('click', () => {
  $('#enquiry-result').hidden = true;
  $('#enquiry-form').hidden = false;
  $('#enquiry-form input[name=name]').focus();
});

const infoContent = {
  privacy: {
    title: 'Your details, in your hands.',
    paragraphs: [
      'This website concept does not send enquiry forms to a server or store your personal enquiry details. Your message is prepared in your browser. It is shared with Real Net only when you choose to continue in WhatsApp and send it.',
      'Saved inspiration stores only the selected inspiration IDs on this browser. It does not contain your name, phone number, or enquiry details. You can remove favourites using the save button, or clear this site’s browser storage.',
      'Photographs and fonts load from Pexels, Unsplash, and Google Fonts. Those services receive standard browser requests, including your IP address, and have their own privacy policies. WhatsApp has its own privacy terms once you continue there.',
      'For questions about information you choose to share with the business, contact Real Net Properties & Builders at +92 331 4115172.'
    ]
  },
  credits: {
    title: 'Spaces that inspired us.',
    paragraphs: [
      'The hero uses supplied architectural illustrations; other photographs are stock imagery used for visual inspiration. They do not represent current Real Net listings, and no property specifications, prices, or availability are implied.',
      'The hero and featured residence use architectural illustrations supplied for this concept. Other architecture and interior photographs are from Unsplash. These are visual references, not active listings.',
      'Photographs are used under the respective Pexels and Unsplash free stock licences.'
    ]
  }
};
function openInfo(key) {
  const content = infoContent[key];
  $('#info-title').textContent = content.title;
  $('#info-content').replaceChildren(...content.paragraphs.map(text => {
    const paragraph = document.createElement('p');
    paragraph.textContent = text;
    return paragraph;
  }));
  const paragraph = document.createElement('p');
  const link = document.createElement('a');
  link.href = key === 'credits' ? 'https://www.pexels.com/photo/modern-luxury-villa-with-pool-exterior-at-twilight-30781823/' : 'https://wa.me/923314115172';
  link.target = '_blank';
  link.rel = 'noopener noreferrer';
  link.textContent = key === 'credits' ? 'View the hero photograph on Pexels ↗' : 'Contact Real Net on WhatsApp ↗';
  paragraph.append(link);
  $('#info-content').append(paragraph);
  openDialog($('#info-dialog'));
}
$('#privacy-open').addEventListener('click', () => openInfo('privacy'));
$('#credits-open').addEventListener('click', () => openInfo('credits'));
$('#year').textContent = String(new Date().getFullYear());

if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion:reduce)').matches) {
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('in-view');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.08 });
  $$('.reveal').forEach(element => { element.classList.add('will-reveal'); observer.observe(element); });
}

// If a stock provider is unavailable, keep a stable image box and explain it.
$$('img').forEach(image => image.addEventListener('error', () => {
  image.classList.add('image-unavailable');
  image.alt = image.alt || 'Architectural stock photography is temporarily unavailable.';
}));
renderCollection();


initHero({ openDialog, openEnquiry, closeMenu, notify, openSaved() { activeFilter = "saved"; renderCollection(); $("#collection").scrollIntoView({behavior:matchMedia("(prefers-reduced-motion:reduce)").matches ? "auto" : "smooth"}); }, showFeatured() { detailContext = "I like the Amber House architectural concept. Please share current homes with a similar style, and confirm actual details and availability."; $("#detail-title").textContent = "The Amber House"; $("#detail-image").src = "./assets/images/featured-amber-house.jpg"; $("#detail-image").alt = "Illustrative Amber House architectural concept."; $("#detail-description").textContent = "A designer residence imagined around warm timber, natural stone and a connection to the garden. Overseas Block, 10 Marla, 5 beds and 6 baths are fictional demonstration details, not verified property specifications."; openDialog($("#detail-dialog")); } });
