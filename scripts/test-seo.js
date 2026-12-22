import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { getSitemapEntries, hreflangLinks, canonicalUrl } from "../i18n/seo.js";
import { retiredRoutes } from "../i18n/config.js";
import { priceLabels } from "../data/pricing.js";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");

for (const locale of ["nl", "en"]) {
  const seo = JSON.parse(readFileSync(join(root, `messages/${locale}/seo.json`), "utf8"));
  const labels = priceLabels(locale);
  for (const [key, meta] of Object.entries(seo.pages)) {
    const description = meta.description.replace(/\{(\w+)\}/g, (_, name) => labels[name] ?? "");
    assert.ok(meta.title?.length > 10, `Missing title for ${locale}/${key}`);
    assert.ok(description.length >= 120, `Description too short for ${locale}/${key}: ${description.length}`);
    assert.ok(description.length <= 165, `Description too long for ${locale}/${key}: ${description.length}`);
  }
}

const links = hreflangLinks("/pakketten");
assert.equal(links[0].hreflang, "nl-NL");
assert.equal(links.at(-1).hreflang, "x-default");
assert.equal(canonicalUrl("/"), "https://axaweb.nl/");
assert.equal(canonicalUrl("/pakketten", "en"), "https://axaweb.nl/en/packages");

const entries = getSitemapEntries({ lastmod: "2026-12-21" });
assert.ok(entries.some((e) => e.path === "/"));
assert.ok(entries.some((e) => e.path === "/projecten/bandendepot"));
assert.ok(entries.every((e) => e.lastmod));
assert.ok(!entries.some((e) => e.path.includes(".html")));
for (const { from } of retiredRoutes.filter((route) => !route.from.startsWith("/en/"))) {
  assert.ok(!entries.some((e) => e.path === from), `Opgeheven pagina ${from} staat nog in de sitemap`);
}

/* Opgeheven pagina's: 301 in vercel.json en geen los HTML-bestand meer */
const vercel = JSON.parse(readFileSync(join(root, "vercel.json"), "utf8"));
for (const { from, to } of retiredRoutes) {
  const redirect = vercel.redirects.find((r) => r.source === from);
  assert.ok(redirect, `Redirect ontbreekt voor ${from}`);
  assert.equal(redirect.destination, to);
  assert.equal(redirect.permanent, true);
  assert.ok(!existsSync(join(root, `${from.replace(/^\//, "")}.html`)), `${from}.html bestaat nog`);
}

const robots = readFileSync(join(root, "robots.txt"), "utf8");
assert.match(robots, /Allow:\s*\//);
assert.match(robots, /Sitemap:\s*https:\/\/axaweb\.nl\/sitemap\.xml/);
assert.match(robots, /Disallow:\s*\/api\//);

const sitemap = readFileSync(join(root, "sitemap.xml"), "utf8");
assert.match(sitemap, /<lastmod>/);
for (const page of ["privacy", "cookies", "disclaimer", "algemene-voorwaarden", "pakketten", "contact"]) {
  assert.match(sitemap, new RegExp(`https://axaweb\\.nl/${page}<`));
}

const home = readFileSync(join(root, "index.html"), "utf8");
assert.match(home, /application\/ld\+json/);
assert.match(home, /ProfessionalService/);
assert.match(home, /hreflang="nl-NL"/);
assert.match(home, new RegExp(priceLabels("nl").subscriptionMonthly.replace(".", "\\.")));

const prices = readFileSync(join(root, "pakketten.html"), "utf8");
assert.match(prices, /BreadcrumbList/);
assert.match(prices, /FAQPage/);
assert.match(prices, /"@type": "Service"/);
for (const amount of ["24.95", "34.95", "49.95", "34.95", "44.95", "59.95", "295", "495", "795"]) {
  assert.match(prices, new RegExp(`"price": ${amount.replace(".", "\\.")}\\b`), `JSON-LD price ${amount}`);
}
assert.doesNotMatch(prices, /"price": (22\.5|499)\b/, "Geen oude prijzen in JSON-LD");

const contact = readFileSync(join(root, "contact.html"), "utf8");
assert.match(contact, /ContactPage/);

/* Nieuwe fonts, geen Google Fonts of oude lettertypen meer */
for (const file of ["index.html", "contact.html", "privacy.html", "en/index.html"]) {
  const html = readFileSync(join(root, file), "utf8");
  assert.match(html, /\/fonts\/ClashGrotesk-Variable\.woff2/, `${file}: preload Clash Grotesk`);
  assert.match(html, /\/fonts\/Switzer-Variable\.woff2/, `${file}: preload Switzer`);
  assert.ok(!/fonts\.googleapis|fonts\.gstatic|Manrope|["']Inter["']|Poppins|Montserrat/.test(html), `${file}: oude fontverwijzing`);
}

console.log("SEO tests passed.");
