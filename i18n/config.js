/**
 * Locale-configuratie (next-intl / App Router-achtig).
 * NL is standaard zonder prefix; EN leeft onder /en met Engelse slugs.
 */

export const defaultLocale = "nl";

/** Locales die ondersteund worden */
export const locales = ["nl", "en"];

/**
 * 'as-needed': NL zonder prefix (/), EN onder /en
 * Zelfde strategie als next-intl localePrefix: 'as-needed'
 */
export const localePrefix = "as-needed";

/** Language switcher zichtbaar in header (desktop + mobiel) */
export const languageSwitcherEnabled = true;

/**
 * EN-content is live: hreflang, switcher-links en /en-routes actief.
 */
export const englishLocaleLive = true;

export const localeLabels = {
  nl: "NL",
  en: "EN",
};

export const htmlLang = {
  nl: "nl",
  en: "en",
};

/** BCP47 hreflang-codes */
export const hreflangCode = {
  nl: "nl-NL",
  en: "en",
};

export const ogLocale = {
  nl: "nl_NL",
  en: "en_US",
};

export const siteUrl = "https://axaweb.nl";
export const siteName = "AxaWeb";

/** Één professionele social preview voor alle pagina's (tenzij override) */
export const defaultOgImage = `${siteUrl}/images/og-axaweb.jpg`;
export const defaultOgImageAlt = "AxaWeb: websites voor ondernemers";
export const defaultOgImageWidth = 1200;
export const defaultOgImageHeight = 630;

export const organizationEmail = "info@axaweb.nl";

/**
 * Logische route-id → pad per locale.
 * NL behoudt bestaande slugs; EN gebruikt natuurlijke Engelse slugs.
 */
export const routePaths = {
  home: { nl: "/", en: "/" },
  pakketten: { nl: "/pakketten", en: "/packages" },
  projecten: { nl: "/projecten", en: "/projects" },
  offerte: { nl: "/offerte", en: "/quote" },
  overOns: { nl: "/over-ons", en: "/about" },
  contact: { nl: "/contact", en: "/contact" },
  privacy: { nl: "/privacy", en: "/privacy" },
  cookies: { nl: "/cookies", en: "/cookies" },
  terms: { nl: "/algemene-voorwaarden", en: "/terms" },
  disclaimer: { nl: "/disclaimer", en: "/disclaimer" },
};

/**
 * Pagina's die bij de redesign zijn opgegaan in andere pagina's.
 * vercel.json stuurt deze permanent (301) door; zie ook scripts/test-seo.js.
 */
export const retiredRoutes = [
  { from: "/diensten", to: "/pakketten" },
  { from: "/websites", to: "/pakketten" },
  { from: "/webshops", to: "/pakketten" },
  { from: "/hosting", to: "/pakketten" },
  { from: "/onderhoud", to: "/pakketten" },
  { from: "/en/services", to: "/en/packages" },
  { from: "/en/websites", to: "/en/packages" },
  { from: "/en/webshops", to: "/en/packages" },
  { from: "/en/hosting", to: "/en/packages" },
  { from: "/en/maintenance", to: "/en/packages" },
];

export function isLocale(value) {
  return locales.includes(value);
}
