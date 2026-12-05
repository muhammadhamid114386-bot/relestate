# Demo Net signature hero

The hero follows the supplied architectural reference and development brief. The last in-chat request takes precedence over the earlier brief's inset frame: the desktop hero fills the available viewport edge to edge, without an outer margin or rounded outer boundary. Phone content grows vertically so controls remain readable.

## Changes

- index.html: hero, floating navigation, featured concept, search dock, viewing and search dialogs.
- hero.css: scoped palette, type, layout, optical material edges, responsive layouts and motion. Other section layouts remain in styles.css.
- hero.js: session intro, navigation, preference search, viewing previews, and integration with the existing enquiry flow.
- optical-glass.js: rounded lens geometry and aligned background reproduction.
- app.js: hero integration, saved shortcut and enquiry prefills; existing collection and enquiry features remain.
- scripts/build.mjs, server.mjs, scripts/check-deployment.mjs: include the new public images, fonts and modules in the static build and verify them on Vercel.
- tests/hero.spec.js, tests/optical.test.mjs: hero behavior, responsive bounds, fonts, lens geometry, and motion preferences.
- scripts/capture-hero.mjs: desktop/tablet/mobile visual frames and actual displacement pixel comparison.

## Typography and assets

Plus Jakarta Sans variable, weights 200–800; hero headings use 800. Instrument Serif Italic provides the last headline line. Both are self-hosted from Google Fonts with their SIL Open Font Licences in assets/fonts.

- assets/images/hero-residence.jpg: supplied Modern Villa at Golden Hour-2.png, 1672 × 941.
- assets/images/hero-residence-mobile.jpg: responsive 960px copy of the same image.
- assets/images/featured-amber-house.jpg: supplied Modern Villas at Golden Hour-1.png, 900 × 507.
- All images retain the supplied composition. They were resized/encoded as JPEG, with no regenerated imagery or altered architecture.

The full hero, mobile hero and featured image total approximately 690 KB. Typeface files total approximately 248 KB.

## Optical glass

A padded duplicate of the actual hero image is aligned using its natural size, object-cover scale, object position, transformed bounding box, and the card's measured position. The matching tonal scrim is reproduced separately.

A cached canvas displacement map derives from a rounded-rectangle signed distance field. The middle remains neutral; displacement increases within the outer 24px. SVG feDisplacementMap applies a scale of 28 only to this background layer. Foreground text, icons, buttons and the property photo remain separate and undistorted.

ResizeObserver updates geometry on layout changes. A short animation-frame alignment pass follows the initial image settlement, then stops. Scroll frames also align the lens with the transformed scene. There is no permanent rendering loop. The optical shell stays stationary on hover.

Unsupported lens rendering uses a clearly tinted surface with the same material edges. The property card has layered emerald tint, a broad quiet reflection, fine illuminated edges and a grounded shadow. The card does not use CSS blur, Gaussian blur, random turbulence or full-screen WebGL. This is a web approximation, not native Apple Liquid Glass.

At the user's request, the navbar uses 16px backdrop blur with mild saturation and a reflective translucent fill. It is fixed from first paint, then moves into a narrower, shorter ivory glass shape after 72px of scroll. It stays visible beyond the hero, with a slightly denser fill over page content. Browsers without backdrop-filter receive a readable tinted surface.

## Interactions and motion

- Intro plays once per session, dissolves into the homepage in about 2.4 seconds, has a skip control, and is omitted for reduced motion or unavailable storage.
- Headline lines rise 18px over 600ms with a small stagger. Background scale settles from 1.035 over 1.4 seconds.
- Properties and Locations open on fine-pointer hover as well as native click/keyboard activation. A 180ms leave delay and an invisible bridge keep the panels reachable; Escape, selection and outside click close them. Hover never intercepts touch activation. The phone menu manages focus and restores body scrolling.
- Native page scrolling drives a gently damped background translation, limited to 52px on desktop and 26px on phones, plus at most 1.8% depth scale. An overscanned scene keeps the edges covered. The foreground stays steady, the optical reproduction follows the scene, and the rendering loop stops after settling or when the hero leaves the viewport. Reduced motion disables the scene movement immediately.
- Search previews actual selected location, size and budget; it transfers them into the existing editable enquiry. It does not fabricate listing results.
- Viewing requests create an editable preview as a local demo preview; WhatsApp is disabled. No appointment is confirmed and no message can be sent from this demo.
- Featured card details are explicitly fictional demonstration content: The Amber House, Overseas Block, 10 Marla, five beds and six baths. They are not verified inventory.
- Bookmark navigation uses the existing saved-inspiration collection.

## Verification and limits

The refinement also checks hover panel reachability, keyboard focus, bounded parallax, optical alignment during scroll, persistent navigation beyond the hero, backdrop blur and live reduced-motion changes. Desktop, mobile, dropdown and scroll screenshots support visual review.

The quality workflow runs the production build, unit checks, Chromium desktop/mobile interactions, thirteen viewport configurations including 1280 × 600, and a pixel comparison with the optical displacement switched on and off. It then verifies the live Vercel alias and every public asset.

Local Edge command-line screenshots were used for desktop/laptop composition. The local Chrome crash handler and browser debugging connections were unavailable, so interactive browser verification runs on CI Chromium. Safari/iOS Safari and Firefox have not been tested; the no-blur fallback is provided without claiming those platforms are verified.

The supplied three-line heading, bold weights, italic accent, glass material, labelled location and pill navigation are explicit reference requirements. They take precedence over generic design defaults. This was a hero-only change, so unrelated homepage sections were preserved.

Design craft review was informed by Unslop, created by Damir Sokolovsky, https://heydamir.design/unslop, licensed under CC BY 4.0.

