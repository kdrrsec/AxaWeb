/*
 * Prijsteksten (NL). Alleen woorden: bedragen en inbegrepen onderdelen staan
 * in data/pricing.js en worden in content/pricing-view.js samengevoegd.
 */
export default {
  from: "vanaf",
  From: "Vanaf",
  vat: "Alle prijzen zijn vanafprijzen, exclusief {vatRate} btw.",
  recommended: "Aanbevolen",
  onRequest: "Op aanvraag",
  inQuote: "In offerte",
  included: "inbegrepen",
  billing: {
    oneTime: "eenmalig",
    monthly: "per maand",
    yearly: "per jaar",
    onRequest: "op aanvraag",
  },
  models: {
    abonnement: {
      name: "Website abonnement",
      text: "Een professionele website voor een vast bedrag per maand. Hosting, SSL en onderhoud zitten erbij.",
    },
    eenmalig: {
      name: "Website kopen",
      text: "Je betaalt één keer voor je website. Hosting, e-mail en onderhoud kies je er los bij.",
    },
    webshop: { name: "Webshop", text: "Online verkopen, met betalingen en productbeheer." },
    maatwerk: { name: "Maatwerk", text: "Een website of koppeling die helemaal op maat wordt gebouwd." },
    advies: { name: "Ik ontvang graag advies", text: "Twijfel je? We denken mee en adviseren wat past." },
  },
  plans: { start: "Start", business: "Business", premium: "Premium" },
  terms: {
    legend: "Looptijd",
    "12": { label: "12 maanden vast", note: "bij 12 maanden vast" },
    monthly: { label: "Maandelijks opzegbaar", note: "maandelijks opzegbaar" },
    explain:
      "De looptijd is hoe lang je abonnement minimaal loopt. De prijs is in beide gevallen een bedrag per maand.",
  },
  noSetup: "Geen eenmalige ontwikkelkosten voor een standaardwebsite.",
  subscriptionFeatures: {
    pagesOne: "1 pagina",
    pagesMax: "Tot {n} pagina's",
    design: "Professioneel webdesign",
    hostingBundle: "Hosting, SSL en technisch onderhoud",
    responsive: "Responsive design",
    contactForm: "Contactformulier",
    seo: { basic: "Basis SEO", extended: "Uitgebreide SEO" },
    mailboxesOptional: "Zakelijke e-mail optioneel",
    mailboxesMax: "Tot {n} mailboxen",
    bookingOptional: "Boekingssysteem optioneel",
    bookingIncluded: "Boekingssysteem inbegrepen",
    support: { standard: "Standaard support", priority: "Support met voorrang" },
  },
  oneTimeFeatures: {
    onepage: "Professionele onepage website",
    upToFivePages: "Bedrijfswebsite tot 5 pagina's",
    upToTenPages: "Website tot 10 pagina's",
    design: "Professioneel webdesign",
    extendedDesign: "Uitgebreider webdesign",
    responsive: "Responsive design",
    contactForm: "Contactformulier",
    basicSeo: "Basis SEO",
    extendedSeo: "Uitgebreidere SEO",
    extraFeatures: "Extra functies binnen de afgesproken projectomvang",
  },
  /** Korte omschrijving per pakket op de offertepagina */
  planSummary: {
    abonnement: {
      start: "1 pagina",
      business: "Tot 5 pagina's, 3 mailboxen en boekingssysteem",
      premium: "Tot 10 pagina's, 8 mailboxen en uitgebreide SEO",
    },
    eenmalig: {
      start: "Onepage website",
      business: "Bedrijfswebsite tot 5 pagina's",
      premium: "Website tot 10 pagina's",
    },
  },
  oneTimeNote: "Hosting, zakelijke e-mail en onderhoud bieden we bij een gekochte website los aan.",
  requestItems: {
    webshop: "Webshop",
    maatwerk: "Maatwerkwebsite",
    integraties: "Complexe integraties en automatiseringen",
  },
  extras: {
    email: "Zakelijke e-mail bij Start",
    booking: "Online boekingssysteem bij Start",
    maintenance: "Uitgebreid websiteonderhoud",
    extraPage: "Extra websitepagina",
    whatsapp: "WhatsApp-integratie en automatiseringen",
  },
  hosting: {
    essential: "Hosting Essentieel",
    business: "Hosting Zakelijk",
    managed: "Hosting volledig beheerd",
  },
  /** Uitbreidingen op de offertepagina */
  addons: {
    email: "Zakelijke e-mail",
    booking: "Online boekingssysteem",
    whatsapp: "WhatsApp-integratie",
    hosting: "Hosting",
    maintenance: "Uitgebreid onderhoud",
    other: "Overige functionaliteiten",
  },
};
