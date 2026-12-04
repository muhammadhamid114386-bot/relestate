import { OpticalGlass } from './optical-glass.js';

export function initHero({ openDialog, openEnquiry, closeMenu, notify, openSaved, showFeatured, discoverProperties, browseProperties }) {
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
    browseProperties(button.dataset.collectionFilter);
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
    const discovery = discoverProperties({ location: values.location, size: values.size, budget: values.budget });
    $('#search-match-count').textContent = discovery.matches.length + ' illustrative homes match your preferences. Current availability requires confirmation.';
    $('#search-browse').href = discovery.url;
    openDialog($('#search-dialog'));
  });
  $('#search-enquire').addEventListener('click', () => {
    $('#search-dialog').close();
    openEnquiry('buy', 'Please share current homes that match these preferences.', { ...searchPreferences, returnFocus: searchTrigger });
  });
  $('#hero-property-details').addEventListener('click', showFeatured);

  const intro = $('#brand-intro');
  const introStorageKey = 'realnet-door-intro-v2';
  let played = false, introTimer, revealTimer, readyTimer, introActive = false;
  let introSiblings = [], introFocus;
  try { played = sessionStorage.getItem(introStorageKey) === 'played'; } catch { played = true; }
  const revealHero = () => {
    if (reduced.matches || hero.classList.contains('hero-has-motion')) return;
    hero.style.setProperty('--hero-delay', '100ms');
    hero.classList.add('hero-has-motion');
    cancelAnimationFrame(lens.alignmentFrame);
    lens.animateAlignment(1600);
  };
  const dismissIntro = (reveal = true) => {
    clearTimeout(introTimer);
    clearTimeout(revealTimer);
    clearTimeout(readyTimer);
    const returnFocus = intro.contains(document.activeElement) && document.activeElement !== intro;
    intro.hidden = true;
    intro.setAttribute('aria-hidden', 'true');
    document.documentElement.classList.remove('intro-active');
    introSiblings.forEach(element => { element.inert = false; });
    introSiblings = [];
    if (introActive) {
      introActive = false;
      if (reveal) revealHero();
      if (reveal && returnFocus) {
        const destination = introFocus && introFocus !== document.body ? introFocus : header.querySelector('a');
        destination?.focus({ preventScroll: true });
      }
    }
  };
  $('#skip-intro').addEventListener('click', () => dismissIntro());
  intro.addEventListener('keydown', event => {
    if (event.key === 'Escape') dismissIntro();
    if (event.key === 'Tab') {
      event.preventDefault();
      $('#skip-intro').focus({ preventScroll: true });
    }
  });
  if (!reduced.matches) {
    if (!played) {
      try { sessionStorage.setItem(introStorageKey, 'played'); } catch {}
      introActive = true;
      introFocus = document.activeElement;
      introSiblings = [...document.body.children].filter(element => element !== intro && !['SCRIPT', 'STYLE', 'SVG'].includes(element.tagName) && !element.inert);
      introSiblings.forEach(element => { element.inert = true; });
      document.documentElement.classList.add('intro-active');
      intro.hidden = false;
      intro.setAttribute('aria-hidden', 'false');
      intro.focus({ preventScroll: true });
      // Measure the real glyph before the shared sequence starts, avoiding a font-swap jump.
      const startEntrance = () => {
        clearTimeout(readyTimer);
        if (!introActive) return;
        const logo = intro.querySelector('.intro-logo').getBoundingClientRect();
        const initial = intro.querySelector('.intro-initial-slot').getBoundingClientRect();
        intro.style.setProperty('--intro-initial-shift', (logo.left + logo.width / 2 - initial.left - initial.width / 2).toFixed(2) + 'px');
        intro.style.setProperty('--intro-initial-rise', (innerHeight / 2 - initial.top - initial.height / 2).toFixed(2) + 'px');
        intro.classList.add('intro-running');
        revealTimer = setTimeout(revealHero, 4900);
        introTimer = setTimeout(dismissIntro, 6700);
      };
      Promise.race([
        document.fonts.ready,
        new Promise(resolve => { readyTimer = setTimeout(resolve, 500); })
      ]).then(startEntrance);
    } else revealHero();
  }
  addEventListener('pagehide', () => dismissIntro(false));
  reduced.addEventListener('change', event => { if (event.matches) { dismissIntro(); hero.classList.remove('hero-has-motion'); } });
}

