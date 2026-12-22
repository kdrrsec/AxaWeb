import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { pricing, formatEuro, priceLabels, addAmounts } from "../data/pricing.js";
import { pricingView, addonState } from "../content/pricing-view.js";
import * as nlSite from "../content/nl/site.js";
import * as enSite from "../content/en/site.js";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");

/* ---------- Centrale prijzen ---------- */

const plan = (id) => pricing.subscription.plans.find((p) => p.id === id);
assert.deepEqual(
  pricing.subscription.plans.map((p) => [p.id, p.prices["12"], p.prices.monthly]),
  [
    ["start", 24.95, 34.95],
    ["business", 34.95, 44.95],
    ["premium", 49.95, 59.95],
  ],
  "Abonnementen: 12 maanden vast en maandelijks opzegbaar"
);
assert.deepEqual(pricing.subscription.terms, ["12", "monthly"], "Alleen 12 maanden vast en maandelijks opzegbaar");
assert.equal(pricing.subscription.defaultTerm, "12");
assert.equal(pricing.subscription.setupFee, 0);
assert.deepEqual(
  pricing.subscription.plans.map((p) => [p.pages, p.mailboxes, p.booking, p.seo, p.support]),
  [
    [1, 0, false, "basic", "standard"],
    [5, 3, true, "basic", "standard"],
    [10, 8, true, "extended", "priority"],
  ]
);
assert.equal(plan("business").recommended, true);
assert.deepEqual(
  pricing.oneTime.plans.map((p) => [p.id, p.price]),
  [
    ["start", 295],
    ["business", 495],
    ["premium", 795],
  ],
  "Website kopen"
);
assert.deepEqual(pricing.onRequest, ["webshop", "maatwerk", "integraties"]);
assert.deepEqual(
  pricing.extras.map((e) => [e.id, e.price ?? null, e.billing]),
  [
    ["email", 7.5, "oneTime"],
    ["booking", 7.5, "monthly"],
    ["maintenance", 25, "monthly"],
    ["extraPage", 25, "oneTime"],
    ["whatsapp", null, "onRequest"],
  ]
);
assert.deepEqual(
  pricing.hosting.map((h) => [h.id, h.price ?? null, h.billing]),
  [
    ["essential", 89, "yearly"],
    ["business", 179, "yearly"],
    ["managed", null, "onRequest"],
  ],
  "Zelfstandige hostingtarieven ongewijzigd"
);
assert.equal(pricing.vatRate, 21);
assert.equal(pricing.pricesExcludeVat, true);

/* ---------- Berekeningen en notatie ---------- */

assert.equal(addAmounts(24.95, 7.5), 32.45);
assert.equal(addAmounts(34.95, 7.5), 42.45);
assert.equal(pricing.subscription.monthlySurcharge, 10, "Maandelijks opzegbaar: €10 per maand extra");
assert.equal(addAmounts(0.1, 0.2), 0.3);
assert.equal(formatEuro(24.95), "€24,95");
assert.equal(formatEuro(24.95, "en"), "€24.95");
assert.equal(formatEuro(7.5), "€7,50");
assert.equal(formatEuro(295), "€295");
assert.equal(formatEuro(1595), "€1.595");
assert.equal(formatEuro(1595, "en"), "€1,595");
assert.deepEqual(priceLabels("nl"), { subscriptionMonthly: "€24,95", oneTimeFrom: "€295", vatRate: "21%" });
assert.deepEqual(priceLabels("en"), { subscriptionMonthly: "€24.95", oneTimeFrom: "€295", vatRate: "21%" });

/* ---------- Uitbreidingen: niet dubbel als ze al inbegrepen zijn ---------- */

assert.deepEqual(addonState("email", "abonnement", "start"), { price: 7.5, billing: "oneTime" });
assert.deepEqual(addonState("booking", "abonnement", "start"), { price: 7.5, billing: "monthly" });
for (const id of ["business", "premium"]) {
  assert.equal(addonState("email", "abonnement", id).included, true, `${id}: mailboxen inbegrepen`);
  assert.equal(addonState("booking", "abonnement", id).included, true, `${id}: boekingssysteem inbegrepen`);
}
for (const id of ["start", "business", "premium"]) {
  assert.equal(addonState("hosting", "abonnement", id).included, true, `${id}: hosting inbegrepen`);
}
assert.deepEqual(addonState("hosting", "eenmalig", "_"), { price: 89, billing: "yearly" });
assert.deepEqual(addonState("email", "eenmalig", "_"), { price: null }, "E-mail bij een gekochte website: prijs in offerte");
assert.deepEqual(addonState("maintenance", "eenmalig", "_"), { price: 25, billing: "monthly" });

/* ---------- Content gebruikt de config, niet eigen bedragen ---------- */

for (const [locale, site] of Object.entries({ nl: nlSite, en: enSite })) {
  const labels = priceLabels(locale);
  const view = pricingView(locale);
  const [subscription, oneTime] = site.offers.items;
  assert.equal(site.offers.items.length, 2, `${locale}: precies twee aankoopmogelijkheden`);
  assert.equal(subscription.id, "abonnement");
  assert.equal(oneTime.id, "eenmalig");
  assert.equal(subscription.price, labels.subscriptionMonthly);
  assert.equal(oneTime.price, labels.oneTimeFrom);
  assert.equal(site.home.hero.price, labels.subscriptionMonthly);
  assert.equal(view.subscription.plans.length, 3, `${locale}: maximaal drie pakketten per model`);
  assert.equal(view.oneTime.plans.length, 3);
  assert.deepEqual(
    view.subscription.plans.map((p) => p.prices.monthly),
    [34.95, 44.95, 59.95].map((amount) => formatEuro(amount, locale))
  );
  for (const [id, model] of Object.entries(view.quote.models)) {
    assert.ok(model.name, `${locale}: naam voor ${id}`);
  }
}

/* Geen hardcoded bedragen in content- en berichtbestanden */
const sources = [
  ...["nl", "en"].flatMap((locale) => [`content/${locale}/site.js`, `content/${locale}/pricing.js`]),
  "content/pricing-view.js",
  "js/modules/quote.js",
  "js/modules/pricing.js",
  ...["nl", "en"].flatMap((locale) =>
    readdirSync(join(root, "messages", locale)).map((file) => `messages/${locale}/${file}`)
  ),
];
for (const file of sources) {
  const text = readFileSync(join(root, file), "utf8");
  assert.ok(!/€\s?\d/.test(text), `${file}: bedrag hoort in data/pricing.js`);
}

/* Oude prijzen en looptijden zijn verdwenen */
for (const file of ["data/pricing.js", "content/nl/site.js", "content/en/site.js"]) {
  const text = readFileSync(join(root, file), "utf8");
  for (const old of ["22.5", "499", "hostingMonthly", "customOneTime", "op-maat"]) {
    assert.ok(!text.includes(old), `${file}: oude prijs of optie "${old}"`);
  }
  assert.ok(!/\b(24|36)\s*maanden\b/.test(text), `${file}: geen looptijd van 24 of 36 maanden`);
}

console.log("Pricing config tests passed.");
