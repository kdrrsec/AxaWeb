/*
 * Voegt de centrale prijzen (data/pricing.js) en de prijsteksten
 * (content/{locale}/pricing.js) samen tot kant-en-klare gegevens voor de
 * prijzenpagina, de homepage, de offertepagina en de gestructureerde data.
 */
import { pricing, formatEuro, subscriptionFrom, oneTimeFrom, getExtra } from "../data/pricing.js";
import nlText from "./nl/pricing.js";
import enText from "./en/pricing.js";

const texts = { nl: nlText, en: enText };

export const quoteModels = ["abonnement", "eenmalig", "webshop", "maatwerk", "advies"];
export const planModels = ["abonnement", "eenmalig"];
export const addonIds = ["email", "booking", "whatsapp", "hosting", "maintenance", "other"];

function fill(text, values) {
  return String(text).replace(/\{(\w+)\}/g, (all, key) => (values[key] ?? all));
}

/**
 * Status van een uitbreiding binnen een model en pakket.
 * included: zit al in het pakket. price/billing: bedrag uit de config,
 * of null als de prijs in de offerte volgt.
 */
export function addonState(addonId, model, planId) {
  const plan = model === "abonnement" ? pricing.subscription.plans.find((p) => p.id === planId) : null;
  const priced = (extraId) => {
    const extra = getExtra(extraId);
    if (!extra) return null;
    const rule = extra.appliesTo;
    if (rule && (rule.model !== model || !rule.plans.includes(planId))) return null;
    return extra;
  };

  switch (addonId) {
    case "email": {
      if (plan && plan.mailboxes > 0) return { included: true };
      const extra = priced("email");
      return extra ? { price: extra.price, billing: extra.billing } : { price: null };
    }
    case "booking": {
      if (plan && plan.booking) return { included: true };
      const extra = priced("booking");
      return extra ? { price: extra.price, billing: extra.billing } : { price: null };
    }
    case "hosting": {
      if (model === "abonnement") return { included: true };
      const cheapest = pricing.hosting.filter((h) => h.price).sort((a, b) => a.price - b.price)[0];
      return { price: cheapest.price, billing: cheapest.billing };
    }
    case "maintenance": {
      const extra = getExtra("maintenance");
      return { price: extra.price, billing: extra.billing };
    }
    case "whatsapp":
    case "other":
    default:
      return { price: null, billing: "onRequest" };
  }
}

export function pricingView(locale = "nl") {
  const t = texts[locale] || nlText;
  const fmt = (amount) => formatEuro(amount, locale);
  const vat = fill(t.vat, { vatRate: `${pricing.vatRate}%` });

  const subscriptionPlans = pricing.subscription.plans.map((plan) => {
    const f = t.subscriptionFeatures;
    const features = [
      plan.pages === 1 ? f.pagesOne : fill(f.pagesMax, { n: plan.pages }),
      f.design,
      f.hostingBundle,
      f.responsive,
      f.contactForm,
      f.seo[plan.seo],
      plan.mailboxes > 0 ? fill(f.mailboxesMax, { n: plan.mailboxes }) : f.mailboxesOptional,
      plan.booking ? f.bookingIncluded : f.bookingOptional,
      f.support[plan.support],
    ];
    return {
      id: plan.id,
      name: t.plans[plan.id],
      recommended: Boolean(plan.recommended),
      amounts: plan.prices,
      prices: { "12": fmt(plan.prices["12"]), monthly: fmt(plan.prices.monthly) },
      features,
    };
  });

  const oneTimePlans = pricing.oneTime.plans.map((plan) => ({
    id: plan.id,
    name: t.plans[plan.id],
    recommended: Boolean(plan.recommended),
    amount: plan.price,
    price: fmt(plan.price),
    features: plan.features.map((key) => t.oneTimeFeatures[key]),
  }));

  const priceText = (item) =>
    item.billing === "onRequest" || item.price === undefined
      ? t.onRequest
      : `${t.from} ${fmt(item.price)} ${t.billing[item.billing]}`;

  const extras = [
    ...pricing.extras.map((extra) => ({ id: extra.id, label: t.extras[extra.id], price: priceText(extra) })),
    ...pricing.hosting.map((host) => ({ id: `hosting-${host.id}`, label: t.hosting[host.id], price: priceText(host) })),
  ];

  const requestItems = pricing.onRequest.map((id) => ({ id, label: t.requestItems[id], price: t.onRequest }));

  /* Gegevens voor de offertepagina (ook in de browser) */
  const quote = {
    locale,
    labels: {
      from: t.from,
      onRequest: t.onRequest,
      inQuote: t.inQuote,
      included: t.included,
      billing: t.billing,
      terms: { "12": t.terms["12"].label, monthly: t.terms.monthly.label },
    },
    models: Object.fromEntries(
      quoteModels.map((id) => [
        id,
        {
          name: t.models[id].name,
          hasPlans: planModels.includes(id),
          hasTerm: id === "abonnement",
        },
      ])
    ),
    plans: {
      abonnement: Object.fromEntries(
        subscriptionPlans.map((plan) => [
          plan.id,
          { name: plan.name, amounts: plan.amounts, summary: t.planSummary.abonnement[plan.id] },
        ])
      ),
      eenmalig: Object.fromEntries(
        oneTimePlans.map((plan) => [
          plan.id,
          { name: plan.name, amount: plan.amount, summary: t.planSummary.eenmalig[plan.id] },
        ])
      ),
    },
    addons: Object.fromEntries(addonIds.map((id) => [id, t.addons[id]])),
    /* Per model en pakket ("_" = nog geen pakket): inbegrepen of prijs */
    addonStates: Object.fromEntries(
      quoteModels.map((model) => {
        const planIds = model === "abonnement" ? ["_", ...pricing.subscription.plans.map((p) => p.id)] : ["_"];
        return [
          model,
          Object.fromEntries(
            planIds.map((planId) => [
              planId,
              Object.fromEntries(addonIds.map((id) => [id, addonState(id, model, planId)])),
            ])
          ),
        ];
      })
    ),
  };

  return {
    text: t,
    vat,
    subscription: {
      name: t.models.abonnement.name,
      text: t.models.abonnement.text,
      from: fmt(subscriptionFrom()),
      fromAmount: subscriptionFrom(),
      defaultTerm: pricing.subscription.defaultTerm,
      plans: subscriptionPlans,
    },
    oneTime: {
      name: t.models.eenmalig.name,
      text: t.models.eenmalig.text,
      from: fmt(oneTimeFrom()),
      fromAmount: oneTimeFrom(),
      plans: oneTimePlans,
    },
    requestItems,
    extras,
    quote,
  };
}
