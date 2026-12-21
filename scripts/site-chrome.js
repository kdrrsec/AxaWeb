/*
 * Gedeelde schil van iedere pagina: <head>, header, footer en scripts.
 * Gebruikt door generate-pages.js en generate-legal-pages.js.
 */
import { getMessages, createTranslator } from "../i18n/dictionary.js";
import { languageSwitcherEnabled, englishLocaleLive } from "../i18n/config.js";
import { localizedPath } from "../i18n/routing.js";
import { localeMeta, canonicalUrl, renderHreflangLinks, renderSocialMeta, renderJsonLdScript } from "../i18n/seo.js";
import { publicEnv } from "../js/config/public-env.js";
import { priceLabels } from "../data/pricing.js";
import * as nlSite from "../content/nl/site.js";
import * as enSite from "../content/en/site.js";

const siteContent = { nl: nlSite, en: enSite };

export const fontPreloads = ["/fonts/ClashGrotesk-Variable.woff2", "/fonts/Switzer-Variable.woff2"];

export function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

/* ---------- Knoppen (zie css/components/buttons.css) ---------- */

/** Lucide-iconen (ISC-licentie), inline zodat er geen extra verzoek nodig is. */
const lucidePaths = {
  "arrow-right": '<path d="M5 12h14"/><path d="m12 5 7 7-7 7"/>',
  "arrow-up-right": '<path d="M7 7h10v10"/><path d="M7 17 17 7"/>',
};

export function lucide(name, className = "") {
  return `<svg class="lucide lucide-${name}${className ? ` ${className}` : ""}" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${lucidePaths[name]}</svg>`;
}

function toneClass(tone) {
  return tone ? ` btn--on-${tone}` : "";
}

/**
 * Primaire knop: effen vlak met rand en een harde, verschoven schaduw.
 * Alleen de verzendknop krijgt een icoon (het vliegtuigje), via iconHtml.
 * @param {{ href?: string, label: string, tone?: "dark"|"blue", size?: "sm", className?: string,
 *   type?: "button"|"submit", attrs?: string, iconHtml?: string }} options
 */
export function ctaButton({ href, label, tone, size, className = "", type, attrs = "", iconHtml }) {
  const classes = `btn btn--primary${toneClass(tone)}${size === "sm" ? " btn--sm" : ""}${className ? ` ${className}` : ""}`;
  const icon = iconHtml ? `<span class="btn__icon" aria-hidden="true">${iconHtml}</span>` : "";
  const inner = `${icon}<span class="btn__label"${type === "submit" ? " data-submit-label" : ""}>${escapeHtml(label)}</span>`;
  return href
    ? `<a class="${classes}" href="${href}"${attrs ? ` ${attrs}` : ""}>${inner}</a>`
    : `<button type="${type || "button"}" class="${classes}"${attrs ? ` ${attrs}` : ""}>${inner}</button>`;
}

/** Secundaire knop: omlijnd, zonder icoon. */
export function secondaryButton({ href, label, tone, className = "", attrs = "" }) {
  const classes = `btn btn--secondary${toneClass(tone)}${className ? ` ${className}` : ""}`;
  return href
    ? `<a class="${classes}" href="${href}"${attrs ? ` ${attrs}` : ""}>${escapeHtml(label)}</a>`
    : `<button type="button" class="${classes}"${attrs ? ` ${attrs}` : ""}>${escapeHtml(label)}</button>`;
}

/** Tertiaire link: tekst met aantrekkende lijn. Externe links krijgen ArrowUpRight. */
export function textLink({ href, label, tone, external = false, className = "", attrs = "" }) {
  const classes = `text-link${tone ? ` text-link--on-${tone}` : ""}${className ? ` ${className}` : ""}`;
  const ext = external ? ' target="_blank" rel="noopener noreferrer"' : "";
  return `<a class="${classes}" href="${href}"${ext}${attrs ? ` ${attrs}` : ""}>${escapeHtml(label)}${external ? lucide("arrow-up-right") : ""}</a>`;
}

const LOGO = `<img src="/logo.png?v=5" srcset="/logo.png?v=5 1x, /logo@2x.png?v=5 2x" alt="AxaWeb" width="320" height="59" decoding="async" />`;

export function createChrome(locale) {
  const messages = getMessages(locale);
  const t = createTranslator(messages, "common");
  const tf = createTranslator(messages, "form");
  const content = siteContent[locale] || nlSite;
  const prices = priceLabels(locale);

  /** Lokaliseert interne links en laat ?query en #hash intact. */
  function pathFor(href) {
    if (!href) return localizedPath("/", locale);
    if (/^(#|mailto:|tel:|https?:)/.test(href)) return href;
    const match = href.match(/^([^?#]*)(.*)$/);
    const base = match[1] || "/";
    return `${localizedPath(base, locale)}${match[2]}`;
  }

  /** Vult {subscriptionMonthly}-achtige placeholders uit de prijsconfig. */
  function withPrices(text = "") {
    return String(text).replace(/\{(\w+)\}/g, (all, key) => prices[key] ?? all);
  }

  function seoFor(pageKey) {
    const meta = messages.seo?.pages?.[pageKey];
    if (!meta) throw new Error(`Geen SEO-tekst voor pagina "${pageKey}" (${locale})`);
    return { title: withPrices(meta.title), description: withPrices(meta.description) };
  }

  function languageSwitcher(pathname) {
    if (!languageSwitcherEnabled) return "";
    const link = (code) => {
      const current = locale === code ? ' aria-current="true"' : "";
      const disabled = code === "en" && !englishLocaleLive ? ' aria-disabled="true"' : "";
      return `<a href="${localizedPath(pathname, code)}" data-locale="${code}" hreflang="${code}"${current}${disabled}>${escapeHtml(t(`languageSwitcher.${code}`))}</a>`;
    };
    return `<nav class="lang-switch" data-language-switcher data-enabled="true" aria-label="${escapeHtml(t("languageSwitcher.ariaLabel"))}">${link("nl")}<span aria-hidden="true">/</span>${link("en")}</nav>`;
  }

  function navLinks(navKey) {
    return content.nav
      .map((item) => {
        const current = item.key === navKey ? ' aria-current="page"' : "";
        return `<a href="${pathFor(item.href)}"${current}>${escapeHtml(t(`nav.${item.key}`))}</a>`;
      })
      .join("");
  }

  function header(navKey, pathname) {
    return `<header class="site-header" data-header>
    <div class="container site-header__inner">
      <a class="site-header__logo" href="${pathFor("/")}" aria-label="${escapeHtml(t("nav.homeAria"))}">${LOGO}</a>
      <nav class="site-nav" aria-label="${escapeHtml(t("nav.ariaLabel"))}">${navLinks(navKey)}</nav>
      <div class="site-header__actions">
        ${languageSwitcher(pathname)}
        ${ctaButton({ href: pathFor("/offerte"), label: t("cta.requestQuote"), tone: "dark", size: "sm", className: "site-header__cta" })}
        <button class="menu-toggle" type="button" data-menu-toggle aria-expanded="false" aria-controls="mobile-nav" aria-label="${escapeHtml(t("nav.menuOpen"))}">
          <span class="menu-toggle__bars" aria-hidden="true"></span>
        </button>
      </div>
    </div>
    <nav class="mobile-nav" id="mobile-nav" data-mobile-nav aria-label="${escapeHtml(t("nav.mobileAriaLabel"))}" hidden>
      <div class="mobile-nav__links">${navLinks(navKey)}</div>
      ${ctaButton({ href: pathFor("/offerte"), label: t("cta.requestQuote") })}
    </nav>
  </header>`;
  }

  function footer() {
    const legal = [
      ["/privacy", "footer.privacy"],
      ["/cookies", "footer.cookiePolicy"],
      ["/algemene-voorwaarden", "footer.terms"],
      ["/disclaimer", "footer.disclaimer"],
    ]
      .map(([href, key]) => `<a href="${pathFor(href)}">${escapeHtml(t(key))}</a>`)
      .join("");

    return `<footer class="site-footer">
    <div class="container">
      <div class="site-footer__top">
        <div class="site-footer__brand">
          <a href="${pathFor("/")}" aria-label="${escapeHtml(t("nav.homeAria"))}">${LOGO.replace('decoding="async"', 'loading="lazy" decoding="async"')}</a>
          <p>${escapeHtml(t("footer.note"))}</p>
        </div>
        <nav class="site-footer__nav" aria-label="${escapeHtml(t("footer.navTitle"))}">${navLinks()}</nav>
        <div class="site-footer__contact">
          <p class="site-footer__label">${escapeHtml(t("footer.contactTitle"))}</p>
          <a class="site-footer__email" href="mailto:info@axaweb.nl">info@axaweb.nl</a>
        </div>
      </div>
      <div class="site-footer__bottom">
        <p>© <span data-year>${new Date().getFullYear()}</span> AxaWeb. ${escapeHtml(t("footer.rights"))} ${escapeHtml(t("footer.vatNote"))}</p>
        <nav class="site-footer__legal" aria-label="${escapeHtml(t("footer.legalTitle"))}">${legal}<button type="button" class="site-footer__text-btn" data-open-cookie-settings>${escapeHtml(t("footer.cookieSettings"))}</button></nav>
      </div>
    </div>
  </footer>`;
  }

  function clientMessages() {
    const payload = { locale, common: messages.common, form: messages.form, cookies: messages.cookies };
    return `<script type="application/json" id="i18n-messages">${JSON.stringify(payload).replace(/</g, "\\u003c")}</script>`;
  }

  /**
   * Volledige HTML-pagina.
   * @param {{ title: string, description: string, pathname: string, navKey?: string, pageId: string,
   *   main: string, jsonLd?: string, ogImage?: string, ogImageAlt?: string, ogType?: string,
   *   robots?: string, canonical?: string, preloadImages?: string[] }} page
   */
  function renderDocument(page) {
    const meta = localeMeta(locale);
    const canonical = page.canonical || canonicalUrl(page.pathname, locale);
    const verification = publicEnv.GOOGLE_SITE_VERIFICATION
      ? `<meta name="google-site-verification" content="${escapeHtml(publicEnv.GOOGLE_SITE_VERIFICATION)}" />`
      : "";
    const fontLinks = fontPreloads
      .map((href) => `<link rel="preload" href="${href}" as="font" type="font/woff2" crossorigin />`)
      .join("\n  ");
    const imageLinks = (page.preloadImages || [])
      .map((href) => `<link rel="preload" href="${href}" as="image" type="image/webp" fetchpriority="high" />`)
      .join("\n  ");

    return `<!DOCTYPE html>
<html lang="${meta.htmlLang}" data-locale="${locale}">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover" />
  <title>${escapeHtml(page.title)}</title>
  <meta name="description" content="${escapeHtml(page.description)}" />
  <meta name="robots" content="${escapeHtml(page.robots || "index, follow")}" />
  ${verification}
  <link rel="canonical" href="${canonical}" />
  ${renderHreflangLinks(page.pathname)}

  ${renderSocialMeta({
    title: page.title,
    description: page.description,
    canonical,
    ogImage: page.ogImage,
    ogImageAlt: page.ogImageAlt || messages.seo?.defaultOgImageAlt,
    ogType: page.ogType || "website",
    locale,
  })}

  ${fontLinks}
  ${imageLinks}
  <link rel="stylesheet" href="/css/main.css" />
  <script src="/js/consent-default.js" defer></script>
  <script>
    window.va = window.va || function () { (window.vaq = window.vaq || []).push(arguments); };
  </script>
  <script defer src="/_vercel/insights/script.js"></script>
  ${page.jsonLd ? renderJsonLdScript(page.jsonLd) : ""}
  ${clientMessages()}
</head>
<body data-page="${escapeHtml(page.pageId)}">
  <a class="skip-link" href="#main">${escapeHtml(t("skipToContent"))}</a>
  ${header(page.navKey, page.pathname)}

  <main id="main">
${page.main}
  </main>

  ${footer()}

  <script type="module" src="/js/page-main.js"></script>
</body>
</html>
`;
  }

  return { locale, messages, t, tf, content, prices, pathFor, withPrices, seoFor, renderDocument };
}
