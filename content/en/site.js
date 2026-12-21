/*
 * Page copy (EN). Short and concrete. Amounts and plan contents come from
 * data/pricing.js (via content/pricing-view.js). Do not add without
 * approval: notice periods, ownership and other contract terms.
 */
import { priceLabels, pricing, formatEuro, getExtra } from "../../data/pricing.js";

const price = priceLabels("en");
const extraPage = formatEuro(getExtra("extraPage").price, "en");
const maintenance = formatEuro(getExtra("maintenance").price, "en");
const hostingFrom = formatEuro(Math.min(...pricing.hosting.filter((h) => h.price).map((h) => h.price)), "en");

export const nav = [
  { key: "werk", href: "/projecten" },
  { key: "prijzen", href: "/pakketten" },
  { key: "werkwijze", href: "/#werkwijze" },
  { key: "overOns", href: "/over-ons" },
  { key: "contact", href: "/contact" },
];

export const offers = {
  label: "Pricing",
  title: "Two ways to get started.",
  vatNote: `All prices are starting prices, excluding ${price.vatRate} VAT.`,
  items: [
    {
      id: "abonnement",
      name: "Website subscription",
      from: "From",
      price: price.subscriptionMonthly,
      unit: "per month, with a 12-month contract",
      text: "A professional website for a fixed monthly fee. Hosting, SSL and maintenance are included.",
      note: "No one-time development costs for a standard website.",
      cta: { label: "View subscriptions", href: "/pakketten#abonnement" },
    },
    {
      id: "eenmalig",
      name: "Buy a website",
      from: "From",
      price: price.oneTimeFrom,
      unit: "one-time",
      text: "You pay once for your website. Hosting, email and maintenance are added separately.",
      cta: { label: "View packages", href: "/pakketten#kopen" },
    },
  ],
};

export const home = {
  hero: {
    title: "Websites that work for your business.",
    text: "We design and build websites for business owners. Personal, fast and clearly priced.",
    priceLabel: "Website subscription",
    priceFrom: "from",
    price: price.subscriptionMonthly,
    priceUnit: "per month, excl. VAT",
    primary: { label: "Request a quote", href: "/offerte" },
    secondary: { label: "Our projects", href: "/projecten" },
  },
  work: {
    label: "Projects",
    title: "Recently launched.",
    text: "Websites we built recently. All live, for real businesses.",
    link: { label: "All projects", href: "/projecten" },
  },
  services: {
    label: "Services",
    title: "How we help you.",
    link: { label: "See pricing", href: "/pakketten" },
    items: [
      {
        icon: "box",
        title: "Web design",
        text: "A design of your own that fits your business and shows visitors right away what you do.",
      },
      {
        icon: "code-xml",
        title: "Development",
        text: "Fast, secure websites that work well on phone, tablet and computer.",
      },
      {
        icon: "circle-dot",
        title: "Branding",
        text: "A recognisable look, so your website and your brand form one whole.",
      },
      {
        icon: "calendar",
        title: "Booking systems",
        text: "Customers book an appointment online themselves. You keep your calendar organised.",
      },
      {
        icon: "layout-dashboard",
        title: "Dashboards",
        text: "Clear dashboards for your planning, customers and internal processes.",
      },
      {
        icon: "chart-line",
        title: "SEO",
        text: "A solid technical base and clear structure, so customers find you on Google.",
      },
    ],
  },
  process: {
    label: "Process",
    title: "From idea to online.",
    text: "No vague process, just five clear steps. You always know where we are.",
    center: { kicker: "From idea to", title: "online." },
    cta: { label: "Request a quote", href: "/offerte" },
    steps: [
      {
        icon: "message-square",
        title: "Get acquainted",
        text: "You tell us about your business and what you need. Together we pick the option that fits.",
      },
      {
        icon: "target",
        title: "Plan",
        text: "We decide which pages and features your website gets and what goes on each page.",
      },
      {
        icon: "pencil",
        title: "Design",
        text: "We design your website with your texts, photos and logo. You give feedback, we adjust it.",
      },
      {
        icon: "code-xml",
        title: "Build",
        text: "We build your website fast and secure, and make sure it works well on every device.",
      },
      {
        icon: "sparkle",
        title: "Live",
        text: "Your website goes online. Questions afterwards? You know where to find us.",
      },
    ],
    terms: {
      title: "No vague surprises.",
      text: "A clear approach, so you know exactly where you stand.",
      items: [
        "50% deposit at the start of the project",
        "50% after delivery and your approval",
        `Maintenance and updates optional: ${maintenance} per month`,
        "One-off changes outside maintenance are discussed up front and priced separately",
        "Delivery time depends on the plan and the content of your project",
      ],
      note: "With a website subscription there is no deposit: you pay a fixed monthly amount, with maintenance included.",
    },
  },
  contact: {
    title: "Ready for a new website?",
    text: "Request a quote in a few short steps. You'll hear back within one business day.",
    button: { label: "Start your website", href: "/offerte" },
  },
};

export const pricingPage = {
  label: "Pricing",
  title: "Choose how to get started.",
  text: "Take your website as a subscription or buy it outright. Then pick the plan that fits.",
  switchLabel: "Choose how to buy",
  planCta: "Choose {plan}",
  requestSection: {
    title: "Online shop or custom build",
    text: "Need something bigger? We'll price it to fit.",
    cta: { label: "Request a quote", href: "/offerte?model=maatwerk" },
  },
  extrasSection: {
    title: "Extra services",
    text: "Available separately with your website.",
  },
  facts: {
    title: "Good to know",
    items: [
      {
        question: "Do prices include VAT?",
        answer: `No. All prices are starting prices, excluding ${price.vatRate} VAT.`,
      },
      {
        question: "What is the difference between a 12-month contract and cancelling monthly?",
        answer:
          "With a 12-month contract your subscription runs for at least a year and you pay the lowest monthly price. Cancelling monthly costs more per month, but you are not tied in for a year. Either way, the price is an amount per month.",
      },
      {
        question: "Are there setup costs with a subscription?",
        answer: "No. For a standard website within a subscription there are no one-time development costs.",
      },
      {
        question: "Is hosting included when I buy a website?",
        answer: `No. Hosting, business email and maintenance are offered separately. Hosting starts from ${hostingFrom} per year.`,
      },
      {
        question: "What if I need more?",
        answer:
          "Extra pages, an online shop or integrations are priced separately. You'll receive a clear quote up front.",
      },
    ],
  },
};

export const workPage = {
  label: "Projects",
  title: "Our projects.",
  text: "Websites we designed and built. All live, for real businesses.",
};

export const contactPage = {
  label: "Contact",
  title: "Get in touch.",
  text: "A question or an idea? Email us or request a quote straight away. You'll hear back within one business day.",
  options: [
    {
      key: "email",
      label: "Email",
      value: "info@axaweb.nl",
      href: "mailto:info@axaweb.nl",
      text: "For questions, ideas or an introduction.",
    },
    {
      key: "offerte",
      label: "Quote",
      value: "Request a quote",
      href: "/offerte",
      text: "Pick your plan and receive a personal quote.",
    },
    {
      key: "reactie",
      label: "Response time",
      value: "Within one business day",
      text: "We reply personally to every message.",
    },
  ],
  faq: {
    title: "Frequently asked questions",
    items: [
      {
        question: "What does a website cost?",
        answer: `A website subscription starts from ${price.subscriptionMonthly} per month, buying a website from ${price.oneTimeFrom} one-time. All prices are starting prices, excluding ${price.vatRate} VAT.`,
      },
      {
        question: "What is the difference between a subscription and buying a website?",
        answer:
          "With a subscription you pay a fixed amount per month and hosting, SSL and technical maintenance are included. When you buy a website you pay once and add hosting, email and maintenance separately.",
      },
      {
        question: "What do I need to provide?",
        answer: "Your texts, photos and logo. We turn them into a website, and then you tell us what should change.",
      },
      {
        question: "Can I add pages or features later?",
        answer: `Yes. An extra page starts from ${extraPage}. Larger additions, such as an online shop or integrations, are priced separately in a quote.`,
      },
      {
        question: "How quickly will I hear back?",
        answer: "You'll get a personal reply to your message or request within one business day.",
      },
    ],
  },
};

export const aboutPage = {
  label: "About",
  title: "We are AxaWeb.",
  text: "We design and build websites for business owners. Personal, fast and clearly priced.",
  story: {
    title: "Who we are",
    paragraphs: [
      "AxaWeb is a web studio from the Netherlands. We build websites for business owners who want to look good online, without hassle and with a price that is clear up front.",
      "From hair salons to driving schools: the websites we build are live, for real businesses and their customers.",
    ],
  },
  stats: {
    projects: "websites live",
    response: { value: "1 business day", label: "until you hear back" },
    price: { label: "per month for a website subscription" },
  },
  values: {
    title: "What we stand for",
    items: [
      {
        title: "Personal",
        text: "We think along about what your business needs and keep you informed, from the first conversation to launch.",
      },
      {
        title: "Fast",
        text: "A reply within one business day, and a website that loads quickly on every device.",
      },
      {
        title: "Clear",
        text: "Starting prices on the site and a clear quote up front, so you know where you stand.",
      },
    ],
  },
  work: {
    text: "Curious what we make?",
    link: { label: "See our projects", href: "/projecten" },
  },
};

/**
 * Quote page (/en/quote). Plans, prices and add-ons come from
 * content/pricing-view.js; only the questions and fixed copy live here.
 */
export const quotePage = {
  label: "Quote",
  title: "Request a quote.",
  text: "A few short questions. You'll get a personal quote within one business day.",
  progress: "Step {current} of {total}",
  next: "Next",
  back: "Back",
  steps: [
    { key: "keuze", short: "Choice", title: "What are you looking for?" },
    { key: "pakket", short: "Plan", title: "What do you need?" },
    { key: "planning", short: "Plans", title: "Tell us about your plans." },
    { key: "gegevens", short: "Details", title: "Where should we send the quote?" },
  ],
  planLabel: "Plan",
  planError: "Choose a plan.",
  noPlans: "We'll price this to fit. Pick what you need below.",
  addonsLabel: "Add-ons",
  addonsHint: "Optional",
  domain: {
    label: "Do you already have a domain name?",
    options: [
      { value: "ja", label: "Yes" },
      { value: "nee", label: "Not yet" },
    ],
    nameLabel: "Which domain name?",
    placeholder: "yourbusiness.com",
  },
  timing: {
    label: "When would you like to start?",
    options: [
      { value: "asap", label: "As soon as possible" },
      { value: "1-3", label: "Within 1 to 3 months" },
      { value: "orientatie", label: "Just exploring" },
    ],
  },
  note: {
    label: "Short project description",
    placeholder: "For example what kind of business you run and what your website should do.",
  },
  summary: {
    title: "Your request",
    model: "Choice",
    plan: "Plan",
    term: "Contract term",
    addons: "Add-ons",
    timing: "Start",
    domain: "Domain name",
    note: "Project description",
    estimate: "Price estimate",
    perMonth: "Per month",
    oneTime: "One-time",
    perYear: "Per year",
    onRequest: "On request",
    empty: "Not chosen yet",
    disclaimer: "Estimate based on starting prices. The final price depends on the scope of your project.",
    vat: `All prices exclude ${price.vatRate} VAT.`,
  },
  messageTitle: "Quote request via the website",
  submit: "Send request",
};
