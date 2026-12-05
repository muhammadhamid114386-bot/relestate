const lineIcon = (paths) => `<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths}</svg>`;
const home = '<path d="m3 15 13-11 13 11M7 12v16h18V12M13 28V18h6v10"/>';
const sliders = '<path d="M3 8h26M3 16h26M3 24h26"/><circle cx="11" cy="8" r="3" fill="#103d30"/><circle cx="22" cy="16" r="3" fill="#103d30"/><circle cx="12" cy="24" r="3" fill="#103d30"/>';
const pin = '<path d="M26 13c0 8-10 16-10 16S6 21 6 13a10 10 0 1 1 20 0Z"/><circle cx="16" cy="13" r="3.5"/>';
const right = '<svg class="concierge-arrow" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 12h16m-6-6 6 6-6 6"/></svg>';

export function conciergeSection() {
  return `<section class="feature-section" id="property-concierge" aria-labelledby="concierge-title">
    <div class="frame concierge-shell" data-concierge-reveal>
      <div class="concierge-editorial">
        <div class="concierge-intro">
          <p class="concierge-eyebrow">${lineIcon('<path d="m3 10 12-7 13 7M5 10v18h6V12l5-3 5 3v16h6V10M2 28h28M14 28V15h4v13"/>')}<span>Property Match Concierge</span><span class="concierge-eyebrow-line" aria-hidden="true"></span></p>
          <h2 id="concierge-title"><span class="concierge-title-line">Your perfect address</span> <span class="concierge-title-line">starts with a <em class="conversation-emphasis">conversation.<svg class="handwritten-underline" viewBox="0 0 300 24" preserveAspectRatio="none" aria-hidden="true"><path d="M6 17C76 3 208 1 292 12" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" pathLength="1"/></svg></em></span></h2>
          <p class="concierge-description">Tell us what matters to you. Discover homes that match the way you want to live.</p>
          <div class="concierge-reassurance"><span>${lineIcon(home)}<span>Your<br>preferences.</span></span><span>${lineIcon(sliders)}<span>Your<br>pace.</span></span><span>${lineIcon(pin)}<span>Your<br>next step.</span></span></div>
        </div>
        <div class="concierge-house" aria-hidden="true"><img src="./assets/images/concierge/concierge-house.webp" alt="" width="615" height="373" loading="lazy" decoding="async"></div>
      </div>
      <div class="wizard" id="concierge-wizard" data-ui>
        <nav class="concierge-stepper" aria-label="Property match steps"><ol id="wizard-steps"></ol></nav>
        <p class="wizard-mobile-step" id="wizard-mobile-step">Home Type <span>Step 1 of 8</span></p>
        <form id="concierge-form" novalidate>
          <div id="wizard-step" class="wizard-step"></div>
          <p id="wizard-error" class="form-error" role="alert"></p>
          <div class="wizard-actions">
            <button type="button" id="wizard-back" class="concierge-back" disabled>${right}<span>Back</span></button>
            <div class="wizard-progress-group"><span id="wizard-step-count">01 / 08</span><div class="wizard-progress" role="progressbar" aria-label="Property matching progress" aria-valuemin="1" aria-valuemax="8" aria-valuenow="1" aria-valuetext="Step 1 of 8: Home Type"><span id="wizard-progress-fill"></span></div></div>
            <button type="submit" id="wizard-next" class="concierge-continue"><span>Continue</span>${right}</button>
          </div>
        </form>
        <noscript><p>Enable JavaScript to use property matching, or call <a href="tel:+923314115172">+92 331 4115172</a>.</p></noscript>
      </div>
    </div>
  </section>`;
}
