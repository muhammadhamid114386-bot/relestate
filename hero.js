import { OpticalGlass } from './optical-glass.js';

export function initHero({ openDialog, openEnquiry, closeMenu, notify, openSaved, showFeatured }) {
  const hero = document.querySelector('.hero-signature');
  if (!hero) return;
  const $ = selector => document.querySelector(selector);
  const $$ = selector => [...document.querySelectorAll(selector)];
  const reduced = matchMedia('(prefers-reduced-motion:reduce)');
  const lens = new OpticalGlass($('#featured-residence'), hero, $('#hero-image'));
  window.addEventListener('pagehide', () => lens.destroy(), { once: true });
  const header = $('.signature-navbar');
  let scrollFrame;
  const updateHeader = () => {
    scrollFrame = 0;
    header.classList.toggle('is-scrolled', hero.getBoundingClientRect().bottom < 100);
  };
  addEventListener('scroll', () => { if (!scrollFrame) scrollFrame = requestAnimationFrame(updateHeader); }, { passive: true });
  updateHeader();

  const dropdowns = $$('.nav-dropdown');
  const closeDropdowns = () => dropdowns.forEach(item => { item.open = false; });
  dropdowns.forEach(item => {
    item.addEventListener('toggle', () => {
      item.querySelector('summary').setAttribute('aria-expanded', String(item.open));
      if (item.open) dropdowns.forEach(other => { if (other !== item) other.open = false; });
    });
    item.addEventListener('keydown', event => {
      if (event.key === 'Escape') { item.open = false; item.querySelector('summary').focus(); }
    });
  });
  document.addEventListener('click', event => {
    if (!event.composedPath().includes(header)) closeDropdowns();
  });
  $$('[data-collection-filter]').forEach(button => button.addEventListener('click', () => {
    closeDropdowns();
    $('.filter[data-filter="' + button.dataset.collectionFilter + '"]').click();
    $('#collection').scrollIntoView({ behavior: reduced.matches ? 'auto' : 'smooth' });
  }));
  $$('[data-hero-area]').forEach(button => button.addEventListener('click', () => {
    $('#hero-location').value = button.dataset.heroArea;
    closeDropdowns();
    $('#hero-location').focus();
    notify(button.dataset.heroArea + ' selected for your property brief.');
  }));
  $('#hero-saved').addEventListener('click', () => { closeMenu(); closeDropdowns(); openSaved(); });

  document.addEventListener('keydown', event => {
    if (event.key !== 'Tab' || $('#menu-toggle').getAttribute('aria-expanded') !== 'true') return;
    const targets = [$('#menu-toggle'), ...$$('#mobile-nav a, #mobile-nav button')];
    const first = targets[0], last = targets.at(-1);
    if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
    else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
  });

  let searchPreferences, searchTrigger;
  $('#property-search').addEventListener('submit', event => {
    event.preventDefault();
    const values = Object.fromEntries(new FormData(event.currentTarget));
    searchPreferences = { area: values.location, size: values.size, budget: values.budget };
    searchTrigger = $('#search-properties');
    const summary = $('#search-summary');
    summary.replaceChildren();
    [['Location', values.location], ['Property size', values.size === 'Flexible' ? 'Any size' : values.size], ['Budget', values.budget === "Let's discuss" ? 'Any budget' : values.budget]].forEach(([label,value]) => {
      const row = document.createElement('div'), term = document.createElement('dt'), detail = document.createElement('dd');
      term.textContent = label; detail.textContent = value; row.append(term, detail); summary.append(row);
    });
    openDialog($('#search-dialog'));
  });
  $('#search-enquire').addEventListener('click', () => {
    $('#search-dialog').close();
    openEnquiry('buy', 'Please share current homes that match these preferences.', { ...searchPreferences, returnFocus: searchTrigger });
  });
  $('#hero-property-details').addEventListener('click', showFeatured);

  let viewingTrigger, viewingDetails, viewingMessage = '';
  $$('[data-viewing]').forEach(button => button.addEventListener('click', () => {
    const fromMenu = Boolean(button.closest('#mobile-nav'));
    viewingTrigger = fromMenu ? $('#menu-toggle') : button;
    closeMenu(); closeDropdowns();
    $('#viewing-form').reset();
    $('#viewing-form select[name=location]').value = $('#hero-location').value;
    $('#viewing-form').hidden = false;
    $('#viewing-preview').hidden = true;
    openDialog($('#viewing-dialog'));
  }));
  $('#viewing-dialog').addEventListener('close', () => {
    if (!document.querySelector('dialog[open]')) viewingTrigger?.focus({ preventScroll: true });
  });
  const now = new Date();
  $('#viewing-date').min = now.getFullYear() + '-' + String(now.getMonth() + 1).padStart(2, '0') + '-' + String(now.getDate()).padStart(2, '0');
  $('#viewing-form').addEventListener('submit', event => {
    event.preventDefault();
    if (!event.currentTarget.reportValidity()) return;
    viewingDetails = Object.fromEntries(new FormData(event.currentTarget));
    viewingMessage = [
      'I would like to request a property viewing.',
      'Preferred area: ' + viewingDetails.location,
      'Viewing type: ' + viewingDetails.mode,
      'Preferred date: ' + (viewingDetails.date || 'Flexible'),
      'Preferred time: ' + viewingDetails.time,
      viewingDetails.message.trim() ? 'Additional details: ' + viewingDetails.message.trim() : '',
      '',
      'Please confirm current availability and suitable arrangements.'
    ].filter((line,index,all) => line || all[index - 1]).join('\n');
    $('#viewing-message').textContent = viewingMessage;
    $('#viewing-form').hidden = true;
    $('#viewing-preview').hidden = false;
    $('#viewing-enquire').focus();
  });
  $('#viewing-edit').addEventListener('click', () => {
    $('#viewing-preview').hidden = true; $('#viewing-form').hidden = false;
    $('#viewing-form select').focus();
  });
  $('#viewing-enquire').addEventListener('click', () => {
    $('#viewing-dialog').close();
    openEnquiry('buy', viewingMessage, { area: viewingDetails.location, returnFocus: viewingTrigger });
  });

  const intro = $('#brand-intro');
  let played = false, introTimer;
  try { played = sessionStorage.getItem('realnet-signature-intro') === 'played'; } catch { played = true; }
  const dismissIntro = () => {
    clearTimeout(introTimer);
    intro.hidden = true;
    hero.style.setProperty('--hero-delay', '100ms');
  };
  $('#skip-intro').addEventListener('click', dismissIntro);
  if (!reduced.matches) {
    hero.classList.add('hero-has-motion');
    if (!played) {
      try { sessionStorage.setItem('realnet-signature-intro', 'played'); } catch {}
      hero.style.setProperty('--hero-delay', '600ms');
      intro.hidden = false;
      introTimer = setTimeout(dismissIntro, 1400);
    }
  }
  reduced.addEventListener('change', event => { if (event.matches) { dismissIntro(); hero.classList.remove('hero-has-motion'); } });
}

