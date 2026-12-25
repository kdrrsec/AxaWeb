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
  box: '<path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z"/><path d="m3.3 7 8.7 5 8.7-5"/><path d="M12 22V12"/>',
  "code-xml": '<path d="m18 16 4-4-4-4"/><path d="m6 8-4 4 4 4"/><path d="m14.5 4-5 16"/>',
  "circle-dot": '<circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="1"/>',
  calendar: '<path d="M8 2v4"/><path d="M16 2v4"/><rect width="18" height="18" x="3" y="4" rx="2"/><path d="M3 10h18"/>',
  "layout-dashboard": '<rect width="7" height="9" x="3" y="3" rx="1"/><rect width="7" height="5" x="14" y="3" rx="1"/><rect width="7" height="9" x="14" y="12" rx="1"/><rect width="7" height="5" x="3" y="16" rx="1"/>',
  "chart-line": '<path d="M3 3v16a2 2 0 0 0 2 2h16"/><path d="m19 9-5 5-4-4-3 3"/>',
  "message-square": '<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>',
  target: '<circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/>',
  pencil: '<path d="M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z"/><path d="m15 5 4 4"/>',
  sparkle: '<path d="M9.937 15.5A2 2 0 0 0 8.5 14.063l-6.135-1.582a.5.5 0 0 1 0-.962L8.5 9.936A2 2 0 0 0 9.937 8.5l1.582-6.135a.5.5 0 0 1 .963 0L14.063 8.5A2 2 0 0 0 15.5 9.937l6.135 1.581a.5.5 0 0 1 0 .964L15.5 14.063a2 2 0 0 0-1.437 1.437l-1.582 6.135a.5.5 0 0 1-.963 0z"/>',
};

export function lucide(name, className = "") {
  return `<svg class="lucide lucide-${name}${className ? ` ${className}` : ""}" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${lucidePaths[name]}</svg>`;
}

function toneClass(tone) {
  return tone ? ` btn--on-${tone}` : "";
}

/** Drie pijlen voor de primaire knop (naar Uiverse.io "cold-bat-89" van mobinkakei). */
const ctaArrows = `<svg class="btn__arrows" width="50" height="20" viewBox="0 0 66 43" aria-hidden="true" focusable="false"><g fill="none" fill-rule="evenodd"><path class="btn__arrow btn__arrow--1" d="M40.1543933,3.89485454 L43.9763149,0.139296592 C44.1708311,-0.0518420739 44.4826329,-0.0518571125 44.6771675,0.139262789 L65.6916134,20.7848311 C66.0855801,21.1718824 66.0911863,21.8050225 65.704135,22.1989893 C65.7000188,22.2031791 65.6958657,22.2073326 65.6916762,22.2114492 L44.677098,42.8607841 C44.4825957,43.0519059 44.1708242,43.0519358 43.9762853,42.8608513 L40.1545186,39.1069479 C39.9575152,38.9134427 39.9546793,38.5968729 40.1481845,38.3998695 C40.1502893,38.3977268 40.1524132,38.395603 40.1545562,38.3934985 L56.9937789,21.8567812 C57.1908028,21.6632968 57.193672,21.3467273 57.0001876,21.1497035 C56.9980647,21.1475418 56.9959223,21.1453995 56.9937605,21.1432767 L40.1545208,4.60825197 C39.9574869,4.41477773 39.9546013,4.09820839 40.1480756,3.90117456 C40.1501626,3.89904911 40.1522686,3.89694235 40.1543933,3.89485454 Z"/><path class="btn__arrow btn__arrow--2" d="M20.1543933,3.89485454 L23.9763149,0.139296592 C24.1708311,-0.0518420739 24.4826329,-0.0518571125 24.6771675,0.139262789 L45.6916134,20.7848311 C46.0855801,21.1718824 46.0911863,21.8050225 45.704135,22.1989893 C45.7000188,22.2031791 45.6958657,22.2073326 45.6916762,22.2114492 L24.677098,42.8607841 C24.4825957,43.0519059 24.1708242,43.0519358 23.9762853,42.8608513 L20.1545186,39.1069479 C19.9575152,38.9134427 19.9546793,38.5968729 20.1481845,38.3998695 C20.1502893,38.3977268 20.1524132,38.395603 20.1545562,38.3934985 L36.9937789,21.8567812 C37.1908028,21.6632968 37.193672,21.3467273 37.0001876,21.1497035 C36.9980647,21.1475418 36.9959223,21.1453995 36.9937605,21.1432767 L20.1545208,4.60825197 C19.9574869,4.41477773 19.9546013,4.09820839 20.1480756,3.90117456 C20.1501626,3.89904911 20.1522686,3.89694235 20.1543933,3.89485454 Z"/><path class="btn__arrow btn__arrow--3" d="M0.154393339,3.89485454 L3.97631488,0.139296592 C4.17083111,-0.0518420739 4.48263286,-0.0518571125 4.67716753,0.139262789 L25.6916134,20.7848311 C26.0855801,21.1718824 26.0911863,21.8050225 25.704135,22.1989893 C25.7000188,22.2031791 25.6958657,22.2073326 25.6916762,22.2114492 L4.67709797,42.8607841 C4.48259567,43.0519059 4.17082418,43.0519358 3.97628526,42.8608513 L0.154518591,39.1069479 C-0.0424848215,38.9134427 -0.0453206733,38.5968729 0.148184538,38.3998695 C0.150289256,38.3977268 0.152413239,38.395603 0.154556228,38.3934985 L16.9937789,21.8567812 C17.1908028,21.6632968 17.193672,21.3467273 17.0001876,21.1497035 C16.9980647,21.1475418 16.9959223,21.1453995 16.9937605,21.1432767 L0.15452076,4.60825197 C-0.0425130651,4.41477773 -0.0453986756,4.09820839 0.148075568,3.90117456 C0.150162624,3.89904911 0.152268631,3.89694235 0.154393339,3.89485454 Z"/></g></svg>`;

/**
 * Primaire knop: schuin vlak met harde schaduw en drie pijlen die bij hover
 * inschuiven en oplichten. De verzendknop geeft via iconHtml het vliegtuigje
 * in plaats van de pijlen.
 * @param {{ href?: string, label: string, tone?: "dark"|"blue", size?: "sm", className?: string,
 *   type?: "button"|"submit", attrs?: string, iconHtml?: string }} options
 */
export function ctaButton({ href, label, tone, size, className = "", type, attrs = "", iconHtml }) {
  const classes = `btn btn--primary${toneClass(tone)}${size === "sm" ? " btn--sm" : ""}${className ? ` ${className}` : ""}`;
  const inner = `<span class="btn__label"${type === "submit" ? " data-submit-label" : ""}>${escapeHtml(label)}</span><span class="btn__icon${iconHtml ? " btn__icon--custom" : ""}" aria-hidden="true">${iconHtml || ctaArrows}</span>`;
  return href
    ? `<a class="${classes}" href="${href}"${attrs ? ` ${attrs}` : ""}>${inner}</a>`
    : `<button type="${type || "button"}" class="${classes}"${attrs ? ` ${attrs}` : ""}>${inner}</button>`;
}

/** Secundaire knop: schuin en omlijnd, zonder pijlen. De schaduw komt bij hover. */
export function secondaryButton({ href, label, tone, className = "", attrs = "" }) {
  const classes = `btn btn--secondary btn--slant${toneClass(tone)}${className ? ` ${className}` : ""}`;
  const inner = `<span class="btn__label">${escapeHtml(label)}</span>`;
  return href
    ? `<a class="${classes}" href="${href}"${attrs ? ` ${attrs}` : ""}>${inner}</a>`
    : `<button type="button" class="${classes}"${attrs ? ` ${attrs}` : ""}>${inner}</button>`;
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
          <p class="site-footer__kvk">${escapeHtml(t("footer.kvk"))}</p>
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
