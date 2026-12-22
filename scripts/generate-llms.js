/*
 * Schrijft llms.txt: een korte, feitelijke samenvatting van AxaWeb voor
 * AI-zoekmachines en assistenten (GEO). Prijzen en pakketten komen uit
 * data/pricing.js via content/pricing-view.js, zodat dit altijd klopt.
 */
import { writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { siteUrl, organizationEmail } from "../i18n/config.js";
import { pricingView } from "../content/pricing-view.js";
import { formatEuro, pricing } from "../data/pricing.js";
import * as nl from "../content/nl/site.js";
import { getProjects } from "../js/data/projects.js";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");

export function renderLlmsTxt() {
  const view = pricingView("nl");
  const sub = view.subscription.plans
    .map((plan) => `${plan.name} ${plan.prices["12"]}`)
    .join(", ");
  const subMonthly = view.subscription.plans
    .map((plan) => `${plan.name} ${plan.prices.monthly}`)
    .join(", ");
  const oneTime = view.oneTime.plans.map((plan) => `${plan.name} ${plan.price}`).join(", ");
  const extras = view.extras.map((extra) => `- ${extra.label}: ${extra.price}`).join("\n");
  const services = nl.home.services.items.map((item) => `- ${item.title}: ${item.text}`).join("\n");
  const projects = getProjects("nl")
    .map((project) => `- [${project.name}](${siteUrl}/projecten/${project.slug}): ${project.summary}`)
    .join("\n");

  return `# AxaWeb

> AxaWeb ontwerpt en bouwt websites voor ondernemers in Nederland. Kies een websiteabonnement vanaf ${view.subscription.from} per maand of koop een website vanaf ${view.oneTime.from} eenmalig. Alle prijzen zijn vanafprijzen, exclusief ${pricing.vatRate}% btw.

## Diensten

${services}

## Prijzen

- Websiteabonnement, 12 maanden vast (per maand): ${sub}. Hosting, SSL en technisch onderhoud inbegrepen; geen eenmalige ontwikkelkosten voor een standaardwebsite.
- Websiteabonnement, maandelijks opzegbaar (per maand): ${subMonthly}.
- Website kopen (eenmalig): ${oneTime}. Hosting, zakelijke e-mail en onderhoud worden los aangeboden.
- Webshop, maatwerk en complexe integraties: prijs op aanvraag.

### Extra diensten

${extras}

## Belangrijke pagina's

- [Prijzen](${siteUrl}/pakketten): websiteabonnement en website kopen, met alle pakketten.
- [Offerte aanvragen](${siteUrl}/offerte): kies aankoopmodel, pakket en uitbreidingen.
- [Projecten](${siteUrl}/projecten): websites die AxaWeb heeft gebouwd.
- [Over ons](${siteUrl}/over-ons): wie AxaWeb is en hoe we werken.
- [Contact](${siteUrl}/contact): contactgegevens en veelgestelde vragen.
- [English version](${siteUrl}/en): the same information in English (prices ${formatEuro(pricing.subscription.plans[0].prices["12"], "en")} per month and up).

## Projecten

${projects}

## Contact

- E-mail: ${organizationEmail}
- KvK: 42034869
- Reactietijd: binnen één werkdag
`;
}

export function generateLlmsTxt() {
  const text = renderLlmsTxt();
  writeFileSync(join(root, "llms.txt"), text, "utf8");
  return text;
}

if (import.meta.url === `file://${process.argv[1]}`) generateLlmsTxt();
