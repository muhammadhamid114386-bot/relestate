# Real Net Properties & Builders

A complete responsive real-estate website concept for Real Net Properties & Builders, Bahria Town, Rawalpindi. Built around the supplied architectural website reference: a photographic hero, quiet typography, a warm white canvas, and restrained transparent controls without CSS blur.

## Start

Requires Node.js 20 or newer.

~~~sh
npm start
~~~

Open http://localhost:4173. There is no frontend build step, runtime package, API key, or environment configuration. Any static host can serve index.html, styles.css, app.js, data.js, and favicon.svg together.

## Included

- Responsive desktop and mobile navigation
- Architectural inspiration collection with category filters and carousel
- Saved favourites with resilient local browser storage
- Property inspiration detail dialog and personalised style enquiry
- Buying, selling, and overseas journey tabs with keyboard navigation
- FAQ disclosures, privacy notice, and photograph credits
- Structured enquiry form with required consent, editable message preview, and the real business WhatsApp destination
- Native accessible dialogs, reduced motion, semantic headings, image dimensions, and deferred offscreen photography
- Minimal Node static server restricted to public website assets
- Node content/enquiry checks and Playwright desktop/mobile browser tests
- GitHub Actions workflow that runs the checks and saves screenshot artifacts

## Business and content

Representative: **Abdul Basit**  
Phone / WhatsApp: **+92 331 4115172**  
Instagram: https://www.instagram.com/realnetproperties/

Photographs are **Pexels and Unsplash stock imagery**. The inspiration collection is explicitly illustrative and is not a feed of active listings. There are no invented property prices, sold totals, testimonials, or appointments. Current availability and prices are requested from the business.

See [docs/ASSETS.md](docs/ASSETS.md) for photograph sources, licensing links, contact provenance, and the concept handoff.

## Tests

~~~sh
npm test
npm install
npx playwright install chromium
npm run test:e2e
~~~

The browser tests exercise real filtering, saved states, keyboard interaction, mobile navigation, detail/enquiry handoff, consent validation, WhatsApp encoding, dialogs, asset loading, responsive overflow, and static server boundaries. Browser screenshots and the HTML report are saved as GitHub Actions artifacts.

## Privacy and production

Enquiry details are prepared in the visitor's browser. No form backend receives personal details. The visitor explicitly reviews and sends the enquiry via WhatsApp. Only inspiration IDs are stored for favourites.

Before a business-approved launch, reconfirm business details and replace illustrative material with authorised current inventory if live listings are needed. There is no inventory dashboard, confirmed booking service, autonomous messaging, or payment integration.
