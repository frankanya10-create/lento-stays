import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);
document.documentElement.classList.add("has-js");

const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

const stays = window.LENTO_STAYS || [];

const notes = {
  "nothing-to-do": {
    category: "On staying in · 3 minute read", title: "Room for nothing to do.",
    image: "https://images.unsplash.com/photo-1449158743715-0a90ebb6d2d8?auto=format&fit=crop&w=1200&q=82",
    alt: "A simple house surrounded by trees",
    paragraphs: [
      "There is a particular hour on the first day away when the list falls quiet. The bag is unpacked, the kettle has boiled, and nobody has asked what comes next.",
      "We like to leave that hour alone. Let the room grow familiar. Notice the light crossing the floor. Find out which chair catches the last sun.",
      "A good stay gives the day a little more space than it had before. The rest can wait until tomorrow."
    ]
  },
  "small-coast": {
    category: "By the water · 4 minute read", title: "The coast in a smaller frame.",
    image: "https://images.unsplash.com/photo-1518837695005-2083093ee35b?auto=format&fit=crop&w=1200&q=82",
    alt: "Soft waves moving across a quiet coastline",
    paragraphs: [
      "A coastline is not a checklist. It is a changing line, a smell in the wind, a color that has no exact name. You could spend a morning with one stretch of it.",
      "Walk there early. Take the longer path back. Bring a layer that can handle a new plan and a snack for the part of the day you did not see coming.",
      "The small view has a way of becoming the whole trip."
    ]
  },
  "pack-light": {
    category: "Before you go · 2 minute read", title: "A list for packing less.",
    image: "https://images.unsplash.com/photo-1470770841072-f978cf4d019e?auto=format&fit=crop&w=1200&q=82",
    alt: "A mountain lake under a quiet morning sky",
    paragraphs: [
      "One good layer. Shoes you already trust. A book you are happy to carry home unread. A little room in the bag for something you find along the way.",
      "Leave the backup plan at home if you can. The forecast will change, the road will surprise you, and there is probably a warm place nearby to wait it out.",
      "Pack for the weather. Leave space for the rest."
    ]
  }
};

const ritualPlans = {
  water: {
    title: "Follow the water, slowly.",
    items: [
      ["09:30", "Take breakfast outside, if the light is kind."],
      ["12:00", "Walk until you find a view worth keeping."],
      ["17:00", "Let the evening choose the rest."]
    ]
  },
  green: {
    title: "A day under softer green.",
    items: [
      ["08:45", "Open the window before you make a plan."],
      ["11:15", "Find the path with the most shade."],
      ["16:30", "Come back with one small thing to remember."]
    ]
  },
  quiet: {
    title: "Make a little more quiet.",
    items: [
      ["10:00", "Leave your phone inside for the first walk."],
      ["13:00", "Choose the slowest thing on the menu."],
      ["18:00", "Watch the room turn gold, then blue."]
    ]
  }
};

const savedKey = "lento.saved-stays.v1";
const lastPlanKey = "lento.last-plan.v1";
let saved = readSaved();
let lastPlan = readLastPlan();
let activeFilter = "all";
let currentStay = null;
let currentNote = null;
let toastTimer = 0;
let scrollFrame = 0;

function initHomeMotion() {
  if (reducedMotion.matches) return;
  const hero = $(".hero");
  const heroImage = $(".hero__image");
  const heroImageWrap = $(".hero__image-wrap");
  if (!hero || !heroImage || !heroImageWrap) return;
  const opening = gsap.timeline({ defaults: { ease: "power3.out" } });
  opening.fromTo(heroImage,
    { scale: 1.06, clipPath: "inset(3% 2% 3% 2%)" },
    { scale: 1.025, clipPath: "inset(0% 0% 0% 0%)", duration: 0.78, ease: "power3.inOut" },
    0
  );
  opening.fromTo(".hero__line-inner",
    { yPercent: 116 },
    { yPercent: 0, duration: 0.62, stagger: 0.08, clearProps: "transform" },
    0.06
  );
  opening.fromTo(".hero__eyebrow",
    { autoAlpha: 0, y: 10 },
    { autoAlpha: 1, y: 0, duration: 0.36, clearProps: "all" },
    0.12
  );
  opening.fromTo(".hero__intro", { autoAlpha: 0, y: 10 }, { autoAlpha: 1, y: 0, duration: 0.36, clearProps: "all" }, 0.3);
  opening.fromTo(".hero__bottomline",
    { autoAlpha: 0 },
    { autoAlpha: 1, duration: 0.36, clearProps: "all" },
    0.34
  );
  opening.fromTo(".hero__stamp-disc",
    { autoAlpha: 0, scale: 0.9, rotation: 4 },
    { autoAlpha: 1, scale: 1, rotation: 13, duration: 0.52, ease: "power3.out", clearProps: "opacity,visibility,transform" },
    0.24
  );

  const heroDepth = gsap.matchMedia();
  heroDepth.add("(min-width: 761px)", () => {
    const scrollScene = gsap.timeline({
      scrollTrigger: { trigger: hero, start: "top top", end: "bottom top", scrub: 1.1 }
    });
    scrollScene
      .to(heroImageWrap, { yPercent: 5, scale: 1.025, rotation: -0.2, ease: "none" }, 0)
      .to(".hero__wordmark", { yPercent: 22, rotation: -0.35, ease: "none" }, 0)
      .to(".hero__content", { y: -38, autoAlpha: 0.34, ease: "none" }, 0)
      .to(".hero__stamp", { yPercent: 36, xPercent: 14, rotation: 1.4, ease: "none" }, 0);
  });
  heroDepth.add("(max-width: 760px)", () => {
    const scrollScene = gsap.timeline({
      scrollTrigger: { trigger: hero, start: "top top", end: "bottom top", scrub: 1.1 }
    });
    scrollScene
      .to(heroImageWrap, { yPercent: 3, scale: 1.015, ease: "none" }, 0)
      .to(".hero__wordmark", { yPercent: 14, rotation: -0.2, ease: "none" }, 0)
      .to(".hero__content", { y: -21, autoAlpha: 0.42, ease: "none" }, 0)
      .to(".hero__stamp", { yPercent: 20, xPercent: 7, rotation: 0.7, ease: "none" }, 0);
  });

  heroDepth.add("(hover: hover) and (pointer: fine)", () => {
    const depthLayers = [
      { element: heroImageWrap, amount: 4 },
      { element: $(".hero__wordmark"), amount: 9 },
      { element: $(".hero__content"), amount: 5 },
      { element: $(".hero__stamp"), amount: 15 }
    ].filter(layer => layer.element);
    const quickLayers = depthLayers.map(({ element, amount }) => ({
      x: gsap.quickTo(element, "--depth-x", { duration: 0.8, ease: "power2.out" }),
      y: gsap.quickTo(element, "--depth-y", { duration: 0.8, ease: "power2.out" }),
      amount
    }));
    const moveCamera = event => {
      const bounds = hero.getBoundingClientRect();
      const x = (event.clientX - bounds.left) / bounds.width - 0.5;
      const y = (event.clientY - bounds.top) / bounds.height - 0.5;
      quickLayers.forEach(layer => {
        layer.x(`${-x * layer.amount * 2}px`);
        layer.y(`${-y * layer.amount * 2}px`);
      });
    };
    const resetCamera = () => quickLayers.forEach(layer => {
      layer.x("0px");
      layer.y("0px");
    });
    hero.addEventListener("pointermove", moveCamera, { passive: true });
    hero.addEventListener("pointerleave", resetCamera, { passive: true });
    return () => {
      hero.removeEventListener("pointermove", moveCamera);
      hero.removeEventListener("pointerleave", resetCamera);
    };
  });

  const interludeImage = $(".interlude__image-wrap img");
  if (interludeImage) {
    gsap.fromTo(interludeImage, { yPercent: -5, scale: 1.025 }, {
      yPercent: 5,
      scale: 1.075,
      ease: "none",
      scrollTrigger: { trigger: ".interlude", start: "top bottom", end: "bottom top", scrub: 0.9 }
    });
  }

  gsap.utils.toArray(".stay-card__photo img").forEach(image => {
    const isWide = image.closest(".stay-card--wide");
    const drift = isWide ? 4.5 : 2.8;
    const scale = isWide ? 1.045 : 1.03;
    gsap.fromTo(image, { translate: `0 ${-drift}%`, scale: isWide ? 1.015 : 1.01 }, {
      translate: `0 ${drift}%`,
      scale,
      ease: "none",
      scrollTrigger: { trigger: image.closest(".stay-card"), start: "top bottom", end: "bottom top", scrub: 0.8 }
    });
  });

  const compass = $(".matchmaker__seal-art");
  if (compass) {
    gsap.fromTo(compass, { rotation: -5 }, {
      rotation: 5,
      ease: "none",
      scrollTrigger: { trigger: ".matchmaker", start: "top bottom", end: "bottom top", scrub: 1 }
    });
  }

  const waterScene = $(".ritual-card__scene");
  if (waterScene) {
    gsap.fromTo(waterScene, { yPercent: 8 }, {
      yPercent: -8,
      ease: "none",
      scrollTrigger: { trigger: ".ritual", start: "top bottom", end: "bottom top", scrub: 1 }
    });
  }

  const crosshair = $(".ritual-card__crosshair");
  if (crosshair) {
    gsap.fromTo(crosshair, { rotation: -4 }, {
      rotation: 4,
      ease: "none",
      scrollTrigger: { trigger: ".ritual", start: "top bottom", end: "bottom top", scrub: 1.1 }
    });
  }
}

function escapeHTML(value) {
  return String(value ?? "").replace(/[&<>\"']/g, character => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;", "'": "&#39;"
  })[character]);
}

function initSlowLoop() {
  const loop = $("#slow-loop");
  if (!loop || reducedMotion.matches || !("IntersectionObserver" in window)) return;
  let isOnScreen = false;
  const syncPlayback = () => loop.classList.toggle("is-in-view", isOnScreen && !document.hidden);
  const observer = new IntersectionObserver(entries => {
    isOnScreen = entries.some(entry => entry.isIntersecting);
    syncPlayback();
  });
  observer.observe(loop);
  document.addEventListener("visibilitychange", syncPlayback);
}

function initDeferredMatchFinder() {
  const root = $("#match-finder-root");
  if (!root) return;
  const load = () => {
    if (root.dataset.loading || root.dataset.loaded) return;
    root.dataset.loading = "true";
    const script = document.createElement("script");
    script.src = "/match-finder.js";
    script.async = true;
    script.onload = () => { root.dataset.loaded = "true"; };
    script.onerror = () => {
      delete root.dataset.loading;
      script.remove();
    };
    document.head.append(script);
  };
  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(entries => {
      if (entries.some(entry => entry.isIntersecting)) {
        observer.disconnect();
        load();
      }
    }, { rootMargin: "250px 0px" });
    observer.observe(root);
  } else if (document.readyState === "complete") {
    window.setTimeout(load, 250);
  } else {
    window.addEventListener("load", load, { once: true });
  }
}

function renderStays() {
  const grid = $("#stay-grid");
  if (!grid) return;
  grid.innerHTML = stays.map((stay, index) => {
    const wide = index % 4 === 0 || index % 4 === 3 ? " stay-card--wide" : "";
    const placeUrl = `/places/${encodeURIComponent(stay.slug)}/`;
    const searchText = [stay.title, stay.place, stay.region, stay.country, stay.category, stay.tagline, stay.copy].join(" ").toLowerCase();
    return `<article class="stay-card${wide} reveal" data-stay-id="${escapeHTML(stay.id)}" data-category="${escapeHTML(stay.categoryKey)}" data-search="${escapeHTML(searchText)}" data-place="${escapeHTML(stay.region)}" data-rate="${Number(stay.rate)}">
      <a class="stay-card__photo" href="${placeUrl}" aria-label="${escapeHTML(`Read the field guide to ${stay.title}`)}">
        <img src="${escapeHTML(stay.image)}" alt="${escapeHTML(stay.alt)}" loading="lazy" />
        <span class="stay-card__number">No. ${escapeHTML(stay.number)} <span>—</span> ${escapeHTML(stay.category)}</span>
      </a>
      <button class="save-button" type="button" data-action="save-toggle" data-stay-id="${escapeHTML(stay.id)}" aria-label="Save ${escapeHTML(stay.title)}" aria-pressed="false"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20.7 8.7c0 5.1-8.7 10.2-8.7 10.2S3.3 13.8 3.3 8.7A4.4 4.4 0 0 1 12 6.5a4.4 4.4 0 0 1 8.7 2.2Z" /></svg></button>
      <div class="stay-card__details">
        <div><span class="stay-card__place">${escapeHTML(stay.place)}</span><h3><a href="${placeUrl}">${escapeHTML(stay.title)}</a></h3><p>${escapeHTML(stay.copy)}</p></div>
        <div class="stay-card__meta"><span>${escapeHTML(stay.category)}</span><span>Sample €${Number(stay.rate)} / night</span><a class="card-link" href="${placeUrl}">Explore this place <span aria-hidden="true">↗</span></a></div>
      </div>
    </article>`;
  }).join("");
}

function populatePlaces() {
  const select = $("#trip-place");
  if (!select) return;
  const requestedStay = new URLSearchParams(window.location.search).get("stay");
  select.replaceChildren(new Option("Somewhere open", "all"));
  stays.forEach(stay => {
    const option = new Option(`${stay.region} · ${stay.country}`, stay.region);
    select.append(option);
  });
  const selectedStay = stays.find(stay => stay.id === requestedStay);
  if (selectedStay) select.value = selectedStay.region;
}

function updateFilterCounts() {
  const counts = { all: stays.length };
  stays.forEach(stay => { counts[stay.categoryKey] = (counts[stay.categoryKey] || 0) + 1; });
  $$('[data-filter-count]').forEach(node => {
    node.textContent = String(counts[node.dataset.filterCount] || 0).padStart(2, "0");
  });
  const countLabel = $("#stay-result-count");
  if (countLabel) countLabel.textContent = `${stays.length} imagined places`;
}

populatePlaces();
renderStays();
updateFilterCounts();

function readSaved() {
  try {
    const value = JSON.parse(localStorage.getItem(savedKey) || "[]");
    return new Set(Array.isArray(value) ? value.filter(id => stays.some(stay => stay.id === id)) : []);
  } catch {
    return new Set();
  }
}

function readLastPlan() {
  try {
    const value = JSON.parse(localStorage.getItem(lastPlanKey) || "null");
    return value && stays.some(stay => stay.id === value.stayId) ? value : null;
  } catch {
    return null;
  }
}

function persistSaved() {
  try { localStorage.setItem(savedKey, JSON.stringify([...saved])); } catch { /* The preview still works without storage. */ }
  updateSavedCount();
  updateSaveButtons();
}

function updateSavedCount() {
  $$('[data-saved-count]').forEach(node => { node.textContent = String(saved.size); });
}

function updateSaveButtons() {
  $$('[data-action="save-toggle"]').forEach(button => {
    const isSaved = saved.has(button.dataset.stayId);
    button.setAttribute("aria-pressed", String(isSaved));
    const stay = stays.find(item => item.id === button.dataset.stayId);
    button.setAttribute("aria-label", `${isSaved ? "Remove" : "Save"} ${stay?.title || "stay"}${isSaved ? " from saved stays" : ""}`);
  });
}

function toast(message) {
  const element = $("#toast");
  element.textContent = message;
  element.classList.add("is-on");
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => element.classList.remove("is-on"), 2800);
}

function openDialog(id) {
  const dialog = document.getElementById(id);
  if (!dialog) return;
  if (!dialog.open) {
    dialog.showModal();
    const shell = dialog.querySelector(".dialog-shell");
    if (shell && !reducedMotion.matches) {
      gsap.fromTo(shell,
        { autoAlpha: 0, y: 16, scale: 0.985 },
        { autoAlpha: 1, y: 0, scale: 1, duration: 0.32, ease: "power3.out", clearProps: "opacity,visibility,transform" }
      );
    }
  }
}

function closeDialog(dialog) {
  if (dialog?.open) dialog.close();
}

function toggleSaved(id) {
  const stay = stays.find(item => item.id === id);
  if (!stay) return;
  if (saved.has(id)) {
    saved.delete(id);
    toast(`${stay.title} removed from your pocket map.`);
  } else {
    saved.add(id);
    toast(`${stay.title} tucked into your pocket map.`);
  }
  persistSaved();
}

function animateSaved(target) {
  if (!target || reducedMotion.matches) return;
  const heart = target.querySelector("svg") || target;
  gsap.fromTo(heart,
    { scale: 0.76, rotation: -10 },
    { scale: 1, rotation: 0, duration: 0.42, ease: "power3.out", clearProps: "transform" }
  );
}

function makeImage(src, alt) {
  const image = document.createElement("img");
  image.src = src;
  image.alt = alt;
  image.loading = "lazy";
  return image;
}

function openStay(id) {
  const stay = stays.find(item => item.id === id);
  if (!stay) return;
  window.location.assign(`/places/${stay.slug}/`);
}

function dateValue(offsetDays) {
  const date = new Date();
  date.setDate(date.getDate() + offsetDays);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

function ensureDates() {
  const arrival = $("#trip-arrival");
  const departure = $("#trip-departure");
  if (!arrival.value) arrival.value = dateValue(21);
  if (!departure.value) departure.value = dateValue(23);
  arrival.min = dateValue(0);
  departure.min = arrival.value;
}

function nightsBetween(arrival, departure) {
  const first = new Date(`${arrival}T12:00:00`);
  const last = new Date(`${departure}T12:00:00`);
  if (!arrival || !departure || Number.isNaN(+first) || Number.isNaN(+last)) return 2;
  return Math.max(1, Math.round((last - first) / 86400000));
}

function setActiveFilter(value) {
  activeFilter = value;
  $$("[data-filter]").forEach(button => {
    const active = button.dataset.filter === value;
    button.classList.toggle("is-active", active);
    button.setAttribute("aria-pressed", String(active));
  });
  filterStays(true);
}

function filterStays(animateNewCards = false) {
  const query = ($("#stay-search")?.value || "").trim().toLowerCase();
  const place = $("#trip-place")?.value || "all";
  let visible = 0;
  $$(".stay-card").forEach(card => {
    const wasHidden = card.hidden;
    const categoryMatch = activeFilter === "all" || card.dataset.category === activeFilter;
    const placeMatch = place === "all" || card.dataset.place === place;
    const queryMatch = !query || card.dataset.search.includes(query);
    const show = categoryMatch && placeMatch && queryMatch;
    card.hidden = !show;
    if (show) {
      visible++;
      card.classList.add("is-visible");
      if (animateNewCards && wasHidden && !reducedMotion.matches) {
        gsap.killTweensOf(card);
        gsap.fromTo(card,
          { autoAlpha: 0, y: 18 },
          { autoAlpha: 1, y: 0, duration: 0.52, delay: Math.min(visible - 1, 9) * 0.035, ease: "power3.out", clearProps: "opacity,visibility,transform" }
        );
      }
    } else {
      gsap.killTweensOf(card);
    }
  });
  $("#stay-empty").hidden = visible > 0;
  $("#stay-result-count").textContent = visible === 1 ? "One imagined place" : `${visible} imagined places`;
  if (!reducedMotion.matches) requestAnimationFrame(() => ScrollTrigger.refresh());
}

function showPlan(stay = currentStay) {
  const actualStay = stay || stays[0];
  currentStay = actualStay;
  ensureDates();
  const arrival = $("#trip-arrival").value;
  const departure = $("#trip-departure").value;
  const nights = nightsBetween(arrival, departure);
  const guests = Number($("#trip-guests").value || 2);
  lastPlan = { stayId: actualStay.id, arrival, departure, nights, guests, total: actualStay.rate * nights };
  const format = value => new Intl.DateTimeFormat(undefined, { month: "short", day: "numeric" }).format(new Date(`${value}T12:00:00`));
  const summary = $("#plan-summary");
  summary.replaceChildren();
  [
    ["A place", actualStay.title],
    ["A landscape", actualStay.place],
    ["Your dates", `${format(arrival)} to ${format(departure)} · ${nights} ${nights === 1 ? "night" : "nights"}`],
    ["Your party", `${guests} ${guests === 1 ? "guest" : "guests"}`],
    ["Sample total", `€${(actualStay.rate * nights).toLocaleString()}`]
  ].forEach(([label, value]) => {
    const row = document.createElement("div");
    const name = document.createElement("span");
    const detail = document.createElement("strong");
    name.textContent = label;
    detail.textContent = value;
    row.append(name, detail);
    summary.append(row);
  });
  closeDialog($("#stay-dialog"));
  openDialog("plan-dialog");
}

function openSaved() {
  const list = $("#saved-list");
  list.replaceChildren();
  const items = stays.filter(stay => saved.has(stay.id));
  $("#saved-empty").hidden = items.length > 0;
  const planNote = $("#last-plan-note");
  planNote.replaceChildren();
  planNote.hidden = !lastPlan;
  if (lastPlan) {
    const place = stays.find(stay => stay.id === lastPlan.stayId);
    const label = document.createElement("span");
    const detail = document.createElement("strong");
    const reopen = document.createElement("button");
    label.textContent = "Your last small plan";
    detail.textContent = `${place.title} · ${lastPlan.nights} ${lastPlan.nights === 1 ? "night" : "nights"} · €${Number(lastPlan.total).toLocaleString()} sample total`;
    reopen.type = "button";
    reopen.dataset.action = "view-last-plan";
    reopen.textContent = "Open plan";
    planNote.append(label, detail, reopen);
  }
  items.forEach(stay => {
    const row = document.createElement("div");
    row.className = "saved-item";
    const img = makeImage(stay.image, stay.alt);
    img.loading = "lazy";
    const copy = document.createElement("div");
    copy.className = "saved-item__copy";
    const title = document.createElement("strong");
    const place = document.createElement("span");
    title.textContent = stay.title;
    place.textContent = stay.place;
    copy.append(title, place);
    const remove = document.createElement("button");
    remove.type = "button";
    remove.dataset.action = "save-toggle";
    remove.dataset.stayId = stay.id;
    remove.textContent = "Remove";
    row.append(img, copy, remove);
    list.append(row);
  });
  openDialog("saved-dialog");
}

function openNote(id) {
  const note = notes[id];
  if (!note) return;
  currentNote = id;
  $("#note-dialog-category").textContent = note.category;
  $("#note-dialog-title").textContent = note.title;
  $("#note-dialog-image").replaceChildren(makeImage(note.image, note.alt));
  const copy = $("#note-dialog-copy");
  copy.replaceChildren();
  note.paragraphs.forEach(paragraph => {
    const item = document.createElement("p");
    item.textContent = paragraph;
    copy.append(item);
  });
  openDialog("note-dialog");
}

function createRitual(mood = $("#ritual-mood").value) {
  const plan = ritualPlans[mood] || ritualPlans.water;
  const radius = $("#wander-radius").value;
  $("#ritual-result-title").textContent = plan.title;
  $("#radius-output").textContent = `${radius} km`;
  const list = $("#ritual-result-list");
  list.replaceChildren();
  plan.items.forEach(([time, description]) => {
    const item = document.createElement("li");
    const label = document.createElement("span");
    label.textContent = time;
    item.append(label, document.createTextNode(description));
    list.append(item);
  });
  const card = $("#ritual-card");
  card.classList.remove("ritual-card--updated");
  requestAnimationFrame(() => card.classList.add("ritual-card--updated"));
}

async function share(title = "LENTO — Stay, unhurried") {
  const data = { title, text: "A slower kind of elsewhere.", url: window.location.href.split("#")[0] };
  try {
    if (navigator.share) await navigator.share(data);
    else if (navigator.clipboard) {
      await navigator.clipboard.writeText(data.url);
      toast("Page link copied to your clipboard.");
    } else toast("This browser does not support sharing yet.");
  } catch (error) {
    if (error?.name !== "AbortError") toast("The share could not be opened in this browser.");
  }
}

function updateScroll() {
  scrollFrame = 0;
  const max = document.documentElement.scrollHeight - window.innerHeight;
  const progress = max > 0 ? window.scrollY / max : 0;
  $("#reading-progress-fill").style.transform = `scaleX(${progress})`;
  $(".site-header").classList.toggle("is-scrolled", window.scrollY > 70);
}

function onScroll() {
  if (!scrollFrame) scrollFrame = requestAnimationFrame(updateScroll);
}

function handleAction(action, target) {
  const id = target.dataset.stayId;
  switch (action) {
    case "open-menu": openDialog("menu-dialog"); break;
    case "open-saved": openSaved(); break;
    case "close-dialog": closeDialog(target.closest("dialog")); break;
    case "toggle-theme": {
      const night = document.documentElement.dataset.theme !== "night";
      document.documentElement.dataset.theme = night ? "night" : "day";
      target.setAttribute("aria-pressed", String(night));
      target.setAttribute("aria-label", night ? "Switch to day mode" : "Switch to night mode");
      try { localStorage.setItem("lento.theme.v1", night ? "night" : "day"); } catch { /* Theme remains available for this visit. */ }
      break;
    }
    case "save-toggle": toggleSaved(id); animateSaved(target); if (target.closest("dialog")?.id === "saved-dialog") openSaved(); break;
    case "open-stay": openStay(id); break;
    case "save-current-stay": if (currentStay) { toggleSaved(currentStay.id); openStay(currentStay.id); } break;
    case "plan-current-stay": showPlan(currentStay); break;
    case "confirm-plan": if (lastPlan) { try { localStorage.setItem(lastPlanKey, JSON.stringify(lastPlan)); } catch { /* The current preview still keeps the plan in memory. */ } } if (currentStay && !saved.has(currentStay.id)) { saved.add(currentStay.id); persistSaved(); } closeDialog($("#plan-dialog")); toast("Your little plan is saved in this browser preview."); break;
    case "view-last-plan": if (lastPlan) { const place = stays.find(stay => stay.id === lastPlan.stayId); $("#trip-arrival").value = lastPlan.arrival; $("#trip-departure").value = lastPlan.departure; $("#trip-guests").value = String(lastPlan.guests); closeDialog($("#saved-dialog")); showPlan(place); } break;
    case "browse-stays": closeDialog($("#saved-dialog")); $("#stays").scrollIntoView({ behavior: reducedMotion.matches ? "auto" : "smooth" }); break;
    case "surprise": {
      const choice = stays[Math.floor(Math.random() * stays.length)];
      $("#trip-place").value = "all";
      $("#stay-search").value = "";
      setActiveFilter("all");
      toast(`A small surprise: ${choice.title}.`);
      openStay(choice.id);
      break;
    }
    case "clear-filters": $("#trip-place").value = "all"; $("#stay-search").value = ""; setActiveFilter("all"); break;
    case "shuffle-ritual": createRitual(["water", "green", "quiet"][Math.floor(Math.random() * 3)]); break;
    case "open-note": openNote(target.dataset.noteId); break;
    case "notes-prev": $("#notes-track").scrollBy({ left: -Math.max(300, $("#notes-track").clientWidth * .55), behavior: reducedMotion.matches ? "auto" : "smooth" }); break;
    case "notes-next": $("#notes-track").scrollBy({ left: Math.max(300, $("#notes-track").clientWidth * .55), behavior: reducedMotion.matches ? "auto" : "smooth" }); break;
    case "share-site": share(); break;
    case "share-note": share(notes[currentNote]?.title || "A LENTO field note"); break;
  }
}

document.addEventListener("click", event => {
  const action = event.target.closest("[data-action]");
  if (action) handleAction(action.dataset.action, action);
  const filter = event.target.closest("[data-filter]");
  if (filter) setActiveFilter(filter.dataset.filter);
  const navigation = event.target.closest(".menu-links a");
  if (navigation) closeDialog($("#menu-dialog"));
});

document.addEventListener("click", event => {
  if (event.target.matches("dialog.site-dialog")) closeDialog(event.target);
});

$("#trip-form").addEventListener("submit", event => {
  event.preventDefault();
  const arrival = $("#trip-arrival").value;
  const departure = $("#trip-departure").value;
  if (!arrival || !departure || departure <= arrival) {
    $("#trip-feedback").textContent = "Choose a leaving date after your arrival to sketch a little plan.";
    $("#trip-departure").focus();
    return;
  }
  const place = $("#trip-place").value;
  setActiveFilter("all");
  filterStays();
  const count = $$(".stay-card").filter(card => !card.hidden).length;
  const guestCount = Number($("#trip-guests").value);
  $("#trip-feedback").textContent = `${count ? `${count} imagined ${count === 1 ? "stay is" : "stays are"} ready` : "No imagined stays match that landscape yet"} for ${guestCount} ${guestCount === 1 ? "guest" : "guests"}. Dates are for planning only.`;
  $("#stays").scrollIntoView({ behavior: reducedMotion.matches ? "auto" : "smooth", block: "start" });
});

$("#trip-arrival").addEventListener("change", () => {
  const departure = $("#trip-departure");
  departure.min = $("#trip-arrival").value;
  if (departure.value && departure.value <= $("#trip-arrival").value) departure.value = "";
});

$("#trip-place").addEventListener("change", () => {
  filterStays(true);
  const selected = $("#trip-place").selectedOptions[0].textContent;
  $("#trip-feedback").textContent = selected === "Somewhere open" ? "A small collection of imagined stays. Take a look around." : `The map is listening for ${selected.toLowerCase()}.`;
});

$("#stay-search").addEventListener("input", filterStays);
$("#ritual-form").addEventListener("submit", event => { event.preventDefault(); createRitual(); });
$("#wander-radius").addEventListener("input", event => { $("#radius-output").textContent = `${event.target.value} km`; });

$("#newsletter-form").addEventListener("submit", event => {
  event.preventDefault();
  const email = $("#newsletter-email");
  if (!email.reportValidity()) return;
  $("#newsletter-feedback").textContent = "Thank you. This preview keeps your address in the browser and sends nothing.";
  email.value = "";
  toast("Your note is ready, right here in the preview.");
});

const savedTheme = (() => { try { return localStorage.getItem("lento.theme.v1"); } catch { return null; } })();
if (savedTheme === "night") {
  document.documentElement.dataset.theme = "night";
  $(".theme-toggle").setAttribute("aria-pressed", "true");
  $(".theme-toggle").setAttribute("aria-label", "Switch to day mode");
}
ensureDates();
updateSavedCount();
updateSaveButtons();
createRitual("water");
initHomeMotion();
initSlowLoop();
initDeferredMatchFinder();

if ("IntersectionObserver" in window && !reducedMotion.matches) {
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: .14, rootMargin: "0px 0px -35px 0px" });
  $$(".reveal").forEach(element => observer.observe(element));
} else {
  $$(".reveal").forEach(element => element.classList.add("is-visible"));
}

window.addEventListener("scroll", onScroll, { passive: true });
window.addEventListener("resize", onScroll, { passive: true });
window.addEventListener("load", onScroll, { once: true });

