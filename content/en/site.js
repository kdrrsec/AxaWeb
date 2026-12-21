/*
 * Page copy (EN). Short and concrete. Amounts and plan contents come from
 * data/pricing.js (via content/pricing-view.js). Do not add without
 * approval: notice periods, ownership and other contract terms.
 */
import { priceLabels, pricing, formatEuro } from "../../data/pricing.js";

const price = priceLabels("en");
const hostingFrom = formatEuro(Math.min(...pricing.hosting.filter((h) => h.price).map((h) => h.price)), "en");

export const nav = [
  { key: "werk", href: "/projecten" },
  { key: "prijzen", href: "/pakketten" },
  { key: "werkwijze", href: "/#werkwijze" },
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
  process: {
    label: "Process",
    title: "How it works.",
    steps: [
      {
        title: "Get acquainted",
        text: "You tell us about your business and what you need. Together we pick the option that fits.",
      },
      {
        title: "Design and build",
        text: "You send your texts, photos and logo. We turn them into a website.",
      },
      {
        title: "Feedback",
        text: "You review the website and tell us what should change. We adjust it.",
      },
      {
        title: "Live",
        text: "Your website goes online. Questions afterwards? You know where to find us.",
      },
    ],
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
  title: "Let's get acquainted.",
  text: "Tell us briefly what you're looking for. You'll get a personal reply within one business day.",
  aside: {
    emailLabel: "Email",
    responseLabel: "Response time",
    responseValue: "Within one business day",
    pricesText: "Want a quote right away?",
    pricesLink: { label: "Request a quote", href: "/offerte" },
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
