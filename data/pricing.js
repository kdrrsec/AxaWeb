/**
 * Centrale prijsconfiguratie van AxaWeb.
 *
 * Alle pakketten, bedragen en inbegrepen onderdelen staan alleen hier.
 * Pagina's, gestructureerde data en de offertepagina lezen uit dit bestand.
 * Bedragen zijn vanafprijzen in euro, exclusief btw.
 *
 * Looptijden: uitsluitend 12 maanden vast of maandelijks opzegbaar. De
 * looptijd zegt hoe lang een abonnement minimaal loopt; de prijs blijft een
 * bedrag per maand.
 */

export const pricing = {
  currency: "EUR",
  vatRate: 21,
  pricesExcludeVat: true,

  /** Websiteabonnement (WaaS): maandbedrag per looptijd */
  subscription: {
    id: "abonnement",
    defaultTerm: "12",
    terms: ["12", "monthly"],
    /** Geen eenmalige ontwikkelkosten voor standaardwebsites in een abonnement */
    setupFee: 0,
    /** Maandelijks opzegbaar kost per maand dit bedrag meer dan 12 maanden vast */
    monthlySurcharge: 5.95,
    plans: [
      {
        id: "start",
        prices: { "12": 24.95 },
        pages: 1,
        seo: "basic",
        /** 0 = niet inbegrepen, als uitbreiding te kiezen */
        mailboxes: 0,
        booking: false,
        support: "standard",
      },
      {
        id: "business",
        recommended: true,
        prices: { "12": 34.95 },
        pages: 5,
        seo: "basic",
        mailboxes: 3,
        booking: true,
        support: "standard",
      },
      {
        id: "premium",
        prices: { "12": 49.95 },
        pages: 10,
        seo: "extended",
        mailboxes: 8,
        booking: true,
        support: "priority",
      },
    ],
    /** Bij elk abonnement inbegrepen */
    included: ["design", "hosting", "ssl", "maintenance", "responsive", "contactForm"],
  },

  /** Website kopen: eenmalige ontwikkeling */
  oneTime: {
    id: "eenmalig",
    plans: [
      { id: "start", price: 295, features: ["onepage", "responsive", "contactForm", "basicSeo"] },
      {
        id: "business",
        recommended: true,
        price: 495,
        features: ["upToFivePages", "design", "responsive", "basicSeo", "contactForm"],
      },
      {
        id: "premium",
        price: 795,
        features: ["upToTenPages", "extendedDesign", "extendedSeo", "extraFeatures"],
      },
    ],
  },

  /** Prijs op aanvraag */
  onRequest: ["webshop", "maatwerk", "integraties"],

  /**
   * Losse diensten en uitbreidingen.
   * billing: "oneTime" | "monthly" | "yearly" | "onRequest".
   * appliesTo beperkt een prijs tot een model en pakket (bijv. alleen Start-abonnement).
   */
  extras: [
    { id: "email", price: 7.5, billing: "oneTime", appliesTo: { model: "abonnement", plans: ["start"] } },
    { id: "booking", price: 7.5, billing: "monthly", appliesTo: { model: "abonnement", plans: ["start"] } },
    { id: "maintenance", price: 70, billing: "monthly" },
    { id: "extraPage", price: 25, billing: "oneTime" },
    { id: "whatsapp", billing: "onRequest" },
  ],

  /** Zelfstandige hosting, ongewijzigd: jaarbedragen */
  hosting: [
    { id: "essential", price: 89, billing: "yearly" },
    { id: "business", price: 179, billing: "yearly" },
    { id: "managed", billing: "onRequest" },
  ],
};

/* Maandelijks opzegbaar = 12 maanden vast + toeslag (in centen gerekend) */
for (const plan of pricing.subscription.plans) {
  plan.prices.monthly =
    (Math.round(plan.prices["12"] * 100) + Math.round(pricing.subscription.monthlySurcharge * 100)) / 100;
}

export function getSubscriptionPlan(id) {
  return pricing.subscription.plans.find((plan) => plan.id === id);
}

export function getOneTimePlan(id) {
  return pricing.oneTime.plans.find((plan) => plan.id === id);
}

export function getExtra(id) {
  return pricing.extras.find((extra) => extra.id === id);
}

/** Laagste maandprijs bij 12 maanden vast */
export function subscriptionFrom() {
  return Math.min(...pricing.subscription.plans.map((plan) => plan.prices["12"]));
}

/** Laagste eenmalige prijs */
export function oneTimeFrom() {
  return Math.min(...pricing.oneTime.plans.map((plan) => plan.price));
}

/** Optellen in centen, zodat €24,95 + €7,50 precies €32,45 blijft. */
export function addAmounts(...amounts) {
  return amounts.reduce((sum, amount) => sum + Math.round(Number(amount || 0) * 100), 0) / 100;
}

const numberLocales = {
  nl: "nl-NL",
  en: "en-GB",
};

/**
 * Notatie zonder overbodige decimalen: €295, €24,95 (nl) of €24.95 (en).
 */
export function formatEuro(amount, locale = "nl") {
  if (amount === null || amount === undefined || Number.isNaN(Number(amount))) return "";
  const value = Number(amount);
  const fractionDigits = Number.isInteger(value) ? 0 : 2;
  const formatted = value.toLocaleString(numberLocales[locale] || locale || "nl-NL", {
    maximumFractionDigits: fractionDigits,
    minimumFractionDigits: fractionDigits,
  });
  return `€${formatted}`;
}

/** Vaste bedragen als tekst, per locale, voor templates en SEO-teksten. */
export function priceLabels(locale = "nl") {
  return {
    subscriptionMonthly: formatEuro(subscriptionFrom(), locale),
    oneTimeFrom: formatEuro(oneTimeFrom(), locale),
    vatRate: `${pricing.vatRate}%`,
  };
}
