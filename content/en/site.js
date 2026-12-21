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
      cta: { label: "Choose the subscription", href: "/contact?type=abonnement" },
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
      cta: { label: "Request a quote", href: "/contact?type=op-maat" },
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
    primary: { label: "Schedule an intro call", href: "/contact" },
    secondary: { label: "See our work", href: "/projecten" },
  },
  work: {
    label: "Work",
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
    text: "Send us a message. You'll hear back within one business day.",
    button: { label: "Send a message", href: "/contact" },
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
  label: "Work",
  title: "Our work.",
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
    pricesText: "Want to see the prices first?",
    pricesLink: { label: "View pricing", href: "/pakketten" },
  },
};
