/*
 * Paginateksten (NL). Kort en concreet. Bedragen en pakketinhoud komen uit
 * data/pricing.js (via content/pricing-view.js). Niet toevoegen zonder
 * akkoord: opzegtermijnen, eigendom en andere contractvoorwaarden.
 */
import { priceLabels, pricing, formatEuro } from "../../data/pricing.js";

const price = priceLabels("nl");
const hostingFrom = formatEuro(Math.min(...pricing.hosting.filter((h) => h.price).map((h) => h.price)), "nl");

export const nav = [
  { key: "werk", href: "/projecten" },
  { key: "prijzen", href: "/pakketten" },
  { key: "werkwijze", href: "/#werkwijze" },
  { key: "contact", href: "/contact" },
];

export const offers = {
  label: "Prijzen",
  title: "Twee manieren om te starten.",
  vatNote: `Alle prijzen zijn vanafprijzen, exclusief ${price.vatRate} btw.`,
  items: [
    {
      id: "abonnement",
      name: "Website abonnement",
      from: "Vanaf",
      price: price.subscriptionMonthly,
      unit: "per maand, bij 12 maanden vast",
      text: "Een professionele website voor een vast bedrag per maand. Hosting, SSL en onderhoud zitten erbij.",
      note: "Geen eenmalige ontwikkelkosten voor een standaardwebsite.",
      cta: { label: "Bekijk de abonnementen", href: "/pakketten#abonnement" },
    },
    {
      id: "eenmalig",
      name: "Website kopen",
      from: "Vanaf",
      price: price.oneTimeFrom,
      unit: "eenmalig",
      text: "Je betaalt één keer voor je website. Hosting, e-mail en onderhoud kies je er los bij.",
      cta: { label: "Bekijk de pakketten", href: "/pakketten#kopen" },
    },
  ],
};

export const home = {
  hero: {
    title: "Websites die werken voor je bedrijf.",
    text: "We ontwerpen en bouwen websites voor ondernemers. Persoonlijk, snel en met een duidelijke prijs.",
    priceLabel: "Website abonnement",
    priceFrom: "vanaf",
    price: price.subscriptionMonthly,
    priceUnit: "per maand, excl. btw",
    primary: { label: "Vraag een offerte aan", href: "/offerte" },
    secondary: { label: "Onze projecten", href: "/projecten" },
  },
  work: {
    label: "Projecten",
    title: "Recent opgeleverd.",
    text: "Websites die we de afgelopen tijd hebben gebouwd. Allemaal live, voor echte ondernemers.",
    link: { label: "Alle projecten", href: "/projecten" },
  },
  process: {
    label: "Werkwijze",
    title: "Zo werkt het.",
    steps: [
      {
        title: "Kennismaken",
        text: "Je vertelt over je bedrijf en wat je nodig hebt. Samen kiezen we de optie die past.",
      },
      {
        title: "Ontwerpen en bouwen",
        text: "Je stuurt je teksten, foto's en logo. Wij maken er een website van.",
      },
      {
        title: "Feedback",
        text: "Je bekijkt de website en geeft aan wat er anders moet. Wij passen het aan.",
      },
      {
        title: "Online",
        text: "Je website gaat live. Heb je daarna een vraag, dan weet je ons te vinden.",
      },
    ],
  },
  contact: {
    title: "Klaar voor een nieuwe website?",
    text: "Vraag in een paar korte stappen een offerte aan. Je krijgt binnen één werkdag antwoord.",
    button: { label: "Start jouw website", href: "/offerte" },
  },
};

export const pricingPage = {
  label: "Prijzen",
  title: "Kies hoe je wilt starten.",
  text: "Neem je website als abonnement of koop hem in één keer. Daarna kies je het pakket dat past.",
  switchLabel: "Kies een aankoopmodel",
  planCta: "Kies {plan}",
  requestSection: {
    title: "Webshop of maatwerk",
    text: "Iets groters nodig? Daar maken we een prijs op maat voor.",
    cta: { label: "Vraag een offerte aan", href: "/offerte?model=maatwerk" },
  },
  extrasSection: {
    title: "Extra diensten",
    text: "Los te kiezen bij je website.",
  },
  facts: {
    title: "Goed om te weten",
    items: [
      {
        question: "Zijn de prijzen inclusief btw?",
        answer: `Nee. Alle prijzen zijn vanafprijzen, exclusief ${price.vatRate} btw.`,
      },
      {
        question: "Wat is het verschil tussen 12 maanden vast en maandelijks opzegbaar?",
        answer:
          "Bij 12 maanden vast loopt je abonnement minimaal een jaar en betaal je het laagste maandbedrag. Maandelijks opzegbaar kost meer per maand, maar je zit niet een jaar vast. In beide gevallen is de prijs een bedrag per maand.",
      },
      {
        question: "Zijn er opstartkosten bij een abonnement?",
        answer: "Nee. Voor een standaardwebsite binnen een abonnement betaal je geen eenmalige ontwikkelkosten.",
      },
      {
        question: "Zit hosting bij een gekochte website?",
        answer: `Nee. Hosting, zakelijke e-mail en onderhoud bieden we los aan. Hosting kan vanaf ${hostingFrom} per jaar.`,
      },
      {
        question: "Wat als ik meer nodig heb?",
        answer:
          "Extra pagina's, een webshop of koppelingen prijzen we apart. Je krijgt vooraf een duidelijke offerte.",
      },
    ],
  },
};

export const workPage = {
  label: "Projecten",
  title: "Onze projecten.",
  text: "Websites die we hebben ontworpen en gebouwd. Allemaal live, voor echte ondernemers.",
};

export const contactPage = {
  label: "Contact",
  title: "Laten we kennismaken.",
  text: "Vertel kort wat je zoekt. Je krijgt binnen één werkdag een persoonlijke reactie.",
  aside: {
    emailLabel: "E-mail",
    responseLabel: "Reactietijd",
    responseValue: "Binnen één werkdag",
    pricesText: "Wil je meteen een offerte?",
    pricesLink: { label: "Vraag een offerte aan", href: "/offerte" },
  },
};

/**
 * Offertepagina (/offerte). Pakketten, prijzen en uitbreidingen komen uit
 * content/pricing-view.js; hier staan alleen de vragen en vaste teksten.
 */
export const quotePage = {
  label: "Offerte",
  title: "Vraag een offerte aan.",
  text: "Een paar korte vragen. Daarna krijg je binnen één werkdag een persoonlijke offerte.",
  progress: "Stap {current} van {total}",
  next: "Volgende",
  back: "Vorige",
  steps: [
    { key: "keuze", short: "Keuze", title: "Wat zoek je?" },
    { key: "pakket", short: "Pakket", title: "Wat heb je nodig?" },
    { key: "planning", short: "Planning", title: "Vertel iets over je plannen." },
    { key: "gegevens", short: "Gegevens", title: "Waar sturen we de offerte naartoe?" },
  ],
  planLabel: "Pakket",
  planError: "Kies een pakket.",
  noPlans: "Hiervoor maken we een prijs op maat. Kies hieronder wat je nodig hebt.",
  addonsLabel: "Uitbreidingen",
  addonsHint: "Optioneel",
  domain: {
    label: "Heb je al een domeinnaam?",
    options: [
      { value: "ja", label: "Ja" },
      { value: "nee", label: "Nee, nog niet" },
    ],
    nameLabel: "Welke domeinnaam?",
    placeholder: "jouwbedrijf.nl",
  },
  timing: {
    label: "Wanneer wil je starten?",
    options: [
      { value: "asap", label: "Zo snel mogelijk" },
      { value: "1-3", label: "Binnen 1 tot 3 maanden" },
      { value: "orientatie", label: "Ik oriënteer me nog" },
    ],
  },
  note: {
    label: "Korte projectomschrijving",
    placeholder: "Bijvoorbeeld wat voor bedrijf je hebt en wat je website moet doen.",
  },
  summary: {
    title: "Jouw aanvraag",
    model: "Keuze",
    plan: "Pakket",
    term: "Looptijd",
    addons: "Uitbreidingen",
    timing: "Start",
    domain: "Domeinnaam",
    note: "Projectomschrijving",
    estimate: "Prijsindicatie",
    perMonth: "Per maand",
    oneTime: "Eenmalig",
    perYear: "Per jaar",
    onRequest: "Op aanvraag",
    empty: "Nog niet gekozen",
    disclaimer: "Indicatie op basis van vanafprijzen. De definitieve prijs hangt af van de omvang van je project.",
    vat: `Alle prijzen zijn exclusief ${price.vatRate} btw.`,
  },
  messageTitle: "Offerte-aanvraag via de website",
  submit: "Verstuur aanvraag",
};
