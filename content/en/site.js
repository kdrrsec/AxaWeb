/*
 * Page copy (EN). Short and concrete. Amounts come from data/pricing.js.
 * Do not add without approval: contract terms, cancellation, ownership and
 * included services.
 */
import { priceLabels } from "../../data/pricing.js";

const price = priceLabels("en");

export const nav = [
  { key: "werk", href: "/projecten" },
  { key: "prijzen", href: "/pakketten" },
  { key: "werkwijze", href: "/#werkwijze" },
  { key: "contact", href: "/contact" },
];

export const offers = {
  label: "Pricing",
  title: "Two ways to get started.",
  vatNote: `All prices exclude ${price.vatRate} VAT.`,
  items: [
    {
      id: "abonnement",
      name: "Website subscription",
      from: "From",
      price: price.subscriptionMonthly,
      unit: "per month, excl. VAT",
      text: "A professional website for a fixed, low monthly fee. The affordable way to look good online.",
      note: "Need a bigger website, extra features or integrations? We'll price that separately.",
      cta: { label: "Start your website", href: "/offerte?type=abonnement" },
    },
    {
      id: "op-maat",
      name: "Custom website",
      from: "From",
      price: price.customOneTime,
      unit: "one-time, excl. VAT",
      text: "A website we design and build entirely for your business. You pay once for development.",
      extra: {
        label: "Hosting and maintenance",
        price: price.hostingMonthly,
        unit: "per month, excl. VAT",
      },
      cta: { label: "Request a quote", href: "/offerte?type=op-maat" },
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
    text: "Put your website together in four short steps. You'll hear back within one business day.",
    button: { label: "Start your website", href: "/offerte" },
  },
};

export const pricingPage = {
  label: "Pricing",
  title: "Clear pricing.",
  text: `Choose a website subscription or have a custom website built. All amounts exclude ${price.vatRate} VAT.`,
  facts: {
    title: "Good to know",
    items: [
      {
        question: "Do prices include VAT?",
        answer: `No. ${price.vatRate} VAT is added to all amounts.`,
      },
      {
        question: "What if I need more?",
        answer:
          "A bigger website, extra features or advanced integrations are priced separately. You'll receive a clear quote up front.",
      },
      {
        question: "Is hosting included with a custom website?",
        answer: `No. Hosting and maintenance cost ${price.hostingMonthly} per month, separate from the one-time development price.`,
      },
      {
        question: "How quickly will I hear back?",
        answer: "You'll get a personal reply to your request within one business day.",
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
    pricesLink: { label: "Put your website together", href: "/offerte" },
  },
};

/**
 * Quote wizard (/en/quote). Prices only come from the central pricing config;
 * extra features get no amount of their own but a price in the quote.
 */
export const quotePage = {
  label: "Quote",
  title: "Put your website together.",
  text: "Four short questions. You'll get a personal quote within one business day.",
  progress: "Step {current} of {total}",
  next: "Next",
  back: "Back",
  steps: [
    { key: "keuze", short: "Choice", title: "What are you looking for?" },
    { key: "wensen", short: "Needs", title: "What should your website do?" },
    { key: "planning", short: "Plans", title: "Tell us about your plans." },
    { key: "gegevens", short: "Details", title: "Where should we send the quote?" },
  ],
  choices: [
    {
      value: "abonnement",
      name: "Website subscription",
      price: `From ${price.subscriptionMonthly}`,
      unit: "per month",
      text: "A professional website for a fixed monthly fee.",
    },
    {
      value: "op-maat",
      name: "Custom website",
      price: `From ${price.customOneTime}`,
      unit: "one-time",
      text: "Designed and built entirely for your business.",
      extra: `hosting and maintenance ${price.hostingMonthly} per month`,
    },
    {
      value: "anders",
      name: "Help me choose",
      text: "Not sure yet? We'll think along and advise what fits.",
    },
  ],
  pages: {
    label: "Roughly how many pages?",
    options: [
      { value: "1", label: "1 page" },
      { value: "2-5", label: "2 to 5" },
      { value: "6-10", label: "6 to 10" },
      { value: "10+", label: "More than 10", extra: true },
      { value: "?", label: "Not sure yet" },
    ],
  },
  features: {
    label: "What do you need?",
    hint: "Pick whatever applies.",
    options: [
      { value: "contactformulier", label: "Contact form" },
      { value: "afspraken", label: "Online booking", extra: true },
      { value: "webshop", label: "Online shop", extra: true },
      { value: "meertalig", label: "Multiple languages", extra: true },
      { value: "blog", label: "Blog or news" },
      { value: "galerij", label: "Photos or portfolio" },
    ],
  },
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
    label: "Anything else we should know?",
    placeholder: "For example what kind of business you run or which websites you like.",
  },
  summary: {
    title: "Your request",
    choice: "Choice",
    price: "Starting price",
    pages: "Pages",
    features: "Features",
    timing: "Start",
    domain: "Domain name",
    note: "Notes",
    empty: "Not chosen yet",
    priceAdvice: "Included in the quote",
    extraNote:
      "A bigger website, online booking, an online shop or multiple languages are priced separately. You'll see the price up front in the quote.",
    vat: `All prices exclude ${price.vatRate} VAT.`,
  },
  messageTitle: "Quote request via the website wizard",
  submit: "Send request",
};
