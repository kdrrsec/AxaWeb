/*
 * Paginateksten (NL). Kort en concreet. Bedragen en pakketinhoud komen uit
 * data/pricing.js (via content/pricing-view.js). Niet toevoegen zonder
 * akkoord: opzegtermijnen, eigendom en andere contractvoorwaarden.
 */
import { priceLabels, pricing, formatEuro, getExtra } from "../../data/pricing.js";

const price = priceLabels("nl");
const extraPage = formatEuro(getExtra("extraPage").price, "nl");
const maintenance = formatEuro(getExtra("maintenance").price, "nl");
const hostingFrom = formatEuro(Math.min(...pricing.hosting.filter((h) => h.price).map((h) => h.price)), "nl");

export const nav = [
  { key: "werk", href: "/projecten" },
  { key: "prijzen", href: "/pakketten" },
  { key: "werkwijze", href: "/#werkwijze" },
  { key: "overOns", href: "/over-ons" },
  { key: "contact", href: "/contact" },
];

export const offers = {
  label: "Prijzen",
  title: "Twee manieren om te starten.",
  vatNote: `Alle prijzen zijn vanafprijzen, exclusief ${price.vatRate} btw.`,
  items: [
    {
      id: "abonnement",
      name: "Websiteabonnement",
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
    priceLabel: "Websiteabonnement",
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
  services: {
    label: "Diensten",
    title: "Waarmee we je helpen.",
    link: { label: "Bekijk de prijzen", href: "/pakketten" },
    items: [
      {
        icon: "box",
        title: "Webdesign",
        text: "Een eigen ontwerp dat past bij je bedrijf en bezoekers meteen laat zien wat je doet.",
      },
      {
        icon: "code-xml",
        title: "Development",
        text: "Snelle, veilige websites die goed werken op telefoon, tablet en computer.",
      },
      {
        icon: "circle-dot",
        title: "Branding",
        text: "Een herkenbare uitstraling, zodat je website en je huisstijl één geheel vormen.",
      },
      {
        icon: "calendar",
        title: "Boekingssystemen",
        text: "Klanten plannen zelf online een afspraak. Jij houdt je agenda overzichtelijk.",
      },
      {
        icon: "layout-dashboard",
        title: "Dashboards",
        text: "Overzichtelijke dashboards voor je planning, klanten en eigen processen.",
      },
      {
        icon: "chart-line",
        title: "SEO",
        text: "Een goede technische basis en heldere structuur, zodat klanten je vinden in Google.",
      },
    ],
  },
  process: {
    label: "Werkwijze",
    title: "Van idee naar online.",
    text: "Geen vaag traject, maar vijf duidelijke stappen. Je weet steeds waar we staan.",
    center: { kicker: "Van idee naar", title: "online." },
    cta: { label: "Vraag een offerte aan", href: "/offerte" },
    steps: [
      {
        icon: "message-square",
        title: "Kennismaken",
        text: "Je vertelt over je bedrijf en wat je nodig hebt. Samen kiezen we de optie die past.",
      },
      {
        icon: "target",
        title: "Plan",
        text: "We bepalen welke pagina's en functies je website krijgt en wat er op elke pagina komt.",
      },
      {
        icon: "pencil",
        title: "Ontwerp",
        text: "We ontwerpen je website met jouw teksten, foto's en logo. Jij geeft feedback, wij passen het aan.",
      },
      {
        icon: "code-xml",
        title: "Bouwen",
        text: "We bouwen je website snel en veilig, en zorgen dat hij goed werkt op elk apparaat.",
      },
      {
        icon: "sparkle",
        title: "Online",
        text: "Je website gaat live. Heb je daarna een vraag, dan weet je ons te vinden.",
      },
    ],
    terms: {
      title: "Geen onduidelijk gedoe.",
      text: "Gewoon een heldere aanpak, zodat je precies weet waar je aan toe bent.",
      items: [
        "50% aanbetaling bij de start van het project",
        "50% na oplevering en jouw goedkeuring",
        `Onderhoud en updates optioneel: ${maintenance} per maand`,
        "Losse aanpassingen buiten het onderhoud bespreken we vooraf en prijzen we apart",
        "Levertijd hangt af van het pakket en de inhoud van je project",
      ],
      note: "Bij een websiteabonnement is er geen aanbetaling: je betaalt een vast bedrag per maand, met onderhoud erbij.",
    },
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
  title: "Neem contact op.",
  text: "Een vraag of een idee? Mail ons of vraag direct een offerte aan. Je krijgt binnen één werkdag antwoord.",
  options: [
    {
      key: "email",
      label: "E-mail",
      value: "info@axaweb.nl",
      href: "mailto:info@axaweb.nl",
      text: "Voor vragen, ideeën of een kennismaking.",
    },
    {
      key: "offerte",
      label: "Offerte",
      value: "Vraag een offerte aan",
      href: "/offerte",
      text: "Kies je pakket en ontvang een persoonlijke offerte.",
    },
    {
      key: "reactie",
      label: "Reactietijd",
      value: "Binnen één werkdag",
      text: "We reageren persoonlijk op elk bericht.",
    },
  ],
  faq: {
    title: "Veelgestelde vragen",
    items: [
      {
        question: "Wat kost een website?",
        answer: `Een websiteabonnement kan vanaf ${price.subscriptionMonthly} per maand, een website kopen vanaf ${price.oneTimeFrom} eenmalig. Alle prijzen zijn vanafprijzen, exclusief ${price.vatRate} btw.`,
      },
      {
        question: "Wat is het verschil tussen een abonnement en een website kopen?",
        answer:
          "Bij een abonnement betaal je een vast bedrag per maand en zitten hosting, SSL en technisch onderhoud erbij. Koop je een website, dan betaal je één keer en kies je hosting, e-mail en onderhoud er los bij.",
      },
      {
        question: "Wat moet ik zelf aanleveren?",
        answer: "Je teksten, foto's en logo. Wij maken er een website van en daarna geef je aan wat er anders moet.",
      },
      {
        question: "Kan ik later pagina's of functies toevoegen?",
        answer: `Ja. Een extra pagina kan vanaf ${extraPage}. Grotere uitbreidingen, zoals een webshop of koppelingen, prijzen we apart in een offerte.`,
      },
      {
        question: "Hoe snel krijg ik antwoord?",
        answer: "Binnen één werkdag krijg je een persoonlijke reactie op je bericht of aanvraag.",
      },
    ],
  },
};

export const aboutPage = {
  label: "Over ons",
  title: "Wij zijn AxaWeb.",
  text: "We ontwerpen en bouwen websites voor ondernemers. Persoonlijk, snel en met een duidelijke prijs.",
  story: {
    title: "Wie we zijn",
    paragraphs: [
      "AxaWeb is een webbureau uit Nederland. We maken websites voor ondernemers die er online goed uit willen zien, zonder gedoe en met een prijs die vooraf duidelijk is.",
      "Van kapsalon tot rijschool: de websites die we bouwen staan live, voor echte ondernemers en hun klanten.",
    ],
  },
  stats: {
    projects: "websites live",
    response: { value: "1 werkdag", label: "tot je antwoord hebt" },
    price: { label: "per maand voor een websiteabonnement" },
  },
  values: {
    title: "Waar we voor staan",
    items: [
      {
        title: "Persoonlijk",
        text: "We denken mee over wat jouw bedrijf nodig heeft en houden je op de hoogte, van kennismaking tot livegang.",
      },
      {
        title: "Snel",
        text: "Binnen één werkdag antwoord op je vraag, en een website die snel laadt op elk apparaat.",
      },
      {
        title: "Duidelijk",
        text: "Vanafprijzen op de site en vooraf een heldere offerte. Zo weet je waar je aan toe bent.",
      },
    ],
  },
  work: {
    text: "Benieuwd wat we maken?",
    link: { label: "Bekijk onze projecten", href: "/projecten" },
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
