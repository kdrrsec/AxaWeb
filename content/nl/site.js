/*
 * Paginateksten (NL). Kort en concreet. Bedragen komen uit data/pricing.js.
 * Niet toevoegen zonder akkoord: looptijden, opzegtermijnen, eigendom en
 * inbegrepen diensten.
 */
import { priceLabels } from "../../data/pricing.js";

const price = priceLabels("nl");

export const nav = [
  { key: "werk", href: "/projecten" },
  { key: "prijzen", href: "/pakketten" },
  { key: "werkwijze", href: "/#werkwijze" },
  { key: "contact", href: "/contact" },
];

export const offers = {
  label: "Prijzen",
  title: "Twee manieren om te starten.",
  vatNote: `Alle prijzen zijn exclusief ${price.vatRate} btw.`,
  items: [
    {
      id: "abonnement",
      name: "Website abonnement",
      from: "Vanaf",
      price: price.subscriptionMonthly,
      unit: "per maand, excl. btw",
      text: "Een professionele website voor een vast, laag bedrag per maand. De betaalbare manier om goed online te staan.",
      note: "Een grotere website, extra functies of koppelingen? Daar maken we een prijs op maat voor.",
      cta: { label: "Start jouw website", href: "/offerte?type=abonnement" },
    },
    {
      id: "op-maat",
      name: "Website op maat",
      from: "Vanaf",
      price: price.customOneTime,
      unit: "eenmalig, excl. btw",
      text: "Een website die we helemaal voor jouw bedrijf ontwerpen en bouwen. Je betaalt één keer voor de ontwikkeling.",
      extra: {
        label: "Hosting en onderhoud",
        price: price.hostingMonthly,
        unit: "per maand, excl. btw",
      },
      cta: { label: "Vraag een offerte aan", href: "/offerte?type=op-maat" },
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
    text: "Stel je website samen in vier korte stappen. Je krijgt binnen één werkdag antwoord.",
    button: { label: "Start jouw website", href: "/offerte" },
  },
};

export const pricingPage = {
  label: "Prijzen",
  title: "Duidelijke prijzen.",
  text: `Kies een website abonnement of laat een website op maat bouwen. Alle bedragen zijn exclusief ${price.vatRate} btw.`,
  facts: {
    title: "Goed om te weten",
    items: [
      {
        question: "Zijn de prijzen inclusief btw?",
        answer: `Nee. Op alle bedragen komt ${price.vatRate} btw.`,
      },
      {
        question: "Wat als ik meer nodig heb?",
        answer:
          "Een grotere website, extra functies of uitgebreide koppelingen prijzen we apart. Je krijgt vooraf een duidelijke offerte.",
      },
      {
        question: "Zit hosting in de prijs van een website op maat?",
        answer: `Nee. Hosting en onderhoud kosten ${price.hostingMonthly} per maand. Dat staat los van de eenmalige ontwikkelprijs.`,
      },
      {
        question: "Hoe snel krijg ik antwoord?",
        answer: "Binnen één werkdag krijg je een persoonlijke reactie op je aanvraag.",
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
    pricesLink: { label: "Stel je website samen", href: "/offerte" },
  },
};

/**
 * Keuzehulp voor een offerte (/offerte). Prijzen alleen uit de centrale
 * prijsconfiguratie; extra functies krijgen geen eigen bedrag maar een
 * prijs in de offerte.
 */
export const quotePage = {
  label: "Offerte",
  title: "Stel je website samen.",
  text: "Vier korte vragen. Daarna krijg je binnen één werkdag een persoonlijke offerte.",
  progress: "Stap {current} van {total}",
  next: "Volgende",
  back: "Vorige",
  steps: [
    { key: "keuze", short: "Keuze", title: "Wat zoek je?" },
    { key: "wensen", short: "Wensen", title: "Wat moet je website kunnen?" },
    { key: "planning", short: "Planning", title: "Vertel iets over je plannen." },
    { key: "gegevens", short: "Gegevens", title: "Waar sturen we de offerte naartoe?" },
  ],
  choices: [
    {
      value: "abonnement",
      name: "Website abonnement",
      price: `Vanaf ${price.subscriptionMonthly}`,
      unit: "per maand",
      text: "Een professionele website voor een vast bedrag per maand.",
    },
    {
      value: "op-maat",
      name: "Website op maat",
      price: `Vanaf ${price.customOneTime}`,
      unit: "eenmalig",
      text: "Helemaal voor jouw bedrijf ontworpen en gebouwd.",
      extra: `hosting en onderhoud ${price.hostingMonthly} per maand`,
    },
    {
      value: "anders",
      name: "Help me kiezen",
      text: "Twijfel je? We denken mee en adviseren wat past.",
    },
  ],
  pages: {
    label: "Hoeveel pagina's ongeveer?",
    options: [
      { value: "1", label: "1 pagina" },
      { value: "2-5", label: "2 tot 5" },
      { value: "6-10", label: "6 tot 10" },
      { value: "10+", label: "Meer dan 10", extra: true },
      { value: "?", label: "Weet ik nog niet" },
    ],
  },
  features: {
    label: "Wat heb je nodig?",
    hint: "Kies wat van toepassing is.",
    options: [
      { value: "contactformulier", label: "Contactformulier" },
      { value: "afspraken", label: "Online afspraken", extra: true },
      { value: "webshop", label: "Webshop", extra: true },
      { value: "meertalig", label: "Meerdere talen", extra: true },
      { value: "blog", label: "Blog of nieuws" },
      { value: "galerij", label: "Foto's of portfolio" },
    ],
  },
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
    label: "Nog iets wat we moeten weten?",
    placeholder: "Bijvoorbeeld wat voor bedrijf je hebt of welke websites je mooi vindt.",
  },
  summary: {
    title: "Jouw aanvraag",
    choice: "Keuze",
    price: "Startprijs",
    pages: "Pagina's",
    features: "Functies",
    timing: "Start",
    domain: "Domeinnaam",
    note: "Toelichting",
    empty: "Nog niet gekozen",
    priceAdvice: "Volgt in de offerte",
    extraNote:
      "Een grotere website, online afspraken, een webshop of meerdere talen prijzen we apart. Je ziet de prijs vooraf in de offerte.",
    vat: `Alle prijzen zijn exclusief ${price.vatRate} btw.`,
  },
  messageTitle: "Offerte-aanvraag via de keuzehulp",
  submit: "Verstuur aanvraag",
};
