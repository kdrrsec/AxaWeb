/**
 * Centrale prijsconfiguratie van AxaWeb.
 *
 * Alle bedragen en prijsgerelateerde feiten staan alleen hier. Pagina's,
 * gestructureerde data en het contactformulier lezen uit dit bestand.
 * Bedragen zijn in euro, exclusief btw.
 *
 * Bewust NIET opgenomen (nog niet goedgekeurd): looptijden, opzegtermijnen,
 * eigendomsvoorwaarden en vaste inbegrepen diensten.
 */

export const pricing = {
  currency: "EUR",
  vatRate: 21,
  pricesExcludeVat: true,

  /** Website abonnement: instapoptie, vast bedrag per maand */
  subscription: {
    id: "abonnement",
    monthlyFrom: 22.5,
  },

  /** Website op maat: eenmalige ontwikkeling */
  custom: {
    id: "op-maat",
    /** Voorlopige vanafprijs; hier centraal aan te passen */
    oneTimeFrom: 499,
    provisional: true,
  },

  /** Hosting en onderhoud bij een website op maat, los van de ontwikkelprijs */
  hostingMaintenance: {
    id: "hosting-onderhoud",
    monthly: 70,
  },
};

const numberLocales = {
  nl: "nl-NL",
  en: "en-GB",
};

/**
 * Notatie zonder overbodige decimalen: €499, €22,50 (nl) of €22.50 (en).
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

/** Bedragen als tekst, per locale, voor templates en gestructureerde data. */
export function priceLabels(locale = "nl") {
  return {
    subscriptionMonthly: formatEuro(pricing.subscription.monthlyFrom, locale),
    customOneTime: formatEuro(pricing.custom.oneTimeFrom, locale),
    hostingMonthly: formatEuro(pricing.hostingMaintenance.monthly, locale),
    vatRate: `${pricing.vatRate}%`,
  };
}
