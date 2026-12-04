import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { build } from "esbuild";

const root = path.dirname(fileURLToPath(import.meta.url));
const dist = path.join(root, "dist");
const siteUrl = (process.env.SITE_URL || (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "https://lento-stays.vercel.app")).replace(/\/+$/, "");
const read = name => fs.readFileSync(path.join(root, name), "utf8").replace(/^\uFEFF/, "");
const stays = JSON.parse(read("stays.json"));
if (!Array.isArray(stays) || stays.length < 12) throw new Error("Expected at least twelve destination records.");
const escape = value => String(value ?? "").replace(/[&<>"']/g, char => ({
  "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;"
})[char]);
const imageUrl = id => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=1500&q=82`;

const galleryPool = {
  water: [
    { src:imageUrl("photo-1518837695005-2083093ee35b"), alt:"Blue water folding onto a quiet shore", caption:"A softer line of water" },
    { src:imageUrl("photo-1652267083347-5077d19bc413"), alt:"A small island with a church surrounded by calm water", caption:"A place to linger at the edge" },
    { src:imageUrl("photo-1500375592092-40eb2168fd21"), alt:"A wide ocean horizon under soft light", caption:"An open horizon" },
    { src:imageUrl("photo-1499793983690-e29da59ef1c2"), alt:"A pale house beside the sea", caption:"A quiet place near the water" }
  ],
  green: [
    { src:imageUrl("photo-1686560663895-34def14ccfe8"), alt:"A path passing through a green bamboo grove", caption:"A path beneath the leaves" },
    { src:imageUrl("photo-1441974231531-c6227db76b6e"), alt:"Sunlight reaching through a deep green forest", caption:"Light finding the forest floor" },
    { src:imageUrl("photo-1600210492486-724fe5c67fb0"), alt:"A warm room finished in natural textures", caption:"A room made for returning" },
    { src:imageUrl("photo-1494526585095-c41746248156"), alt:"A peaceful country house framed by greenery", caption:"A house between the trees" }
  ],
  offgrid: [
    { src:imageUrl("photo-1510798831971-661eb04b3739"), alt:"A timber cabin tucked into a stand of trees", caption:"A warm room among the trees" },
    { src:imageUrl("photo-1500530855697-b586d89ba3ee"), alt:"A broad landscape under a changing sky", caption:"A little more sky" },
    { src:imageUrl("photo-1470770841072-f978cf4d019e"), alt:"Still water and forested hills in soft morning light", caption:"A lake before the day begins" },
    { src:imageUrl("photo-1464822759023-fed622ff2c3b"), alt:"Mountain ridges softened by cloud", caption:"A mountain line in changing weather" }
  ],
  highlands: [
    { src:imageUrl("photo-1494783367193-149034c05e8f"), alt:"A narrow path crossing a wide mountain landscape", caption:"A path with room to wander" },
    { src:imageUrl("photo-1464822759023-fed622ff2c3b"), alt:"High peaks under a pale mountain sky", caption:"The peaks, a little farther away" },
    { src:imageUrl("photo-1500530855697-b586d89ba3ee"), alt:"A wide landscape touched by evening light", caption:"A hillside in the last light" },
    { src:imageUrl("photo-1470770841072-f978cf4d019e"), alt:"A quiet lake under a broad sky", caption:"A still-water pause" }
  ]
};
const getGallery = (stay, index) => {
  const pool = galleryPool[stay.categoryKey] || galleryPool.water;
  const rotated = pool.map((_, i) => pool[(i + index) % pool.length]);
  return [
    { src:stay.image, alt:stay.alt, caption:stay.imageCaption },
    ...rotated.filter(item => item.src !== stay.image).slice(0, 2)
  ];
};

fs.mkdirSync(dist, { recursive:true });
const sharedFiles = ["index.html", "styles.css", "app.js", "place-page.js", "stays.json", "build.mjs"];
for (const file of sharedFiles) fs.copyFileSync(path.join(root, file), path.join(dist, file));
fs.cpSync(path.join(root, "assets"), path.join(dist, "assets"), { recursive:true });
await build({
  entryPoints: [
    path.join(root, "app.js"),
    path.join(root, "place-page.js"),
    path.join(root, "match-finder.jsx")
  ],
  outdir: dist,
  bundle: true,
  format: "iife",
  target: ["es2020"],
  jsx: "automatic",
  minify: true,
  legalComments: "none"
});
fs.writeFileSync(path.join(root, "site-data.js"), `window.LENTO_STAYS = ${JSON.stringify(stays).replace(/</g, "\\u003c")};\n`, "utf8");
fs.copyFileSync(path.join(root, "site-data.js"), path.join(dist, "site-data.js"));
fs.writeFileSync(path.join(dist, "favicon.svg"), '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 44 44"><circle cx="22" cy="22" r="19" fill="none" stroke="#f3efe6" stroke-width="1.4"/><path d="M10 25.5c4.8-1.3 8.5-2 12-2s7.2.7 12 2M14 29.5c3.3-.9 5.8-1.3 8-1.3s4.7.4 8 1.3" fill="none" stroke="#f3efe6" stroke-linecap="round" stroke-width="1.4"/><circle cx="22" cy="16" r="3.2" fill="#db9b80"/></svg>', "utf8");
fs.copyFileSync(path.join(dist, "favicon.svg"), path.join(root, "favicon.svg"));

const cards = stays.map((stay, index) => {
  const wide = index % 4 === 0 || index % 4 === 3 ? " stay-card--wide" : "";
  const url = `/places/${escape(stay.slug)}/`;
  const search = [stay.title, stay.place, stay.region, stay.country, stay.category, stay.tagline, stay.copy].join(" ").toLowerCase();
  return `<article class="stay-card${wide} reveal" data-stay-id="${escape(stay.id)}" data-category="${escape(stay.categoryKey)}" data-search="${escape(search)}" data-place="${escape(stay.region)}" data-rate="${Number(stay.rate)}">
  <a class="stay-card__photo" href="${url}" aria-label="${escape("Read the field guide to " + stay.title)}"><img src="${escape(stay.image)}" alt="${escape(stay.alt)}" loading="lazy"/><span class="stay-card__number">No. ${escape(stay.number)} <span>—</span> ${escape(stay.category)}</span></a>
  <button class="save-button" type="button" data-action="save-toggle" data-stay-id="${escape(stay.id)}" aria-label="Save ${escape(stay.title)}" aria-pressed="false"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20.7 8.7c0 5.1-8.7 10.2-8.7 10.2S3.3 13.8 3.3 8.7A4.4 4.4 0 0 1 12 6.5a4.4 4.4 0 0 1 8.7 2.2Z"/></svg></button>
  <div class="stay-card__details"><div><span class="stay-card__place">${escape(stay.place)}</span><h3><a href="${url}">${escape(stay.title)}</a></h3><p>${escape(stay.copy)}</p></div><div class="stay-card__meta"><span>${escape(stay.category)}</span><span>Sample €${Number(stay.rate)} / night</span><a class="card-link" href="${url}">Explore this place <span aria-hidden="true">↗</span></a></div></div>
</article>`;
}).join("\n");
const home = read("index.html").replace("<!-- LENTO_DESTINATION_CARDS -->", cards);
if (home.includes("<!-- LENTO_DESTINATION_CARDS -->")) throw new Error("Destination card insertion marker is missing.");
fs.writeFileSync(path.join(dist, "index.html"), home, "utf8");

const logo = '<svg class="brand__mark" viewBox="0 0 44 44" aria-hidden="true"><circle cx="22" cy="22" r="19" fill="none" stroke="currentColor" stroke-width="1.3"/><path d="M10 25.5c4.8-1.3 8.5-2 12-2s7.2.7 12 2M14 29.5c3.3-.9 5.8-1.3 8-1.3s4.7.4 8 1.3" fill="none" stroke="currentColor" stroke-linecap="round" stroke-width="1.3"/><circle cx="22" cy="16" r="3.2" fill="currentColor"/></svg>';
const heart = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20.7 8.7c0 5.1-8.7 10.2-8.7 10.2S3.3 13.8 3.3 8.7A4.4 4.4 0 0 1 12 6.5a4.4 4.4 0 0 1 8.7 2.2Z"/></svg>';
const theme = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19.1 15.7A8 8 0 0 1 8.3 4.9 8.1 8.1 0 1 0 19.1 15.7Z"/></svg>';
const linkFor = stay => `/places/${stay.slug}/`;
const cardLabel = stay => `Read the field guide to ${stay.title}`;

const pages = stays.map((stay, index) => {
  const gallery = getGallery(stay, index);
  const previous = stays[(index + stays.length - 1) % stays.length];
  const next = stays[(index + 1) % stays.length];
  const detail = escape(stay.story[0]);
  const page = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <meta name="theme-color" content="#f3efe6" />
  <title>${escape(stay.title)} — LENTO field guide</title>
  <meta name="description" content="${escape(stay.copy)} ${escape(stay.place)}. An imagined LENTO stay." />
  <meta property="og:title" content="${escape(stay.title)} — LENTO" />
  <meta property="og:description" content="${escape(stay.copy)}" />
  <meta property="og:image" content="${escape(stay.image)}" />
  <link rel="canonical" href="${siteUrl}/places/${escape(stay.slug)}/" />
  <link rel="icon" type="image/svg+xml" href="/favicon.svg" />
  <link rel="preconnect" href="https://images.unsplash.com" crossorigin />
  <link rel="stylesheet" href="/styles.css" />
  <script>try{document.documentElement.dataset.theme=localStorage.getItem("lento.theme.v1")||"day"}catch{}</script>
</head>
<body class="place-page">
  <a class="skip-link" href="#main">Skip to destination</a>
  <div class="reading-progress" aria-hidden="true"><span id="reading-progress-fill"></span></div>
  <div class="topline" role="note"><span class="topline__spark" aria-hidden="true">✳</span><span>A field guide to a slower stay</span><span class="topline__issue">LENTO / ${escape(stay.number)} of ${String(stays.length).padStart(2, "0")}</span></div>
  <header class="site-header place-header" id="top">
    <a class="brand" href="/#top" aria-label="LENTO home">${logo}<span class="brand__name">LENTO</span><span class="brand__tag">Stay, unhurried</span></a>
    <nav class="primary-nav" aria-label="Main navigation"><a href="/#stays">All places</a><a href="/#field-notes">Field notes</a><a href="/#about">Our point of view</a></nav>
    <div class="header-actions">
      <button class="icon-button saved-trigger" type="button" data-action="open-saved" aria-label="Open saved places"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20.7 8.7c0 5.1-8.7 10.2-8.7 10.2S3.3 13.8 3.3 8.7A4.4 4.4 0 0 1 12 6.5a4.4 4.4 0 0 1 8.7 2.2Z"/></svg><span class="saved-count" data-saved-count>0</span></button>
      <button class="icon-button theme-toggle" type="button" data-action="toggle-theme" aria-pressed="false" aria-label="Switch to night mode">${theme}</button>
      <a class="header-back" href="/#stays"><span aria-hidden="true">←</span> Collection</a>
    </div>
  </header>
  <main id="main">
    <section class="place-hero" aria-labelledby="place-title">
      <img class="place-hero__image" src="${escape(stay.image)}" alt="${escape(stay.alt)}" fetchpriority="high" />
      <div class="place-hero__shade"></div>
      <div class="place-hero__content">
        <p class="place-hero__location">${escape(stay.place)} <span>·</span> No. ${escape(stay.number)}</p>
        <h1 id="place-title">${escape(stay.title)}</h1>
        <p class="place-hero__tagline">${escape(stay.tagline)}</p>
        <a class="place-hero__scroll" href="#place-story">Take the long way <span aria-hidden="true">↓</span></a>
      </div>
      <span class="place-hero__side" aria-hidden="true">LENTO / A SMALL ELSEWHERE</span>
    </section>

    <section class="place-story section-pad" id="place-story">
      <div class="place-story__main place-reveal">
        <p class="place-breadcrumb"><a href="/#stays">The collection</a><span>/</span><span>${escape(stay.region)}</span></p>
        <h2>${escape(stay.copy)}</h2>
        ${stay.story.map(paragraph => `<p class="place-story__paragraph">${escape(paragraph)}</p>`).join("\n        ")}
        <p class="place-story__caption">A LENTO field guide · ${escape(stay.category)}</p>
      </div>
      <aside class="place-facts place-reveal" aria-label="About this imagined stay">
        <div class="place-facts__top"><span>THE PLACE, IN A FEW WORDS</span><span>NO. ${escape(stay.number)}</span></div>
        <dl>
          <div><dt>Somewhere</dt><dd>${escape(stay.place)}</dd></div>
          <div><dt>Its pace</dt><dd>${escape(stay.pace)}</dd></div>
          <div><dt>A good season</dt><dd>${escape(stay.bestTime)}</dd></div>
          <div><dt>The imagined stay</dt><dd>${escape(stay.stayType)}</dd></div>
          <div><dt>Made for</dt><dd>${escape(stay.idealFor)}</dd></div>
        </dl>
        <div class="place-facts__rate"><span>Sample rate</span><strong>€${Number(stay.rate).toLocaleString("en-GB")} <small>/ night</small></strong></div>
        <p class="place-facts__fine">Illustrative only. No availability is checked and nothing is booked.</p>
        <div class="place-facts__actions">
          <button class="button button--dark" type="button" data-action="save-place"><span data-save-label>Keep this place</span><span class="button__seal" aria-hidden="true">${heart}</span></button>
          <a class="text-link" href="#planning"><span>Plan a few days</span><span class="text-link__mark" aria-hidden="true">↓</span></a>
        </div>
      </aside>
    </section>

    <section class="place-gallery-section" aria-labelledby="place-gallery-title">
      <div class="place-section-heading place-reveal"><p class="eyebrow">Scenes for the long way</p><h2 id="place-gallery-title">Look a little <em>closer.</em></h2><p>Atmosphere references chosen for this imaginary stay. Open a photograph to take in the full frame.</p></div>
      <div class="place-gallery">
        ${gallery.map((photo, photoIndex) => `<figure class="place-gallery__figure place-reveal"><button type="button" class="place-gallery__button" data-place-photo="${photoIndex}" aria-label="Open photo ${photoIndex + 1}: ${escape(photo.alt)}"><img src="${escape(photo.src)}" alt="${escape(photo.alt)}" loading="lazy" /><span class="place-gallery__number">0${photoIndex + 1} / 03</span></button><figcaption>${escape(photo.caption)}</figcaption></figure>`).join("\n        ")}
      </div>
      <p class="place-image-note">Landscape photography is a visual reference; it may not depict this exact area or any LENTO property.</p>
    </section>

    <section class="place-area section-pad" aria-labelledby="place-area-title">
      <div class="place-area__intro place-reveal"><p class="eyebrow">A little field knowledge</p><h2 id="place-area-title">Ways to meet <em>${escape(stay.region)}.</em></h2><p>Not a checklist. Just a few gentle starting points for your own day.</p></div>
      <div class="place-area__notes">
        ${stay.areaNotes.map((note, noteIndex) => `<article class="place-area-note place-reveal"><span>0${noteIndex + 1}</span><div><h3>${escape(note[0])}</h3><p>${escape(note[1])}</p></div></article>`).join("\n        ")}
      </div>
    </section>

    <section class="place-day" aria-labelledby="place-day-title">
      <div class="place-day__image-wrap"><img src="${escape(gallery[1].src)}" alt="${escape(gallery[1].alt)}" loading="lazy" /><div class="place-day__veil"></div></div>
      <div class="place-day__content place-reveal"><p class="eyebrow">An unhurried outline</p><h2 id="place-day-title">A day, <em>loosely held.</em></h2><p class="place-day__intro">One possible shape for a day here. Move the hours around until they feel like yours.</p>
        <ol class="place-itinerary">${stay.day.map(item => `<li><time>${escape(item[0])}</time><span>${escape(item[1])}</span></li>`).join("")}</ol>
      </div>
    </section>

    <section class="place-arrival section-pad">
      <div class="place-arrival__mark place-reveal">${logo}</div>
      <div class="place-arrival__copy place-reveal"><p class="eyebrow">Before you set out</p><h2>Leave room for the <em>real world.</em></h2><p>${escape(stay.arrivalNote)}</p><p class="place-arrival__note">Check current local information before travelling. This concept does not provide live transport, weather, safety, or availability details.</p></div>
    </section>

    <section class="place-plan section-pad" id="planning" aria-labelledby="place-plan-title">
      <div class="place-plan__intro place-reveal"><p class="eyebrow">A small plan, just for you</p><h2 id="place-plan-title">What if you <em>stayed?</em></h2><p>Choose a couple of dates and we’ll sketch an example total from this place’s sample rate.</p><div class="place-plan__rate"><span>Sample guide rate</span><strong>€${Number(stay.rate).toLocaleString("en-GB")} <small>/ night</small></strong></div></div>
      <div class="place-plan__form-wrap place-reveal">
        <form id="place-plan-form" class="place-plan-form">
          <label><span>Arrive</span><input id="place-arrival" name="arrival" type="date" required /></label>
          <label><span>Leave</span><input id="place-departure" name="departure" type="date" required /></label>
          <label><span>Your party</span><select id="place-guests" name="guests"><option value="2">Two people</option><option value="1">Just me</option><option value="3">Three people</option><option value="4">Four people</option></select></label>
          <button class="button button--dark" type="submit"><span>Sketch the plan</span><span class="button__seal" aria-hidden="true">＋</span></button>
          <p class="place-plan-form__note" id="place-plan-feedback" aria-live="polite">An example only. No reservation or payment is made.</p>
        </form>
        <div id="place-plan-result" class="place-plan-result" hidden aria-live="polite">
          <div class="place-plan-result__top"><span>A SMALL PLAN, HELD HERE</span><span>${escape(stay.title)}</span></div>
          <h3>Your time, <em>loosely held.</em></h3>
          <div class="place-plan-result__details"><div><span>YOUR DATES</span><strong id="place-plan-dates"></strong></div><div><span>YOUR PARTY</span><strong id="place-plan-party"></strong></div><div><span>SAMPLE TOTAL</span><strong id="place-plan-total"></strong></div></div>
          <p>Rates are examples; availability is not checked. Nothing is reserved or charged.</p>
          <button type="button" class="text-link" data-action="save-plan" id="save-place-plan" disabled><span>Keep this little plan</span><span class="text-link__mark" aria-hidden="true">＋</span></button>
        </div>
      </div>
    </section>

    <nav class="place-next" aria-label="More places">
      <a class="place-next__side" href="${linkFor(previous)}"><span>Previous place</span><strong>${escape(previous.title)}</strong></a>
      <a class="place-next__all" href="/#stays">Back to all places <span aria-hidden="true">↑</span></a>
      <a class="place-next__side place-next__side--next" href="${linkFor(next)}"><span>Next place</span><strong>${escape(next.title)}</strong></a>
    </nav>
  </main>

  <footer class="site-footer place-footer"><div class="footer-main"><div class="footer-brand"><a class="brand brand--footer" href="/#top" aria-label="LENTO home">${logo}<span class="brand__name">LENTO</span></a><p>Stay, unhurried.<br/>A little room to arrive.</p></div><div class="footer-links"><span class="eyebrow">Keep wandering</span><a href="/#stays">All places</a><a href="/#field-notes">Field notes</a><a href="/#trip-finder">Plan a slower stay</a></div><div class="footer-links"><span class="eyebrow">Your place</span><button type="button" data-action="share-place">Share this guide</button><a href="/#about">Our point of view</a></div></div><div class="footer-bottom"><span>© LENTO concept</span><span>Imagined stays, rates, and itineraries. No bookings are taken.</span><a href="#top">Back to the beginning <span aria-hidden="true">↑</span></a></div></footer>

  <dialog class="photo-dialog" id="photo-dialog" aria-label="Place photograph"><button type="button" class="photo-dialog__close" data-action="close-photo" aria-label="Close photograph">×</button><button type="button" class="photo-dialog__arrow photo-dialog__arrow--prev" data-action="previous-photo" aria-label="Previous photograph">←</button><figure><img id="photo-dialog-image" src="${gallery[0].src}" alt="${gallery[0].alt}" /><figcaption id="photo-dialog-caption"></figcaption></figure><button type="button" class="photo-dialog__arrow photo-dialog__arrow--next" data-action="next-photo" aria-label="Next photograph">→</button></dialog>
  <dialog class="site-dialog" id="page-saved-dialog" aria-labelledby="page-saved-title"><div class="dialog-shell dialog-shell--saved"><div class="dialog-top"><span class="eyebrow">Your pocket map</span><button class="close-button" type="button" data-action="close-page-dialog" aria-label="Close saved places">×</button></div><h2 id="page-saved-title">Places to <em>keep.</em></h2><p class="dialog-intro">Your saved places stay in this browser.</p><div id="page-saved-list" class="saved-list"></div><p id="page-saved-empty" class="empty-state">Nothing tucked away yet. Tap a little heart on a place to keep it.</p><a class="button button--dark saved-browse" href="/#stays"><span>Back to the collection</span><span class="button__seal" aria-hidden="true">＋</span></a></div></dialog>
  <div class="toast" id="toast" role="status" aria-live="polite"></div>
  <script>window.LENTO_PLACE = ${JSON.stringify({ ...stay, gallery }).replace(/</g, "\\u003c")};</script>
  <script src="/site-data.js" defer></script>
  <script src="/place-page.js" defer></script>
</body>
</html>`;
  const route = path.join(root, "places", stay.slug, "index.html");
  fs.mkdirSync(path.dirname(route), { recursive:true });
  fs.writeFileSync(route, page, "utf8");
  const distRoute = path.join(dist, "places", stay.slug, "index.html");
  fs.mkdirSync(path.dirname(distRoute), { recursive:true });
  fs.writeFileSync(distRoute, page, "utf8");
});

const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url><loc>${siteUrl}/</loc></url>
${stays.map(stay => `  <url><loc>${siteUrl}/places/${escape(stay.slug)}/</loc></url>`).join("\n")}
</urlset>`;
fs.writeFileSync(path.join(dist, "sitemap.xml"), sitemap, "utf8");
fs.writeFileSync(path.join(dist, "robots.txt"), `User-agent: *\nAllow: /\nSitemap: ${siteUrl}/sitemap.xml\n`, "utf8");
console.log(`Built ${stays.length} standalone destination pages.`);
