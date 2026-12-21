/**
 * Genereert privacy, voorwaarden, cookiebeleid en disclaimer (NL + EN).
 */
import { writeFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { getMessages } from "../i18n/dictionary.js";
import { defaultLocale, englishLocaleLive, hreflangCode, locales } from "../i18n/config.js";
import { localizedPath } from "../i18n/routing.js";
import { canonicalUrl, buildOrganizationNode, buildBreadcrumbList, buildJsonLdGraph } from "../i18n/seo.js";
import { createChrome, escapeHtml } from "./site-chrome.js";
import { privacyDoc as nlPrivacy } from "../content/nl/legal/privacy.js";
import { termsDoc as nlTerms } from "../content/nl/legal/terms.js";
import { cookiesDoc as nlCookies } from "../content/nl/legal/cookies.js";
import { disclaimerDoc as nlDisclaimer } from "../content/nl/legal/disclaimer.js";
import { privacyDoc as enPrivacy } from "../content/en/legal/privacy.js";
import { termsDoc as enTerms } from "../content/en/legal/terms.js";
import { cookiesDoc as enCookies } from "../content/en/legal/cookies.js";
import { disclaimerDoc as enDisclaimer } from "../content/en/legal/disclaimer.js";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");

const catalogs = {
  nl: {
    privacy: nlPrivacy,
    terms: nlTerms,
    cookies: nlCookies,
    disclaimer: nlDisclaimer,
  },
  en: {
    privacy: enPrivacy,
    terms: enTerms,
    cookies: enCookies,
    disclaimer: enDisclaimer,
  },
};


function renderBlocks(blocks = []) {
  return blocks
    .map((block) => {
      if (!block || !block.type) return "";
      if (block.type === "p") {
        if (block.html) return `<p>${block.html}</p>`;
        return `<p>${escapeHtml(block.text || "")}</p>`;
      }
      if (block.type === "h3") {
        return `<h3>${escapeHtml(block.text || "")}</h3>`;
      }
      if (block.type === "ul" || block.type === "ol") {
        const tag = block.type;
        const items = (block.items || [])
          .map((item) => {
            if (typeof item === "object" && item?.html) return `<li>${item.html}</li>`;
            return `<li>${escapeHtml(item)}</li>`;
          })
          .join("\n        ");
        return `<${tag}>\n        ${items}\n      </${tag}>`;
      }
      if (block.type === "html") {
        return block.html || "";
      }
      return "";
    })
    .filter(Boolean)
    .join("\n      ");
}

function renderSections(sections = []) {
  return sections
    .map((section) => {
      const idAttr = section.id ? ` id="${escapeHtml(section.id)}"` : "";
      const title = `<h2${idAttr}>${escapeHtml(section.title)}</h2>`;
      const body = renderBlocks(section.blocks || []);
      return `${title}\n      ${body}`;
    })
    .join("\n\n      ");
}

function renderRelated(related = [], t, locale) {
  if (!related.length) return "";
  const links = related
    .map((item) => {
      const href = localizedPath(item.href, locale);
      return `<li><a href="${escapeHtml(href)}">${escapeHtml(item.label)}</a></li>`;
    })
    .join("\n        ");
  return `
      <div class="legal__related">
        <h2>${escapeHtml(t("legal.relatedTitle"))}</h2>
        <ul>
        ${links}
        </ul>
      </div>`;
}

function jsonLdForDoc(doc, messages, locale) {
  const pageUrl = canonicalUrl(doc.path, locale);
  const org = buildOrganizationNode(messages.seo || {}, locale);
  const breadcrumb = buildBreadcrumbList(
    [
      { label: "Home", href: localizedPath("/", locale) },
      { label: doc.h1, href: localizedPath(doc.path, locale) },
    ],
    localizedPath(doc.path, locale)
  );
  const webPage = {
    "@type": "WebPage",
    "@id": `${pageUrl}#webpage`,
    url: pageUrl,
    name: doc.title,
    description: doc.description,
    inLanguage: hreflangCode[locale] || locale,
    isPartOf: { "@id": "https://axaweb.nl/#website" },
    about: { "@id": "https://axaweb.nl/#organization" },
    dateModified: doc.dateIso || undefined,
  };
  return buildJsonLdGraph([org, webPage, breadcrumb]);
}

function renderLegalPage(doc, locale) {
  const chrome = createChrome(locale);
  const { t } = chrome;
  const updatedPrefix = locale === "en" ? "Last updated:" : "Laatst bijgewerkt:";

  const cookieSettingsBlock =
    doc.showCookieSettingsButton === true
      ? `<p class="legal__actions"><button type="button" class="btn btn--secondary" data-open-cookie-settings>${escapeHtml(t("footer.cookieSettings"))}</button></p>`
      : "";

  const related = renderRelated(doc.related || [], t, locale);

  const main = `    <article class="legal">
      <div class="container legal__content">
        <h1 class="legal__title">${escapeHtml(doc.h1)}</h1>
        <p class="legal__meta">${escapeHtml(updatedPrefix)} ${escapeHtml(doc.updatedLabel)}</p>
        ${renderBlocks(doc.intro || [])}
        ${renderSections(doc.sections || [])}
        ${cookieSettingsBlock}
        ${related}
      </div>
    </article>`;

  return chrome.renderDocument({
    title: doc.title,
    description: doc.description,
    pathname: doc.path,
    pageId: doc.pageId,
    main,
    jsonLd: jsonLdForDoc(doc, getMessages(locale), locale),
  });
}

function outputPathForDoc(doc, locale) {
  const filename = doc.filename || `${doc.pageId}.html`;
  if (locale === "en") {
    return join(root, "en", filename);
  }
  return join(root, filename);
}

export function generateLegalPages() {
  const activeLocales = englishLocaleLive ? locales : [defaultLocale];

  for (const locale of activeLocales) {
    const docs = catalogs[locale];
    if (!docs) continue;
    if (locale === "en") mkdirSync(join(root, "en"), { recursive: true });

    for (const doc of Object.values(docs)) {
      if (!doc) continue;
      const html = renderLegalPage(doc, locale);
      const out = outputPathForDoc(doc, locale);
      writeFileSync(out, html, "utf8");
      console.log(`Generated ${locale === "en" ? "en/" : ""}${doc.filename}`);
    }
  }
}

export function generateCookiesPage() {
  generateLegalPages();
}
