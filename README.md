# Demo Net Properties & Builders

An independent real-estate website concept with a full-screen optical-glass hero, a light architectural editorial homepage, and a working demonstration property collection. All six property records and prices are fictional and clearly disclosed.

This is a shareable presentation demo. Demo Net, Ayaan Noor, the phone number, hello@example.com and the office address are fictional placeholders. Telephone, email, WhatsApp, social, directions and designer-credit links have no destination, including without JavaScript. Enquiry forms only preview or copy text locally; nothing is sent. Property browsing, filters, galleries and saved properties remain interactive.

## Run locally

Requires Node.js 20 or newer. No runtime packages, API keys or environment setup are required.

~~~sh
npm start
~~~

Open http://localhost:4173. Set PORT to use another port. Source pages are committed; after editing shared data or templates, regenerate them with npm run build.

## Production

~~~sh
npm run build
npm run preview
~~~

The build renders static HTML, copies the explicit public-asset allowlist into dist, and writes a revision/asset manifest. Vercel uses the Other/static preset and deploys no server function. Private source helpers, tests and package metadata remain outside the deployed allowlist.

## Verification

~~~sh
node scripts/check-syntax.mjs
npm test
npm install
npx playwright install chromium
npm run test:e2e
~~~

The quality workflow checks shared data, filters, saved state, enquiry previews, consent, gallery controls, responsive boundaries, hero refraction and scroll behavior. It captures the complete homepage at desktop, laptop, tablet and mobile sizes. Main-branch builds also verify the exact deployed revision and every public asset on the live Vercel alias.

## Structure

- index.html / properties.html: static pages generated from scripts/homepage-markup.mjs and scripts/dialog-markup.mjs.
- properties.js: the single demonstration property dataset, numeric filters, query URLs and matching messages.
- media.js / property-card.js: shared image metadata, responsive imagery and cards.
- homepage.css: the below-the-fold editorial system; hero.css and optical-glass.js preserve the signature hero.
- property-ui.js, concierge.js, viewing.js, seller.js, gallery.js, ui.js: focused interaction modules.
- app.js: common enquiry flow, menu, FAQ, information dialogs and bootstrap.

## Handoff

See [Phase two implementation](docs/PHASE_TWO_HANDOFF.md), [stock asset inventory](docs/PHASE_TWO_ASSETS.md) and [hero implementation](docs/HERO_IMPLEMENTATION.md).

Local previews do not submit listings, confirm appointments or open external contact services. The concept uses noindex, nofollow. Real business details and approved integrations would need to be supplied for a production version.
