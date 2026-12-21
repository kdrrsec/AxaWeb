import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { pricing, formatEuro, priceLabels } from "../data/pricing.js";
import * as nlSite from "../content/nl/site.js";
import * as enSite from "../content/en/site.js";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");

/* ---------- Centrale prijzen ---------- */

assert.equal(pricing.subscription.monthlyFrom, 22.5, "Website abonnement: vanaf €22,50 per maand");
assert.equal(pricing.custom.oneTimeFrom, 499, "Website op maat: vanaf €499 eenmalig");
assert.equal(pricing.hostingMaintenance.monthly, 70, "Hosting en onderhoud: €70 per maand");
assert.equal(pricing.vatRate, 21);
assert.equal(pricing.pricesExcludeVat, true);

/* ---------- Notatie ---------- */

assert.equal(formatEuro(22.5), "€22,50");
assert.equal(formatEuro(22.5, "en"), "€22.50");
assert.equal(formatEuro(499), "€499");
assert.equal(formatEuro(1595), "€1.595");
assert.equal(formatEuro(1595, "en"), "€1,595");
assert.deepEqual(priceLabels("nl"), {
  subscriptionMonthly: "€22,50",
  customOneTime: "€499",
  hostingMonthly: "€70",
  vatRate: "21%",
});

/* ---------- Content gebruikt de config, niet eigen bedragen ---------- */

for (const [locale, site] of Object.entries({ nl: nlSite, en: enSite })) {
  const labels = priceLabels(locale);
  const [subscription, custom] = site.offers.items;
  assert.equal(site.offers.items.length, 2, `${locale}: precies twee opties`);
  assert.equal(subscription.id, "abonnement");
  assert.equal(custom.id, "op-maat");
  assert.equal(subscription.price, labels.subscriptionMonthly);
  assert.equal(custom.price, labels.customOneTime);
  assert.equal(custom.extra.price, labels.hostingMonthly, `${locale}: hosting apart van de ontwikkelprijs`);
  assert.equal(site.home.hero.price, labels.subscriptionMonthly);
}

/* Geen hardcoded bedragen in content- en berichtbestanden */
const sources = [
  ...["nl", "en"].map((locale) => `content/${locale}/site.js`),
  ...["nl", "en"].flatMap((locale) =>
    readdirSync(join(root, "messages", locale)).map((file) => `messages/${locale}/${file}`)
  ),
];
for (const file of sources) {
  const text = readFileSync(join(root, file), "utf8");
  assert.ok(!/€\s?\d/.test(text), `${file}: bedrag hoort in data/pricing.js`);
}

/* Oude prijsmodellen zijn verdwenen */
const pricingSource = readFileSync(join(root, "data/pricing.js"), "utf8");
for (const old of ["waas", "oneTime", "maintenance", "industries", "terms"]) {
  assert.ok(!new RegExp(`\\b${old}\\b`).test(pricingSource), `Oude prijslogica "${old}" staat nog in data/pricing.js`);
}

console.log("Pricing config tests passed.");
