import { initHeader } from "./modules/header.js";
import { initContactForm } from "./modules/form.js";
import { initQuote } from "./modules/quote.js";
import { initPricing } from "./modules/pricing.js";
import { initAccordions } from "./modules/accordion.js";
import { initAnimations } from "./modules/animations.js";
import { initLanguageSwitcher } from "./modules/language-switcher.js";
import { initCookieConsent } from "./modules/cookie-consent.js";
import { initAnalytics } from "./modules/analytics.js";
import { initTracking } from "./modules/tracking.js";

function initYear() {
  const year = document.querySelector("[data-year]");
  if (year) year.textContent = String(new Date().getFullYear());
}

function initMobileLinkDelay() {
  document.querySelectorAll(".mobile-nav a").forEach((link, index) => {
    link.style.setProperty("--i", String(index));
  });
}

function init() {
  initHeader();
  initLanguageSwitcher();
  initPricing();
  initAccordions();
  initQuote();
  initContactForm();
  initAnimations();
  initYear();
  initMobileLinkDelay();
  initCookieConsent();
  initAnalytics();
  initTracking();
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", init);
} else {
  init();
}
