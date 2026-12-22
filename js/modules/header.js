import { getScrollRoot, getScrollY, onScroll } from "./scroll-root.js";
import { t } from "./i18n.js";

export function initHeader() {
  const header = document.querySelector("[data-header]");
  const toggle = document.querySelector("[data-menu-toggle]");
  const mobileNav = document.querySelector("[data-mobile-nav]");
  if (!header || !toggle || !mobileNav) return;

  const links = mobileNav.querySelectorAll("a");
  const scrollRoot = getScrollRoot();
  const translatedOpen = t("common.nav.menuOpen");
  const translatedClose = t("common.nav.menuClose");
  const labelOpen = translatedOpen === "common.nav.menuOpen" ? "Menu openen" : translatedOpen;
  const labelClose = translatedClose === "common.nav.menuClose" ? "Menu sluiten" : translatedClose;

  /*
   * Scrollvergrendeling die ook op iOS werkt: de body wordt vastgezet op de
   * huidige positie en bij sluiten teruggezet.
   */
  let lockedY = 0;
  const lockScroll = (lock) => {
    if (scrollRoot) {
      scrollRoot.style.overflow = lock ? "hidden" : "";
      return;
    }
    const body = document.body;
    if (lock) {
      lockedY = window.scrollY;
      body.style.position = "fixed";
      body.style.top = `-${lockedY}px`;
      body.style.left = "0";
      body.style.right = "0";
      body.style.width = "100%";
    } else if (body.style.position === "fixed") {
      body.style.position = "";
      body.style.top = "";
      body.style.left = "";
      body.style.right = "";
      body.style.width = "";
      const html = document.documentElement;
      const previous = html.style.scrollBehavior;
      html.style.scrollBehavior = "auto";
      window.scrollTo(0, lockedY);
      html.style.scrollBehavior = previous;
    }
  };

  let isOpen = false;
  let closeTimer = 0;
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const setOpen = (open, { returnFocus = false } = {}) => {
    const changed = open !== isOpen;
    isOpen = open;
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", open ? labelClose : labelOpen);
    window.clearTimeout(closeTimer);
    mobileNav.classList.remove("is-closing");
    if (open) {
      mobileNav.hidden = false;
      mobileNav.classList.add("is-open");
    } else if (changed && !reduceMotion.matches && !mobileNav.hidden) {
      /* Kort uitfaden voordat het menu verdwijnt */
      mobileNav.classList.remove("is-open");
      mobileNav.classList.add("is-closing");
      closeTimer = window.setTimeout(() => {
        mobileNav.classList.remove("is-closing");
        mobileNav.hidden = true;
      }, 220);
    } else {
      mobileNav.classList.remove("is-open");
      mobileNav.hidden = true;
    }
    mobileNav.setAttribute("aria-hidden", String(!open));
    document.body.classList.toggle("nav-open", open);
    if (changed) lockScroll(open);
    if (!open && returnFocus) toggle.focus();
  };

  setOpen(false);

  toggle.addEventListener("click", () => {
    setOpen(!isOpen);
  });

  links.forEach((link) => {
    link.addEventListener("click", () => setOpen(false));
  });

  document.addEventListener("keydown", (event) => {
    if (!isOpen) return;
    if (event.key === "Escape") {
      setOpen(false, { returnFocus: true });
      return;
    }
    /* Focus blijft in de header en het menu: logo, taal, knop, links en CTA */
    if (event.key === "Tab") {
      const focusables = [
        ...header.querySelectorAll(".site-header__logo, .lang-switch a"),
        toggle,
        ...mobileNav.querySelectorAll("a, button"),
      ].filter(
        (el) => !el.hasAttribute("disabled") && el.offsetParent !== null
      );
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      } else if (!focusables.includes(document.activeElement)) {
        event.preventDefault();
        first.focus();
      }
    }
  });

  /* Breder scherm (bijv. tablet gedraaid): menu dicht en pagina weer vrij */
  const desktop = window.matchMedia("(min-width: 960px)");
  const onDesktop = () => desktop.matches && isOpen && setOpen(false);
  if (desktop.addEventListener) desktop.addEventListener("change", onDesktop);
  else desktop.addListener(onDesktop);

  const onScrollChange = () => {
    header.classList.toggle("is-scrolled", getScrollY() > 1);
  };

  onScrollChange();
  onScroll(onScrollChange, { passive: true });
  window.addEventListener("resize", onScrollChange, { passive: true });
}
