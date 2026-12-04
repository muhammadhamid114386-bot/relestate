# Real Net — Phase two

The supplied Phase Two brief is implemented below the existing full-screen hero. The earlier explicit request for navbar blur remains in effect; no new blurred surfaces are introduced beneath the hero.

## Homepage

1. Ivory editorial philosophy with three information rows.
2. White featured-residence showcase: The Amber House plus three complementary property cards.
3. Asymmetric lifestyle photography for family, designer and furnished discovery.
4. Emerald Property Match Concierge with eight revisable steps.
5. Three text-led neighbourhood cards.
6. Architectural interior gallery with different image proportions.
7. Abdul Basit introduction with a clearly identified stock architectural reference.
8. Four-step proposed buying journey.
9. Emerald “Step inside” gallery and the published Instagram link.
10. Overseas-buyer information with virtual viewing preselected.
11. Compact botanical-lime seller conversion.
12. Factual specialist, reported-office and portfolio information.
13. Six accessible FAQ disclosures.
14. Cinematic final consultation.
15. Emerald footer with contact links, office caveat, credits and independent-concept disclosure.

The property collection has its own functional static URL, properties.html. Individual records open in a native modal preview and have shareable query URLs.

## Design

Porcelain #F5F6F0, emerald #103D30 and lime #CCD9A5 continue the hero identity. Body typography now uses the existing self-hosted Plus Jakarta Sans; selected emotional phrases use Instrument Serif Italic. No additional font families or runtime dependencies were added.

Most layouts are open editorial compositions. The concierge and cinematic gallery use enclosed emerald features; the seller panel provides the single concentrated lime section. Mobile content uses a deliberate single-column composition with readable controls, rather than miniature desktop cards.

The shared property cards now use a matte mineral/ivory shell, inset architectural photography, a quiet sage outline, clear category/disclosure text, visible specification labels and larger numerals. Price typography separates the currency from the amount. Squared bookmark controls show a solid emerald saved state, and a labelled Details action replaces the anonymous circular arrow. Homepage and collection cards share this component and retain their existing save and preview behavior.

The first-visit entrance is a 6.7-second architectural sequence. A measured, centred R reveals from outline to fill, moves into the wordmark and is followed by seven individually masked glyphs. A short brand hold leads into softly weighted, slightly offset door panels and the hero reveal. The sequence waits briefly for local fonts before measuring the initial glyph, with a bounded fallback. Skip and Escape dismiss immediately; background interaction, focus and scrolling are restored on exit. It plays once per session and is bypassed for reduced motion or unavailable session storage.

The homepage itself is generated as static HTML. Property records, shared card rendering, gallery media, matching logic, UI helpers, viewing, selling and enquiry behavior live in separate modules. Original hero styling and its optical material remain in place. A necessary stability refinement aligns the duplicated glass backdrop with transforms, revealing it only after decoding; this prevents its initial positioning from being counted as a layout shift without changing the glass composition.

## Data and functionality

properties.js is the single source for six fictional records: Courtyard, Urban, Amber, Oak, Horizon and Corner. Every record is marked isDemo=true, isVerified=false and availability=illustrative.

Price ranges use numeric PKR values. Filters intersect location, type, size, minimum bedrooms, numeric budget, supported features and saved IDs. No square-foot conversion is assumed for Marla. Furnished discovery uses the furnished flag. Results can be sorted by price. Applied criteria and selected-property URLs survive refresh.

The concierge uses the same deterministic matcher. It explains zero matches and prepares a message from the visitor's actual choices. There is no claimed AI service, invented matching result or fabricated confirmation.

Saved IDs persist in localStorage on this browser. Prior inspiration IDs migrate to corresponding demonstration records where possible. Storage failure falls back to a visit-only shortlist; no account or cross-device sync is implied.

Viewing uses one shared native dialog, including selected property, location, date, time and virtual/in-person choice. Past dates fail native validation. Requests produce local previews and can transfer into the existing consent-based WhatsApp preparation flow.

Seller enquiries collect property details and asking-price text, then provide editable local previews and copying. No upload, CRM write, appointment confirmation or listing submission is performed.

Gallery controls support previous/next, arrow keys, Escape and focus restoration. FAQ transitions use bounded height animation with reduced-motion support. Decorative image masks, editorial reveals, row staggering and the buying-journey line run once on entry. Native scrolling is retained.

## Source files

- index.html and properties.html: generated static pages.
- scripts/homepage-markup.mjs, scripts/dialog-markup.mjs, scripts/render-pages.mjs: build-time page composition.
- homepage.css: the light editorial system and responsive recomposition.
- media.js and property-card.js: shared imagery and card markup.
- properties.js: data, filters, query handling, prices and preference-message generation.
- property-ui.js, concierge.js, gallery.js, viewing.js, seller.js, ui.js: functional modules.
- app.js: shared enquiry, menu, FAQ, information dialogs and bootstrap.
- hero.js: collection integration; viewing logic now lives in the shared viewing module.
- hero.css and optical-glass.js: transform-based backdrop alignment and decode readiness, preserving the optical material while removing its initial layout shift.
- scripts/build.mjs: explicit static allowlist and deterministic page rendering.
- tests and capture scripts: unit checks, browser journeys and responsive screenshots.

## Research principles

The Modern House: considered collections and property storytelling.
SERHANT: a visible human contact and distinct buyer/seller routes.
Zameen: local PKR, Marla and Kanal terminology without marketplace density.
Archcell: architectural context, material-led photography and editorial hierarchy.
Alvara House / Visuvate: a property publication that remains useful for discovery.
Baymard: clear filters, counts, sorting, applied selections and recoverable empty states.

No benchmark's branding, photographs, claims or statistics were copied.

## Verification

The local production build and JavaScript syntax checks run without application runtime dependencies. Dedicated browser checks cover matching, collection filters, saved IDs, preview routes, gallery focus, virtual viewing, seller editing, consent, disclosures and responsive boundaries.

Final runtime validation: https://github.com/muhammadhamid114386-bot/relestate/actions/runs/47085287459

- 10 unit/static checks passed.
- Syntax checks passed for 28 JavaScript source and test modules.
- 49 Chromium browser checks passed. Three intentional project-specific skips cover desktop hover/keyboard disclosures on phone emulation and the phone menu on desktop.
- The production build contains 26 allowlisted public assets and no server function.
- All fourteen below-the-fold image placements loaded at all four screenshot sizes; there were no homepage runtime exceptions.
- Optical pixel comparison changed 11,195 perimeter samples and zero centre samples, confirming refraction with a stable foreground.
- Desktop, laptop, tablet and phone captures were reviewed, including individual property, concierge, architecture, specialist and footer compositions. Responsive bounds also passed at 320, 360, 375, 390, 414, 430, 768, 1024, 1280, 1440 and 1920px, plus short-laptop hero cases.
- This plain JavaScript project has no dedicated ESLint or TypeScript configuration. Syntax, static/data tests and real browser checks are the checks actually performed; no separate lint/type-check pass is claimed.

Unthrottled local Chromium snapshots from that run:

| Viewport | LCP | FCP | Observed CLS |
| --- | ---: | ---: | ---: |
| 1440 × 900 | 280 ms | 184 ms | 0 |
| 1280 × 720 | 236 ms | 140 ms | 0 |
| 768 × 1024 | 172 ms | 128 ms | 0 |
| 390 × 844 | 164 ms | 112 ms | 0 |

The earlier optical-image alignment contributed 0.10–0.16 to observed layout shift on wider screens. Decoding before reveal and aligning with transforms removed it in this sample. These measurements describe the test environment; they are not public-network or real-user guarantees.

Full-page desktop (1440×900), laptop (1280×720), tablet (768×1024) and mobile (390×844) captures are saved by the quality workflow. Individual sections receive additional desktop and mobile captures.

Core Web Vitals thresholds in the brief are targets. The capture script collects unthrottled Chromium LCP/FCP and layout-shift observations. These lab snapshots are not field data, and INP is not established by them. No Lighthouse score or production Core Web Vitals pass is claimed.

## Media and publication limits

See PHASE_TWO_ASSETS.md for the image inventory.

No genuine portrait or authorized playable property film was supplied. The specialist uses a labelled architectural reference; the film section is an actual gallery, with a separate Instagram link. Neighbourhood cards use an abstract architectural line drawing and text, not invented location photography.

Before an official business launch, confirm the specialist designation, office address, contact ownership, service arrangements, approved photos/videos, actual inventory and applicable submission/privacy terms. Replace demonstration records with approved data and integrate any backend explicitly. The concept is marked noindex, nofollow and contains no fictional structured listings or aggregate ratings.

The current work targets Chromium desktop and mobile emulation. Safari and Firefox are not claimed as tested. Native fallbacks remain available; browser-storage and image failures are handled.

Design craft reference: Unslop by Damir Sokolovsky, https://heydamir.design/unslop, CC BY 4.0.

Motion reference: Top Down Letters by framecn, retrieved from the 21st catalog (https://21st.dev/r/framecn/top-down-letters). The letter staggering is adapted to a custom CSS sequence; no React or animation package is added.
