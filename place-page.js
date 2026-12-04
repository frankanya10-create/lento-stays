import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);
document.documentElement.classList.add("has-js");

const place = window.LENTO_PLACE;
const allPlaces = window.LENTO_STAYS || [];
const $ = selector => document.querySelector(selector);
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
const savedKey = "lento.saved-stays.v1";
const planKey = "lento.last-plan.v1";
let saved = readSaved();
let plan = null;
let photoIndex = 0;
let toastTimer = 0;
let frame = 0;

function showDialog(dialog) {
  if (!dialog || dialog.open) return;
  dialog.showModal();
  const shell = dialog.querySelector(".dialog-shell");
  if (shell && !reducedMotion.matches) {
    gsap.fromTo(shell,
      { autoAlpha: 0, y: 16, scale: 0.985 },
      { autoAlpha: 1, y: 0, scale: 1, duration: 0.32, ease: "power3.out", clearProps: "opacity,visibility,transform" }
    );
  }
}

function initPlaceMotion() {
  if (reducedMotion.matches) return;
  const image = $(".place-hero__image");
  const intro = gsap.timeline({ defaults: { ease: "power3.out" } });
  if (image) {
    intro.fromTo(image,
      { scale: 1.065, clipPath: "inset(6% 3% 6% 3%)" },
      { scale: 1, clipPath: "inset(0% 0% 0% 0%)", duration: 1.25, ease: "power3.inOut" },
      0
    );
    gsap.fromTo(image, { yPercent: -2 }, {
      yPercent: 2,
      ease: "none",
      scrollTrigger: { trigger: ".place-hero", start: "top top", end: "bottom top", scrub: true }
    });
  }
  intro.fromTo(".place-hero__location, .place-hero h1, .place-hero__tagline, .place-hero__scroll",
    { autoAlpha: 0, y: 16 },
    { autoAlpha: 1, y: 0, duration: 0.62, stagger: 0.11, clearProps: "all" },
    0.28
  );
}

function readSaved() {
  try {
    const value = JSON.parse(localStorage.getItem(savedKey) || "[]");
    return new Set(Array.isArray(value) ? value.filter(id => allPlaces.some(item => item.id === id)) : []);
  } catch { return new Set(); }
}

function updateSaved() {
  document.querySelectorAll("[data-saved-count]").forEach(node => { node.textContent = String(saved.size); });
  const button = $('[data-action="save-place"]');
  if (!button) return;
  const isSaved = saved.has(place.id);
  button.setAttribute("aria-pressed", String(isSaved));
  button.setAttribute("aria-label", isSaved ? `Remove ${place.title} from saved places` : `Save ${place.title}`);
  const label = button.querySelector("[data-save-label]");
  if (label) label.textContent = isSaved ? "Kept in your pocket map" : "Keep this place";
}

function showToast(message) {
  const toast = $("#toast");
  toast.textContent = message;
  toast.classList.add("is-on");
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => toast.classList.remove("is-on"), 2800);
}

function formatDate(value) {
  return new Intl.DateTimeFormat(undefined, { month:"short", day:"numeric" }).format(new Date(`${value}T12:00:00`));
}

function dateAfter(offset) {
  const date = new Date();
  date.setDate(date.getDate() + offset);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

function openSaved() {
  const dialog = $("#page-saved-dialog");
  const list = $("#page-saved-list");
  const empty = $("#page-saved-empty");
  list.replaceChildren();
  const entries = allPlaces.filter(item => saved.has(item.id));
  entries.forEach(item => {
    const row = document.createElement("div");
    row.className = "saved-row";
    const link = document.createElement("a");
    link.className = "saved-row__place";
    link.href = `/places/${item.slug}/`;
    link.textContent = item.title;
    const detail = document.createElement("span");
    detail.className = "saved-row__detail";
    detail.textContent = item.place;
    const remove = document.createElement("button");
    remove.className = "save-button is-saved";
    remove.type = "button";
    remove.dataset.action = "remove-saved";
    remove.dataset.removeSaved = item.id;
    remove.setAttribute("aria-label", `Remove ${item.title} from saved places`);
    remove.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20.7 8.7c0 5.1-8.7 10.2-8.7 10.2S3.3 13.8 3.3 8.7A4.4 4.4 0 0 1 12 6.5a4.4 4.4 0 0 1 8.7 2.2Z"/></svg>';
    row.append(link, detail, remove);
    list.append(row);
  });
  empty.hidden = entries.length > 0;
  showDialog(dialog);
}

function refreshPhoto() {
  const photo = place.gallery[photoIndex];
  $("#photo-dialog-image").src = photo.src;
  $("#photo-dialog-image").alt = photo.alt;
  $("#photo-dialog-caption").textContent = photo.caption;
}

function openPhoto(index) {
  photoIndex = (index + place.gallery.length) % place.gallery.length;
  refreshPhoto();
  showDialog($("#photo-dialog"));
  const image = $("#photo-dialog-image");
  if (!reducedMotion.matches) {
    gsap.fromTo(image,
      { autoAlpha: 0, scale: 1.025 },
      { autoAlpha: 1, scale: 1, duration: 0.32, ease: "power3.out", clearProps: "opacity,visibility,transform" }
    );
  }
}

function closePhoto() {
  if ($("#photo-dialog").open) $("#photo-dialog").close();
}

function sharePage() {
  const data = { title:`${place.title} — LENTO`, text:place.tagline, url:window.location.href };
  if (navigator.share) {
    navigator.share(data).catch(error => {
      if (error?.name !== "AbortError") showToast("This guide could not be shared right now.");
    });
  } else if (navigator.clipboard?.writeText) {
    navigator.clipboard.writeText(data.url).then(() => showToast("Place link copied to your clipboard."))
      .catch(() => showToast("This browser could not copy the place link."));
  } else showToast("Copy the address bar to share this place.");
}

const arrival = $("#place-arrival");
const departure = $("#place-departure");
arrival.value = dateAfter(21);
departure.value = dateAfter(23);
arrival.min = dateAfter(0);
departure.min = arrival.value;

arrival.addEventListener("change", () => {
  departure.min = arrival.value;
  if (departure.value && departure.value <= arrival.value) departure.value = "";
});

$("#place-plan-form").addEventListener("submit", event => {
  event.preventDefault();
  if (!arrival.value || !departure.value || departure.value <= arrival.value) {
    $("#place-plan-feedback").textContent = "Choose a leaving date after your arrival to sketch a little plan.";
    departure.focus();
    return;
  }
  const nights = Math.max(1, Math.round((new Date(`${departure.value}T12:00:00`) - new Date(`${arrival.value}T12:00:00`)) / 86400000));
  const guests = Number($("#place-guests").value || 2);
  plan = { stayId:place.id, arrival:arrival.value, departure:departure.value, nights, guests, total:place.rate * nights };
  $("#place-plan-dates").textContent = `${formatDate(arrival.value)} to ${formatDate(departure.value)} · ${nights} ${nights === 1 ? "night" : "nights"}`;
  $("#place-plan-party").textContent = `${guests} ${guests === 1 ? "guest" : "guests"}`;
  $("#place-plan-total").textContent = `€${plan.total.toLocaleString()}`;
  $("#place-plan-result").hidden = false;
  $("#save-place-plan").disabled = false;
  if (!reducedMotion.matches) {
    gsap.fromTo("#place-plan-result",
      { autoAlpha: 0, y: 14 },
      { autoAlpha: 1, y: 0, duration: 0.42, ease: "power3.out", clearProps: "opacity,visibility,transform" }
    );
  }
  $("#place-plan-feedback").textContent = "Your sample plan is ready. Nothing is reserved or charged.";
});

document.addEventListener("click", event => {
  const photoButton = event.target.closest("[data-place-photo]");
  if (photoButton) openPhoto(Number(photoButton.dataset.placePhoto));

  const action = event.target.closest("[data-action]");
  if (!action) return;
  switch (action.dataset.action) {
    case "save-place": {
      const wasSaved = saved.has(place.id);
      if (wasSaved) saved.delete(place.id); else saved.add(place.id);
      try { localStorage.setItem(savedKey, JSON.stringify([...saved])); } catch {}
      updateSaved();
      showToast(wasSaved ? `${place.title} removed from your pocket map.` : `${place.title} tucked into your pocket map.`);
      break;
    }
    case "open-saved": openSaved(); break;
    case "remove-saved": {
      saved.delete(action.dataset.removeSaved);
      try { localStorage.setItem(savedKey, JSON.stringify([...saved])); } catch {}
      updateSaved();
      openSaved();
      break;
    }
    case "close-page-dialog": if ($("#page-saved-dialog").open) $("#page-saved-dialog").close(); break;
    case "close-photo": closePhoto(); break;
    case "previous-photo": openPhoto(photoIndex - 1); break;
    case "next-photo": openPhoto(photoIndex + 1); break;
    case "share-place": sharePage(); break;
    case "toggle-theme": {
      const night = document.documentElement.dataset.theme !== "night";
      document.documentElement.dataset.theme = night ? "night" : "day";
      action.setAttribute("aria-pressed", String(night));
      action.setAttribute("aria-label", night ? "Switch to day mode" : "Switch to night mode");
      try { localStorage.setItem("lento.theme.v1", night ? "night" : "day"); } catch {}
      break;
    }
    case "save-plan": {
      if (!plan) return;
      try { localStorage.setItem(planKey, JSON.stringify(plan)); } catch {}
      if (!saved.has(place.id)) saved.add(place.id);
      try { localStorage.setItem(savedKey, JSON.stringify([...saved])); } catch {}
      updateSaved();
      action.disabled = true;
      action.querySelector("span").textContent = "Plan kept in your pocket map";
      showToast("Your little plan is saved in this browser.");
      break;
    }
  }

});

$("#photo-dialog").addEventListener("click", event => {
  if (event.target === $("#photo-dialog")) closePhoto();
});

document.addEventListener("keydown", event => {
  if (!$("#photo-dialog").open) return;
  if (event.key === "ArrowRight") openPhoto(photoIndex + 1);
  if (event.key === "ArrowLeft") openPhoto(photoIndex - 1);
});

const savedTheme = (() => { try { return localStorage.getItem("lento.theme.v1"); } catch { return null; } })();
if (savedTheme === "night") {
  document.documentElement.dataset.theme = "night";
  const themeToggle = $('[data-action="toggle-theme"]');
  themeToggle?.setAttribute("aria-pressed", "true");
  themeToggle?.setAttribute("aria-label", "Switch to day mode");
}
updateSaved();

const revealTargets = document.querySelectorAll(".place-reveal");
if (reducedMotion.matches || !("IntersectionObserver" in window)) {
  revealTargets.forEach(item => item.classList.add("is-visible"));
} else {
  const revealObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold:.12, rootMargin:"0px 0px -40px 0px" });
  revealTargets.forEach(item => revealObserver.observe(item));
}

function updateProgress() {
  frame = 0;
  const maximum = document.documentElement.scrollHeight - window.innerHeight;
  const value = maximum > 0 ? window.scrollY / maximum : 0;
  $("#reading-progress-fill").style.transform = `scaleX(${value})`;
  $(".site-header")?.classList.toggle("is-scrolled", window.scrollY > 70);
}
window.addEventListener("scroll", () => {
  if (!frame) frame = requestAnimationFrame(updateProgress);
}, { passive:true });
updateProgress();
initPlaceMotion();
