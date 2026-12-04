# LENTO

### Stay, unhurried.

**A slower kind of elsewhere.** LENTO is a travel discovery concept for people who want a little more room in the day. Browse a considered collection of quiet, imagined stays, explore a field guide for each place, and sketch a sample trip at your own pace.

**[Visit the live LENTO site](https://lento-stays.vercel.app)**

## Explore

- Discover sixteen imagined stays across coast, forest, island, and highland landscapes.
- Filter and search by place, landscape, and mood.
- Use the three-step place matcher to pair a landscape and day rhythm with a field guide.
- Open a dedicated field guide with its own story, photo gallery, gentle itinerary, and local notes.
- Sketch a sample trip with dates and guest count, then keep or revisit a plan in this browser.
- Save favorite places and switch between day and night themes.
- Browse a responsive editorial layout built for desktop and mobile.

## About this concept

LENTO is a front-end prototype. The properties, availability, rates, and itineraries are fictional examples. The trip planner is a preview only: it does not reserve a stay, take payment, or contact a property. The field-letter form does not send email. Saved places, theme preference, and trip notes stay in local browser storage and do not sync between devices.

Landscape photography is loaded from external image hosts, primarily Unsplash, with one Visit Alentejo reference. An internet connection is needed to load photos and web fonts.

## Run locally

Requirements: Node.js 18 or later and Python 3.7 or later.

```bash
npm run build
python -m http.server 8000 --directory dist
```

Open [http://localhost:8000](http://localhost:8000). The build uses esbuild to bundle GSAP, Framer Motion, React, and the site scripts for static hosting.

## Deploy on Vercel

The repository is configured for Vercel. Vercel runs `npm run build` and publishes the generated `dist/` directory. Pushes to `main` deploy to production after the repository is connected to Vercel.

## Project structure

| Path | Purpose |
| --- | --- |
| `index.html`, `styles.css`, `app.js` | Main experience and responsive interface |
| `stays.json` | The sixteen sample destination records |
| `build.mjs` | Generates the destination cards, field-guide pages, sitemap, and static site |
| `place-page.js` | Interactions for individual destination guides |
| `places/` | Generated destination guide pages |
| `dist/` | Ready-to-serve static build published by Vercel |

## Stack

HTML and CSS with a React place-matcher island · GSAP and Framer Motion · esbuild static bundle · browser local storage · Vercel static hosting

---

LENTO is a fictional travel concept, made for exploring the feeling of a slower stay.
