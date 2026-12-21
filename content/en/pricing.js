/*
 * Pricing copy (EN). Words only: amounts and included items live in
 * data/pricing.js and are combined in content/pricing-view.js.
 */
export default {
  from: "from",
  From: "From",
  vat: "All prices are starting prices, excluding {vatRate} VAT.",
  recommended: "Recommended",
  onRequest: "On request",
  inQuote: "In quote",
  included: "included",
  billing: {
    oneTime: "one-time",
    monthly: "per month",
    yearly: "per year",
    onRequest: "on request",
  },
  models: {
    abonnement: {
      name: "Website subscription",
      text: "A professional website for a fixed monthly fee. Hosting, SSL and maintenance are included.",
    },
    eenmalig: {
      name: "Buy a website",
      text: "You pay once for your website. Hosting, email and maintenance are added separately.",
    },
    webshop: { name: "Online shop", text: "Sell online, with payments and product management." },
    maatwerk: { name: "Custom build", text: "A website or integration built entirely to your needs." },
    advies: { name: "I'd like some advice", text: "Not sure yet? We'll think along and advise what fits." },
  },
  plans: { start: "Start", business: "Business", premium: "Premium" },
  terms: {
    legend: "Contract term",
    "12": { label: "12-month contract", note: "with a 12-month contract" },
    monthly: { label: "Cancel monthly", note: "cancel monthly" },
    explain:
      "The contract term is the minimum length of your subscription. Either way, the price is an amount per month.",
  },
  noSetup: "No one-time development costs for a standard website.",
  subscriptionFeatures: {
    pagesOne: "1 page",
    pagesMax: "Up to {n} pages",
    design: "Professional web design",
    hostingBundle: "Hosting, SSL and technical maintenance",
    responsive: "Responsive design",
    contactForm: "Contact form",
    seo: { basic: "Basic SEO", extended: "Extended SEO" },
    mailboxesOptional: "Business email optional",
    mailboxesMax: "Up to {n} mailboxes",
    bookingOptional: "Booking system optional",
    bookingIncluded: "Booking system included",
    support: { standard: "Standard support", priority: "Priority support" },
  },
  oneTimeFeatures: {
    onepage: "Professional one-page website",
    upToFivePages: "Business website up to 5 pages",
    upToTenPages: "Website up to 10 pages",
    design: "Professional web design",
    extendedDesign: "More extensive web design",
    responsive: "Responsive design",
    contactForm: "Contact form",
    basicSeo: "Basic SEO",
    extendedSeo: "More extensive SEO",
    extraFeatures: "Extra features within the agreed project scope",
  },
  planSummary: {
    abonnement: {
      start: "1 page",
      business: "Up to 5 pages, 3 mailboxes and booking system",
      premium: "Up to 10 pages, 8 mailboxes and extended SEO",
    },
    eenmalig: {
      start: "One-page website",
      business: "Business website up to 5 pages",
      premium: "Website up to 10 pages",
    },
  },
  oneTimeNote: "With a website you buy, hosting, business email and maintenance are offered separately.",
  requestItems: {
    webshop: "Online shop",
    maatwerk: "Custom website",
    integraties: "Complex integrations and automations",
  },
  extras: {
    email: "Business email with Start",
    booking: "Online booking system with Start",
    maintenance: "Extended website maintenance",
    extraPage: "Extra website page",
    whatsapp: "WhatsApp integration and automations",
  },
  hosting: {
    essential: "Hosting Essential",
    business: "Hosting Business",
    managed: "Fully managed hosting",
  },
  addons: {
    email: "Business email",
    booking: "Online booking system",
    whatsapp: "WhatsApp integration",
    hosting: "Hosting",
    maintenance: "Extended maintenance",
    other: "Other features",
  },
};
