import "./style.css";

const $ = (selector, context = document) => context.querySelector(selector);
const $$ = (selector, context = document) => Array.from(context.querySelectorAll(selector));
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/* --------------------------------------------------------------------------
   Header state
   -------------------------------------------------------------------------- */
const header = $("#site-header");
const updateHeader = () => header.classList.toggle("is-stuck", window.scrollY > 12);
updateHeader();
window.addEventListener("scroll", updateHeader, { passive: true });

/* --------------------------------------------------------------------------
   Mobile navigation
   -------------------------------------------------------------------------- */
const navToggle = $("#nav-toggle");
const mobileNav = $("#mobile-nav");

function setMobileNav(open) {
  mobileNav.classList.toggle("is-open", open);
  navToggle.setAttribute("aria-expanded", String(open));
  navToggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
  document.body.classList.toggle("is-locked", open);
}

navToggle.addEventListener("click", () => {
  setMobileNav(!mobileNav.classList.contains("is-open"));
});

$$("#mobile-nav a").forEach((link) => link.addEventListener("click", () => setMobileNav(false)));

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") setMobileNav(false);
});

window.addEventListener("resize", () => {
  if (window.innerWidth > 1040) setMobileNav(false);
});

/* --------------------------------------------------------------------------
   Active navigation link
   -------------------------------------------------------------------------- */
const navLinks = $$(".nav__link");
const sectionMap = new Map();

navLinks.forEach((link) => {
  const section = document.querySelector(link.getAttribute("href"));
  if (section) sectionMap.set(section, link);
});

if ("IntersectionObserver" in window) {
  const spy = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        navLinks.forEach((link) => link.classList.remove("is-active"));
        const active = sectionMap.get(entry.target);
        if (active) active.classList.add("is-active");
      });
    },
    { rootMargin: "-45% 0px -50% 0px", threshold: 0 }
  );

  sectionMap.forEach((_, section) => spy.observe(section));
}

/* --------------------------------------------------------------------------
   Reveal on scroll
   -------------------------------------------------------------------------- */
const revealItems = $$("[data-reveal]");

if (!reduceMotion && "IntersectionObserver" in window) {
  const revealer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-visible");
        revealer.unobserve(entry.target);
      });
    },
    { rootMargin: "0px 0px -8% 0px", threshold: 0.08 }
  );

  revealItems.forEach((item) => revealer.observe(item));
} else {
  revealItems.forEach((item) => item.classList.add("is-visible"));
}

/* --------------------------------------------------------------------------
   Project filter
   -------------------------------------------------------------------------- */
const filterButtons = $$(".filter");
const tiles = $$(".tile");

filterButtons.forEach((button) => {
  button.addEventListener("click", () => {
    const category = button.dataset.filter;
    filterButtons.forEach((b) => b.setAttribute("aria-pressed", String(b === button)));
    tiles.forEach((tile) => {
      tile.hidden = !(category === "all" || tile.dataset.cat === category);
    });
    if (isOpen) closeLightbox();
  });
});

/* --------------------------------------------------------------------------
   Lightbox
   -------------------------------------------------------------------------- */
const lightbox = $("#lightbox");
const stage = $("#lightbox-stage");
const caption = $("#lightbox-caption");
const counter = $("#lightbox-count");
const prevButton = $("#lightbox-prev");
const nextButton = $("#lightbox-next");
const closeButton = $("#lightbox-close");

let items = [];
let index = 0;
let lastFocus = null;
let isOpen = false;
let closeTimer = null;

const visibleTiles = () => tiles.filter((tile) => !tile.hidden);

function buildItems() {
  return visibleTiles().map((tile) => {
    const img = tile.querySelector("img");
    return {
      src: img.getAttribute("src"),
      alt: img.getAttribute("alt") || "",
      title: tile.dataset.title || "Project photo",
      meta: tile.dataset.meta || "",
    };
  });
}

function renderLightbox() {
  const item = items[index];
  if (!item) return;

  const media = document.createElement("div");
  media.className = "lightbox__media";

  const image = document.createElement("img");
  image.src = item.src;
  image.alt = item.alt;

  media.append(image);
  stage.replaceChildren(media);

  caption.textContent = item.meta ? `${item.title} — ${item.meta}` : item.title;
  counter.textContent = `${index + 1} / ${items.length}`;

  const single = items.length < 2;
  prevButton.hidden = single;
  nextButton.hidden = single;
}

function openLightbox(event) {
  const tile = event.currentTarget.closest(".tile");
  if (!tile) return;

  items = buildItems();
  index = Math.max(0, visibleTiles().indexOf(tile));
  if (!items.length) return;

  lastFocus = document.activeElement;
  renderLightbox();

  window.clearTimeout(closeTimer);
  lightbox.hidden = false;
  requestAnimationFrame(() => lightbox.classList.add("is-open"));
  document.body.classList.add("is-locked");
  isOpen = true;
  closeButton.focus();
}

function closeLightbox() {
  if (!isOpen) return;
  isOpen = false;
  lightbox.classList.remove("is-open");
  document.body.classList.remove("is-locked");
  closeTimer = window.setTimeout(() => {
    lightbox.hidden = true;
    stage.replaceChildren();
  }, 240);
  if (lastFocus && typeof lastFocus.focus === "function") lastFocus.focus();
}

function stepLightbox(direction) {
  if (!items.length) return;
  index = (index + direction + items.length) % items.length;
  renderLightbox();
}

$$(".tile__open").forEach((button) => button.addEventListener("click", openLightbox));
closeButton.addEventListener("click", closeLightbox);
prevButton.addEventListener("click", () => stepLightbox(-1));
nextButton.addEventListener("click", () => stepLightbox(1));

lightbox.addEventListener("click", (event) => {
  if (event.target === lightbox || event.target === stage) closeLightbox();
});

document.addEventListener("keydown", (event) => {
  if (!isOpen) return;

  if (event.key === "Escape") {
    closeLightbox();
    return;
  }

  if (event.key === "ArrowRight") {
    stepLightbox(1);
    return;
  }

  if (event.key === "ArrowLeft") {
    stepLightbox(-1);
    return;
  }

  if (event.key === "Tab") {
    const focusable = $$("button, [href]", lightbox).filter((el) => !el.hidden);
    if (!focusable.length) return;
    const first = focusable[0];
    const last = focusable[focusable.length - 1];

    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }
});

/* --------------------------------------------------------------------------
   Contact form
   -------------------------------------------------------------------------- */

/* Set FORM_ENDPOINT to a form service URL (e.g. Formspree, Basin, your own
   handler) to have submissions POST there as JSON. While it is empty the form
   hands the request to the visitor to send by text, call or copy, and says so
   plainly instead of pretending an enquiry was delivered. */
const FORM_ENDPOINT = "";

const form = $("#quote-form");
const status = $("#form-status");

const fields = {
  name: {
    input: $("#name"),
    error: $("#name-error"),
    validate: (value) => (value.trim().length >= 2 ? "" : "Please enter your name."),
  },
  email: {
    input: $("#email"),
    error: $("#email-error"),
    validate: (value) =>
      /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value.trim())
        ? ""
        : "Please enter a valid email address.",
  },
  phone: {
    input: $("#phone"),
    error: $("#phone-error"),
    validate: (value) =>
      !value.trim() || /^[0-9+()\-.\s]{7,}$/.test(value.trim())
        ? ""
        : "Please use digits, spaces and + ( ) - only.",
  },
  message: {
    input: $("#message"),
    error: $("#message-error"),
    validate: (value) =>
      value.trim().length >= 10 ? "" : "Please add a few words about the project.",
  },
};

function setFieldError(field, message) {
  field.error.textContent = message;
  field.error.classList.toggle("is-shown", Boolean(message));
  field.input.setAttribute("aria-invalid", message ? "true" : "false");
}

function clearStatus() {
  status.className = "form-status";
  status.replaceChildren();
}

function buildSummary(values) {
  const lines = [
    "Roofing quote request",
    `Name: ${values.name}`,
    `Email: ${values.email}`,
  ];
  if (values.phone) lines.push(`Phone: ${values.phone}`);
  lines.push("", values.message);
  return lines.join("\n");
}

async function copyText(text) {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch (error) {
    /* fall through to the legacy path */
  }

  try {
    const helper = document.createElement("textarea");
    helper.value = text;
    helper.setAttribute("readonly", "");
    helper.style.position = "fixed";
    helper.style.top = "-1000px";
    helper.style.opacity = "0";
    document.body.append(helper);
    helper.select();
    const copied = document.execCommand("copy");
    helper.remove();
    return copied;
  } catch (error) {
    return false;
  }
}

function makeButton(label, className, href) {
  if (href) {
    const link = document.createElement("a");
    link.className = `btn ${className} btn--sm`;
    link.href = href;
    link.textContent = label;
    return link;
  }

  const button = document.createElement("button");
  button.type = "button";
  button.className = `btn ${className} btn--sm`;
  button.textContent = label;
  return button;
}

function showHandoff(values) {
  const summary = buildSummary(values);

  status.replaceChildren();
  status.className = "form-status is-shown";

  const title = document.createElement("p");
  title.className = "form-status__title";
  title.textContent = "Your request is ready to send";

  const notice = document.createElement("p");
  notice.textContent =
    "This form is not connected to an email service yet, so nothing has been sent automatically. " +
    "Send your details to R.G Roofing using one of the options below.";

  const actions = document.createElement("div");
  actions.className = "form-status__actions";

  const sms = makeButton(
    "Text the details",
    "btn--primary",
    `sms:+17313342975?body=${encodeURIComponent(summary)}`
  );
  const call = makeButton("Call now", "btn--plain", "tel:+17313342975");
  const copy = makeButton("Copy message", "btn--plain");

  copy.addEventListener("click", async () => {
    const copied = await copyText(summary);
    copy.textContent = copied ? "Copied to clipboard" : "Press Ctrl + C to copy";
  });

  actions.append(sms, call, copy);
  status.append(title, notice, actions);
  status.scrollIntoView({ block: "nearest", behavior: reduceMotion ? "auto" : "smooth" });
}

function showResult(titleText, message, isError = false) {
  status.replaceChildren();
  status.className = `form-status is-shown${isError ? " is-error" : ""}`;

  const title = document.createElement("p");
  title.className = "form-status__title";
  title.textContent = titleText;

  const text = document.createElement("p");
  text.textContent = message;

  status.append(title, text);
}

async function sendRequest(values) {
  const submit = form.querySelector("button[type='submit']");
  submit.disabled = true;
  submit.textContent = "Sending…";

  try {
    const response = await fetch(FORM_ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({ ...values, source: "rg-roofing-homepage" }),
    });

    if (!response.ok) throw new Error("Request failed");

    form.reset();
    Object.values(fields).forEach((field) => setFieldError(field, ""));
    showResult(
      "Request sent",
      "Thanks — your enquiry has been sent to R.G Roofing. If it is urgent, call +1 731-334-2975."
    );
  } catch (error) {
    showResult(
      "That didn’t send",
      "Something went wrong sending your request. Please call +1 731-334-2975 instead.",
      true
    );
  } finally {
    submit.disabled = false;
    submit.textContent = "Send quote request";
  }
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  clearStatus();

  const values = {};
  let firstInvalid = null;

  Object.entries(fields).forEach(([key, field]) => {
    const message = field.validate(field.input.value);
    setFieldError(field, message);
    if (message && !firstInvalid) firstInvalid = field.input;
    values[key] = field.input.value.trim();
  });

  if (firstInvalid) {
    firstInvalid.focus();
    return;
  }

  if (FORM_ENDPOINT) {
    sendRequest(values);
  } else {
    showHandoff(values);
  }
});

Object.values(fields).forEach((field) => {
  field.input.addEventListener("input", () => {
    if (field.error.classList.contains("is-shown")) setFieldError(field, "");
  });
});

/* --------------------------------------------------------------------------
   Footer year
   -------------------------------------------------------------------------- */
const year = $("#year");
if (year) year.textContent = String(new Date().getFullYear());
