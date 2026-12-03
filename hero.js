import { OpticalGlass } from './optical-glass.js';

export function initHero({ openDialog, openEnquiry, closeMenu, notify, openSaved, showFeatured }) {
  const hero = document.querySelector('.hero-signature');
  if (!hero) return;
  const $ = selector => document.querySelector(selector);
  const $$ = selector => [...document.querySelectorAll(selector)];
  const reduced = matchMedia('(prefers-reduced-motion:reduce)');
  const compactScene = matchMedia('(max-width:640px)');
  const lens = new OpticalGlass($('#featured-residence'), hero, $('#hero-image'));
  const header = $('.signature-navbar');
  let scrollFrame = 0, currentDepth = 0, lastFrame = 0;
  const updateScroll = now => {
    scrollFrame = 0;
    if (document.hidden) return;
    const box = hero.getBoundingClientRect();
    header.classList.toggle('is-scrolled', scrollY > 72);
    header.classList.toggle('is-over-content', box.bottom < 100);
    if (box.bottom <= 0 || box.top >= innerHeight) { lastFrame = 0; return; }
    const target = reduced.matches ? 0 : Math.min(1, Math.max(0, -box.top / Math.min(box.height, innerHeight)));
    const elapsed = lastFrame ? Math.min(now - lastFrame, 64) : 16.7;
    lastFrame = now;
    currentDepth += (target - currentDepth) * (1 - Math.exp(-elapsed / 75));
    if (reduced.matches || Math.abs(target - currentDepth) < .0005) currentDepth = target;
    const travel = compactScene.matches ? 26 : 52;
    hero.style.setProperty('--hero-parallax', (currentDepth * travel).toFixed(3) + 'px');
    hero.style.setProperty('--hero-depth', (1 + currentDepth * .018).toFixed(5));
    // Read the transformed image only after its position is updated, keeping the lens attached.
    if (lens.surface.getBoundingClientRect().bottom > 0) lens.update();
    if (currentDepth !== target) scrollFrame = requestAnimationFrame(updateScroll);
    else lastFrame = 0;
  };
  const queueScroll = () => { if (!scrollFrame) scrollFrame = requestAnimationFrame(updateScroll); };
  addEventListener('scroll', queueScroll, { passive: true });
  addEventListener('resize', queueScroll, { passive: true });
  addEventListener('pageshow', queueScroll);
  document.addEventListener('visibilitychange', queueScroll);
  reduced.addEventListener('change', queueScroll);
  queueScroll();

  const dropdowns = $$('.nav-dropdown');
  const hoverPointer = matchMedia('(hover:hover) and (pointer:fine)');
  const hoverTimers = new Map();
  const cancelClose = item => { clearTimeout(hoverTimers.get(item)); hoverTimers.delete(item); };
  const closeDropdowns = () => dropdowns.forEach(item => { cancelClose(item); item.open = false; });
  dropdowns.forEach(item => {
    const summary = item.querySelector('summary');
    summary.setAttribute('aria-expanded', 'false');
    item.addEventListener('pointerenter', event => {
      if (!hoverPointer.matches || event.pointerType === 'touch') return;
      cancelClose(item);
      dropdowns.forEach(other => { if (other !== item) { cancelClose(other); other.open = false; } });
      item.open = true;
    });
    item.addEventListener('pointerleave', event => {
      if (!hoverPointer.matches || event.pointerType === 'touch') return;
      cancelClose(item);
      hoverTimers.set(item, setTimeout(() => {
        hoverTimers.delete(item);
        if (!item.contains(document.activeElement)) item.open = false;
      }, 180));
    });
    item.addEventListener('focusin', () => cancelClose(item));
    item.addEventListener('focusout', event => {
      if (!item.contains(event.relatedTarget) && !item.matches(':hover')) item.open = false;
    });
    item.addEventListener('toggle', () => {
      summary.setAttribute('aria-expanded', String(item.open));
      if (item.open) dropdowns.forEach(other => { if (other !== item) other.open = false; });
    });
    item.addEventListener('keydown', event => {
      if (event.key === 'Escape') { cancelClose(item); item.open = false; summary.focus(); }
    });
  });
  document.addEventListener('click', event => {
    if (!event.composedPath().includes(header)) closeDropdowns();
  });
  hoverPointer.addEventListener('change', () => { if (!hoverPointer.matches) closeDropdowns(); });
  window.addEventListener('pagehide', event => {
    cancelAnimationFrame(scrollFrame); scrollFrame = 0; lastFrame = 0;
    hoverTimers.forEach(clearTimeout); hoverTimers.clear();
    if (!event.persisted) lens.destroy();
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

