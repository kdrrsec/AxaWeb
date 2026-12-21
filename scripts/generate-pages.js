/*
 * Genereert alle pagina's van axaweb.nl (NL en EN): home, prijzen, werk,
 * casepagina's, contact en 404. Juridische pagina's: generate-legal-pages.js.
 *
 * Teksten: content/{locale}/site.js en content/{locale}/projects.js.
 * Bedragen: data/pricing.js. UI-teksten: messages/{locale}/*.json.
 */
import { writeFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { createChrome, escapeHtml, ctaButton, secondaryButton, textLink, lucide } from "./site-chrome.js";
import { defaultLocale, englishLocaleLive, locales, siteUrl } from "../i18n/config.js";
import { localizedPath } from "../i18n/routing.js";
import {
  canonicalUrl,
  buildJsonLdGraph,
  buildOrganizationNode,
  buildWebSiteNode,
  buildBreadcrumbList,
  buildFaqPage,
  buildContactPageNode,
  buildCreativeWorkNode,
} from "../i18n/seo.js";
import { getProjects, getNextProject } from "../js/data/projects.js";
import { pricing } from "../data/pricing.js";
import { pricingView } from "../content/pricing-view.js";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");

/** Volgorde van projecten: nieuwste eerst. De eerste vier staan op de homepage. */
const projectOrder = [
  "kadirs-hairstyle",
  "autorijschool-yorulmaz",
  "bandendepot",
  "axanet",
  "kapsalon-zafer",
  "viralon",
];
const HOME_PROJECT_COUNT = 4;

/** Projecten in de hero: groot desktopbeeld en een telefoon ernaast. */
const heroShowcase = { desktop: "kadirs-hairstyle", mobile: "autorijschool-yorulmaz" };

const arrow = lucide("arrow-right", "icon-arrow");

function orderedProjects(locale) {
  const all = getProjects(locale);
  const bySlug = new Map(all.map((project) => [project.slug, project]));
  const ordered = projectOrder.map((slug) => bySlug.get(slug)).filter(Boolean);
  return [...ordered, ...all.filter((project) => !projectOrder.includes(project.slug))];
}

function picture(webp, jpg, alt, { width, height, eager = false, sizes } = {}) {
  const loading = eager ? 'fetchpriority="high"' : 'loading="lazy"';
  return `<picture>
            <source srcset="${webp}" type="image/webp"${sizes ? ` sizes="${sizes}"` : ""} />
            <img src="${jpg}" alt="${escapeHtml(alt)}" width="${width}" height="${height}" ${loading} decoding="async" />
          </picture>`;
}

/** Screenshot in een laptop: scherm met rand en camera, en een onderkant met uitsparing. */
function laptopFrame(inner, extraClass = "") {
  return `<div class="laptop${extraClass ? ` ${extraClass}` : ""}">
          <div class="laptop__lid"><div class="laptop__screen">${inner}</div></div>
          <div class="laptop__base" aria-hidden="true"></div>
        </div>`;
}

function phoneFrame(inner, extraClass = "") {
  return `<div class="phone${extraClass ? ` ${extraClass}` : ""}"><div class="phone__screen">${inner}</div></div>`;
}

export function renderSite(locale) {
  const chrome = createChrome(locale);
  const { t, tf, content, pathFor, seoFor, renderDocument, messages } = chrome;
  const seoMessages = messages.seo || {};
  const projects = orderedProjects(locale);
  const view = pricingView(locale);
  const out = [];

  const baseNodes = () => [buildOrganizationNode(seoMessages, locale), buildWebSiteNode(seoMessages, locale)];

  const breadcrumbNode = (pathname, items) =>
    buildBreadcrumbList(
      [{ label: t("breadcrumb.home"), href: localizedPath("/", locale) }, ...items],
      localizedPath(pathname, locale)
    );

  /* ---------- Bouwstenen ---------- */

  const sectionLabel = (label, index) =>
    `<p class="section-label">${index ? `<span class="section-label__index">${index}</span>` : ""}${escapeHtml(label)}</p>`;

  const link = (item, options = {}) => textLink({ href: pathFor(item.href), label: item.label, ...options });

  function pageHead({ label, title, text, breadcrumb }) {
    const crumbs = breadcrumb
      ? `<nav class="breadcrumb" aria-label="${escapeHtml(t("breadcrumb.ariaLabel"))}"><a href="${pathFor("/")}">${escapeHtml(t("breadcrumb.home"))}</a>${breadcrumb
          .map((crumb) =>
            crumb.href
              ? `<span aria-hidden="true">/</span><a href="${pathFor(crumb.href)}">${escapeHtml(crumb.label)}</a>`
              : `<span aria-hidden="true">/</span><span aria-current="page">${escapeHtml(crumb.label)}</span>`
          )
          .join("")}</nav>`
      : "";
    return `    <section class="page-head" aria-labelledby="page-title">
      <div class="container">
        ${crumbs}
        ${sectionLabel(label)}
        <h1 id="page-title" class="page-head__title">${escapeHtml(title)}</h1>
        ${text ? `<p class="page-head__text">${escapeHtml(text)}</p>` : ""}
      </div>
    </section>`;
  }

  function workCard(project, { large = false } = {}) {
    const href = pathFor(`/projecten/${project.slug}`);
    return `
        <article class="work-card${large ? " work-card--large" : ""} reveal">
          <a class="work-card__link" href="${href}">
            <div class="work-card__media">
              ${laptopFrame(picture(project.images.desktop, project.images.desktopJpg, project.images.altDesktop, { width: 1600, height: 1000 }))}
            </div>
            <div class="work-card__meta">
              <h3 class="work-card__title">${escapeHtml(project.name)}</h3>
              <p class="work-card__category">${escapeHtml(project.category)}</p>
              <span class="work-card__arrow" aria-hidden="true">${arrow}</span>
            </div>
          </a>
        </article>`;
  }

  function offersBlock({ headingTag = "h2", withHeader = true, id = "prijzen", index = "02" } = {}) {
    const { offers } = content;
    const items = offers.items
      .map((offer) => {
        const extra = offer.extra
          ? `
            <div class="offer__extra">
              <span class="offer__extra-label">${escapeHtml(offer.extra.label)}</span>
              <span class="offer__extra-price"><strong>${escapeHtml(offer.extra.price)}</strong> ${escapeHtml(offer.extra.unit)}</span>
            </div>`
          : "";
        const note = offer.note ? `<p class="offer__note">${escapeHtml(offer.note)}</p>` : "";
        return `
          <article class="offer offer--${offer.id} reveal" id="${offer.id}">
            <h3 class="offer__name">${escapeHtml(offer.name)}</h3>
            <p class="offer__price">
              <span class="offer__from">${escapeHtml(offer.from)}</span>
              <strong class="offer__amount">${escapeHtml(offer.price)}</strong>
              <span class="offer__unit">${escapeHtml(offer.unit)}</span>
            </p>
            <p class="offer__text">${escapeHtml(offer.text)}</p>${extra}
            ${note}
            ${(offer.id === "abonnement" ? ctaButton : secondaryButton)({ href: pathFor(offer.cta.href), label: offer.cta.label, tone: "dark", className: "offer__cta" })}
          </article>`;
      })
      .join("");

    const header = withHeader
      ? `<div class="section-head section-head--split">
          ${sectionLabel(offers.label, index)}
          <${headingTag} id="${id}-title" class="section-title">${escapeHtml(offers.title)}</${headingTag}>
        </div>`
      : "";

    return `    <section class="section section--navy" id="${id}"${withHeader ? ` aria-labelledby="${id}-title"` : ` aria-label="${escapeHtml(offers.label)}"`}>
      <div class="container">
        ${header}
        <div class="offers">${items}
        </div>
        <p class="offers__vat">${escapeHtml(offers.vatNote)}</p>
      </div>
    </section>`;
  }

  function ctaBand() {
    const { contact } = content.home;
    return `    <section class="cta-band" aria-labelledby="cta-title">
      <div class="container cta-band__inner">
        <h2 id="cta-title" class="cta-band__title">${escapeHtml(contact.title)}</h2>
        <div class="cta-band__side">
          <p class="cta-band__text">${escapeHtml(contact.text)}</p>
          <div class="cta-band__actions">
            ${ctaButton({ href: pathFor(contact.button.href), label: contact.button.label, tone: "blue" })}
            ${textLink({ href: "mailto:info@axaweb.nl", label: "info@axaweb.nl", tone: "dark" })}
          </div>
        </div>
      </div>
    </section>`;
  }

  /* ---------- Home ---------- */

  function homePage() {
    const { hero, work, process } = content.home;
    const bySlug = new Map(projects.map((project) => [project.slug, project]));
    const showDesktop = bySlug.get(heroShowcase.desktop);
    const showMobile = bySlug.get(heroShowcase.mobile);

    const { services } = content.home;
    const serviceCards = services.items
      .map(
        (item) => `
          <article class="service reveal">
            <span class="service__icon">${lucide(item.icon)}</span>
            <h3 class="service__title">${escapeHtml(item.title)}</h3>
            <p class="service__text">${escapeHtml(item.text)}</p>
          </article>`
      )
      .join("");

    /*
     * Werkwijze als cirkel: vijf stappen op een ring (desktop), als tijdlijn
     * op kleinere schermen. Posities als percentages van het vlak.
     */
    const total = process.steps.length;
    const ring = { cx: 50, cy: 50, rx: 23, ry: 34.5 };
    const cycleSteps = process.steps
      .map((step, index) => {
        const angle = -90 + (360 / total) * index;
        const rad = (angle * Math.PI) / 180;
        const x = +(ring.cx + ring.rx * Math.cos(rad)).toFixed(2);
        const y = +(ring.cy + ring.ry * Math.sin(rad)).toFixed(2);
        const side = x >= 50 ? "right" : "left";
        return `
          <li class="cycle__step cycle__step--${side} reveal" style="--x:${x}%;--y:${y}%">
            <span class="cycle__node">${lucide(step.icon)}</span>
            <div class="cycle__card">
              <span class="cycle__num">${String(index + 1).padStart(2, "0")}</span>
              <h3 class="cycle__title">${escapeHtml(step.title)}</h3>
              <p class="cycle__text">${escapeHtml(step.text)}</p>
            </div>
          </li>`;
      })
      .join("");

    const main = `    <section class="hero" aria-labelledby="hero-title">
      <div class="container">
        <h1 id="hero-title" class="hero__title">${escapeHtml(hero.title)}</h1>
        <div class="hero__row">
          <div class="hero__intro">
            <p class="hero__text">${escapeHtml(hero.text)}</p>
            <div class="hero__actions">
              ${ctaButton({ href: pathFor(hero.primary.href), label: hero.primary.label })}
              ${secondaryButton({ href: pathFor(hero.secondary.href), label: hero.secondary.label })}
            </div>
          </div>
          <a class="hero__price" href="${pathFor("/pakketten")}">
            <span class="hero__price-label">${escapeHtml(hero.priceLabel)} ${escapeHtml(hero.priceFrom)}</span>
            <strong class="hero__price-amount">${escapeHtml(hero.price)}</strong>
            <span class="hero__price-unit">${escapeHtml(hero.priceUnit)}</span>
          </a>
        </div>
      </div>
      <div class="hero__showcase container" aria-hidden="true">
        ${laptopFrame(picture(showDesktop.images.desktop, showDesktop.images.desktopJpg, "", { width: 1600, height: 1000, eager: true }), "hero__laptop")}
        ${phoneFrame(picture(showMobile.images.mobile, showMobile.images.mobileJpg, "", { width: 780, height: 1688, eager: true }), "hero__phone")}
      </div>
    </section>

    <section class="section" id="werk" aria-labelledby="werk-title">
      <div class="container">
        <div class="section-head section-head--split">
          ${sectionLabel(work.label, "01")}
          <h2 id="werk-title" class="section-title">${escapeHtml(work.title)}</h2>
          <div class="section-head__aside">
            <p class="section-text">${escapeHtml(work.text)}</p>
            ${link(work.link)}
          </div>
        </div>
        <div class="work-grid">${projects
          .slice(0, HOME_PROJECT_COUNT)
          .map((project) => workCard(project))
          .join("")}
        </div>
      </div>
    </section>

    <section class="section" id="diensten" aria-labelledby="diensten-title">
      <div class="container">
        <div class="section-head section-head--split">
          ${sectionLabel(services.label, "02")}
          <h2 id="diensten-title" class="section-title">${escapeHtml(services.title)}</h2>
          <div class="section-head__aside">${link(services.link)}</div>
        </div>
        <div class="services">${serviceCards}
        </div>
      </div>
    </section>

${offersBlock({ index: "03" })}

    <section class="section" id="werkwijze" aria-labelledby="werkwijze-title">
      <div class="container">
        <div class="section-head section-head--split">
          ${sectionLabel(process.label, "04")}
          <h2 id="werkwijze-title" class="section-title">${escapeHtml(process.title)}</h2>
          <div class="section-head__aside"><p class="section-text">${escapeHtml(process.text)}</p></div>
        </div>
        <div class="cycle">
          <div class="cycle__ring" aria-hidden="true">
            <svg viewBox="0 0 100 100" preserveAspectRatio="none"><circle class="cycle__track" cx="50" cy="50" r="49" /><circle class="cycle__arc" cx="50" cy="50" r="49" pathLength="100" /></svg>
          </div>
          <div class="cycle__center">
            <p class="cycle__kicker">${escapeHtml(process.center.kicker)}</p>
            <p class="cycle__big">${escapeHtml(process.center.title)}</p>
            ${ctaButton({ href: pathFor(process.cta.href), label: process.cta.label, size: "sm" })}
          </div>
          <ol class="cycle__steps">${cycleSteps}
          </ol>
        </div>
        <div class="process-terms reveal">
          <div class="process-terms__intro">
            <h3 class="process-terms__title">${escapeHtml(process.terms.title)}</h3>
            <p class="process-terms__text">${escapeHtml(process.terms.text)}</p>
          </div>
          <div>
            <ul class="process-terms__list">${process.terms.items.map((item) => `<li>${escapeHtml(item)}</li>`).join("")}</ul>
            <p class="process-terms__note">${escapeHtml(process.terms.note)}</p>
          </div>
        </div>
      </div>
    </section>

${ctaBand()}`;

    const seo = seoFor("home");
    return {
      file: "index.html",
      html: renderDocument({
        ...seo,
        pathname: "/",
        pageId: "home",
        main,
        preloadImages: [showDesktop.images.desktop],
        jsonLd: buildJsonLdGraph(baseNodes()),
      }),
    };
  }

  /* ---------- Prijzen ---------- */

  function offerNodes() {
    const url = canonicalUrl("/pakketten", locale);
    const provider = { "@id": `${siteUrl}/#organization` };
    const spec = (price, unitText) => ({
      "@type": "UnitPriceSpecification",
      price,
      priceCurrency: pricing.currency,
      valueAddedTaxIncluded: false,
      ...(unitText ? { unitText } : {}),
    });
    const terms = view.text.terms;
    return [
      {
        "@type": "Service",
        name: view.subscription.name,
        description: view.subscription.text,
        url: `${url}#abonnement`,
        provider,
        offers: view.subscription.plans.flatMap((plan) =>
          ["12", "monthly"].map((term) => ({
            "@type": "Offer",
            name: `${plan.name} (${terms[term].label})`,
            priceSpecification: spec(plan.amounts[term], "MONTH"),
          }))
        ),
      },
      {
        "@type": "Service",
        name: view.oneTime.name,
        description: view.oneTime.text,
        url: `${url}#kopen`,
        provider,
        offers: view.oneTime.plans.map((plan) => ({
          "@type": "Offer",
          name: plan.name,
          priceSpecification: spec(plan.amount),
        })),
      },
    ];
  }

  function planCard(plan, { model, term }) {
    const page = content.pricingPage;
    const isSub = model === "abonnement";
    const href = (t) => pathFor(`/offerte?model=${model}&pakket=${plan.id}${isSub ? `&looptijd=${t}` : ""}`);
    const amount = isSub
      ? `<strong class="plan__amount" data-term-text data-12="${escapeHtml(plan.prices["12"])}" data-monthly="${escapeHtml(plan.prices.monthly)}">${escapeHtml(plan.prices[term])}</strong>`
      : `<strong class="plan__amount">${escapeHtml(plan.price)}</strong>`;
    const termNote = isSub
      ? `<p class="plan__term" data-term-text data-12="${escapeHtml(view.text.terms["12"].note)}" data-monthly="${escapeHtml(view.text.terms.monthly.note)}">${escapeHtml(view.text.terms[term].note)}</p>`
      : "";
    const ctaOptions = {
      href: href(term),
      label: page.planCta.replace("{plan}", plan.name),
      className: "plan__cta",
      attrs: isSub ? `data-term-href data-12="${href("12")}" data-monthly="${href("monthly")}"` : "",
    };
    return `
            <article class="plan${plan.recommended ? " plan--recommended" : ""}" data-pricing-card>
              <div class="plan__head">
                <h3 class="plan__name">${escapeHtml(plan.name)}</h3>
                ${plan.recommended ? `<span class="plan__flag">${escapeHtml(view.text.recommended)}</span>` : ""}
              </div>
              <p class="plan__price">
                <span class="plan__from">${escapeHtml(view.text.From)}</span>
                ${amount}
                <span class="plan__unit">${escapeHtml(isSub ? view.text.billing.monthly : view.text.billing.oneTime)}</span>
              </p>
              ${termNote}
              <ul class="plan__features">${plan.features.map((feature) => `<li>${escapeHtml(feature)}</li>`).join("")}</ul>
              ${(plan.recommended ? ctaButton : secondaryButton)(ctaOptions)}
            </article>`;
  }

  function priceList(items) {
    return `<dl class="price-list">${items
      .map(
        (item) => `
              <div class="price-list__row"><dt>${escapeHtml(item.label)}</dt><dd>${escapeHtml(item.price)}</dd></div>`
      )
      .join("")}
            </dl>`;
  }

  function pricingPage() {
    const page = content.pricingPage;
    const term = view.subscription.defaultTerm;
    const t = view.text;
    const facts = page.facts.items
      .map(
        (item) => `
          <div class="fact reveal">
            <dt class="fact__q">${escapeHtml(item.question)}</dt>
            <dd class="fact__a">${escapeHtml(item.answer)}</dd>
          </div>`
      )
      .join("");

    const termSwitch = `
            <fieldset class="term-switch" data-term-switch>
              <legend class="visually-hidden">${escapeHtml(t.terms.legend)}</legend>
              ${["12", "monthly"]
                .map(
                  (id) =>
                    `<label class="term-switch__option"><input type="radio" name="term" value="${id}"${id === term ? " checked" : ""} /><span>${escapeHtml(t.terms[id].label)}</span></label>`
                )
                .join("")}
            </fieldset>`;

    const main = `${pageHead({ label: page.label, title: page.title, text: page.text })}

    <section class="section section--tight pricing" aria-label="${escapeHtml(page.label)}" data-pricing>
      <div class="container">
        <div class="model-switch" role="tablist" aria-label="${escapeHtml(page.switchLabel)}">
          <a class="model-switch__option" href="#abonnement" id="tab-abonnement" role="tab" aria-controls="abonnement" aria-selected="true" data-model-tab="abonnement">
            <span class="model-switch__name">${escapeHtml(view.subscription.name)}</span>
            <span class="model-switch__price">${escapeHtml(t.from)} <strong>${escapeHtml(view.subscription.from)}</strong> ${escapeHtml(t.billing.monthly)}</span>
          </a>
          <a class="model-switch__option" href="#kopen" id="tab-kopen" role="tab" aria-controls="kopen" aria-selected="false" data-model-tab="kopen">
            <span class="model-switch__name">${escapeHtml(view.oneTime.name)}</span>
            <span class="model-switch__price">${escapeHtml(t.from)} <strong>${escapeHtml(view.oneTime.from)}</strong> ${escapeHtml(t.billing.oneTime)}</span>
          </a>
        </div>

        <div class="model-panel is-active" id="abonnement" role="tabpanel" aria-labelledby="tab-abonnement" data-model-panel="abonnement">
          <div class="model-panel__head">
            <div>
              <h2 class="model-panel__title">${escapeHtml(view.subscription.name)}</h2>
              <p class="model-panel__text">${escapeHtml(view.subscription.text)}</p>
            </div>
            ${termSwitch}
          </div>
          <p class="model-panel__explain">${escapeHtml(t.terms.explain)}</p>
          <div class="plans">${view.subscription.plans.map((plan) => planCard(plan, { model: "abonnement", term })).join("")}
          </div>
          <p class="plans__note">${escapeHtml(t.noSetup)} ${escapeHtml(view.vat)}</p>
        </div>

        <div class="model-panel" id="kopen" role="tabpanel" aria-labelledby="tab-kopen" data-model-panel="kopen">
          <div class="model-panel__head">
            <div>
              <h2 class="model-panel__title">${escapeHtml(view.oneTime.name)}</h2>
              <p class="model-panel__text">${escapeHtml(view.oneTime.text)}</p>
            </div>
          </div>
          <div class="plans">${view.oneTime.plans.map((plan) => planCard(plan, { model: "eenmalig" })).join("")}
          </div>
          <p class="plans__note">${escapeHtml(t.oneTimeNote)} ${escapeHtml(view.vat)}</p>
        </div>
      </div>
    </section>

    <section class="section section--tight" aria-label="${escapeHtml(page.extrasSection.title)}">
      <div class="container price-lists">
        <div class="price-lists__col">
          <h2 class="price-lists__title">${escapeHtml(page.requestSection.title)}</h2>
          <p class="price-lists__text">${escapeHtml(page.requestSection.text)}</p>
          ${priceList(view.requestItems)}
          ${ctaButton({ href: pathFor(page.requestSection.cta.href), label: page.requestSection.cta.label })}
        </div>
        <div class="price-lists__col">
          <h2 class="price-lists__title">${escapeHtml(page.extrasSection.title)}</h2>
          <p class="price-lists__text">${escapeHtml(page.extrasSection.text)}</p>
          ${priceList(view.extras)}
          <p class="plans__note">${escapeHtml(view.vat)}</p>
        </div>
      </div>
    </section>

    <section class="section" aria-labelledby="facts-title">
      <div class="container">
        <div class="section-head">
          <h2 id="facts-title" class="section-title">${escapeHtml(page.facts.title)}</h2>
        </div>
        <dl class="facts">${facts}
        </dl>
      </div>
    </section>

${ctaBand()}`;

    const seo = seoFor("pakketten");
    return {
      file: locale === "en" ? "packages.html" : "pakketten.html",
      html: renderDocument({
        ...seo,
        pathname: "/pakketten",
        navKey: "prijzen",
        pageId: "pakketten",
        main,
        jsonLd: buildJsonLdGraph([
          ...baseNodes(),
          breadcrumbNode("/pakketten", [{ label: page.label, href: localizedPath("/pakketten", locale) }]),
          buildFaqPage(page.facts.items),
          ...offerNodes(),
        ]),
      }),
    };
  }

  /* ---------- Werk ---------- */

  function workPage() {
    const page = content.workPage;
    const main = `${pageHead({ label: page.label, title: page.title, text: page.text })}

    <section class="section section--tight" aria-label="${escapeHtml(page.label)}">
      <div class="container">
        <div class="work-grid work-grid--all">${projects.map((project) => workCard(project)).join("")}
        </div>
      </div>
    </section>

${ctaBand()}`;

    const seo = seoFor("projecten");
    return {
      file: locale === "en" ? "projects.html" : "projecten.html",
      html: renderDocument({
        ...seo,
        pathname: "/projecten",
        navKey: "werk",
        pageId: "projecten",
        main,
        jsonLd: buildJsonLdGraph([
          ...baseNodes(),
          breadcrumbNode("/projecten", [{ label: page.label, href: localizedPath("/projecten", locale) }]),
        ]),
      }),
    };
  }

  /* ---------- Case ---------- */

  function casePage(project) {
    const next = getNextProject(project.slug, locale);
    const pathname = `/projecten/${project.slug}`;
    const liveHost = project.url.replace(/^https?:\/\//, "");
    const points = project.approach?.points || [];
    const built = points.length
      ? `
    <section class="section section--tight" aria-labelledby="built-title">
      <div class="container case-built reveal">
        <h2 id="built-title" class="case-built__title">${escapeHtml(t("case.built"))}</h2>
        <ul class="case-built__list">${points.map((point) => `<li>${escapeHtml(point)}</li>`).join("")}</ul>
      </div>
    </section>`
      : "";

    const main = `    <section class="case-head" aria-labelledby="page-title">
      <div class="container">
        <nav class="breadcrumb" aria-label="${escapeHtml(t("breadcrumb.ariaLabel"))}"><a href="${pathFor("/")}">${escapeHtml(t("breadcrumb.home"))}</a><span aria-hidden="true">/</span><a href="${pathFor("/projecten")}">${escapeHtml(t("nav.werk"))}</a><span aria-hidden="true">/</span><span aria-current="page">${escapeHtml(project.name)}</span></nav>
        <p class="section-label">${escapeHtml(project.category)}</p>
        <h1 id="page-title" class="page-head__title">${escapeHtml(project.name)}</h1>
        <div class="case-head__row">
          <p class="page-head__text">${escapeHtml(project.summary || project.intro)}</p>
          <dl class="case-meta">
            <div><dt>${escapeHtml(t("case.live"))}</dt><dd><a href="${project.url}" target="_blank" rel="noopener noreferrer" data-track="outbound_project">${escapeHtml(liveHost)}</a></dd></div>
            <div><dt>${escapeHtml(t("case.services"))}</dt><dd>${project.services.map(escapeHtml).join(", ")}</dd></div>
          </dl>
        </div>
      </div>
    </section>

    <section class="case-visual" aria-hidden="true">
      <div class="container case-visual__inner">
        ${laptopFrame(picture(project.images.desktop, project.images.desktopJpg, "", { width: 1600, height: 1000, eager: true }), "case-visual__laptop")}
        ${phoneFrame(picture(project.images.mobile, project.images.mobileJpg, "", { width: 780, height: 1688 }), "case-visual__phone")}
      </div>
    </section>

${built}

    <section class="section section--tight" aria-hidden="true">
      <div class="container">
        ${laptopFrame(picture(project.images.mid, project.images.midJpg, "", { width: 1600, height: 1000 }), "case-visual__wide reveal")}
      </div>
    </section>

    <section class="section section--tight next-project" aria-labelledby="next-title">
      <div class="container">
        <a class="next-project__link" href="${pathFor(`/projecten/${next.slug}`)}">
          <span class="section-label">${escapeHtml(t("case.nextProject"))}</span>
          <span id="next-title" class="next-project__name">${escapeHtml(next.name)}${arrow}</span>
        </a>
      </div>
    </section>

${ctaBand()}`;

    return {
      file: `${locale === "en" ? "projects" : "projecten"}/${project.slug}.html`,
      html: renderDocument({
        title: project.meta.title,
        description: project.meta.description,
        pathname,
        navKey: "werk",
        pageId: `case-${project.slug}`,
        ogImage: project.images.og,
        ogImageAlt: project.images.altDesktop,
        ogType: "article",
        main,
        preloadImages: [project.images.desktop],
        jsonLd: buildJsonLdGraph([
          ...baseNodes(),
          breadcrumbNode(pathname, [
            { label: t("nav.werk"), href: localizedPath("/projecten", locale) },
            { label: project.name, href: localizedPath(pathname, locale) },
          ]),
          buildCreativeWorkNode(project, locale),
        ]),
      }),
    };
  }

  /* ---------- Offerte (keuzehulp) ---------- */

  function quotePage() {
    const page = content.quotePage;
    const total = page.steps.length;
    const privacyHtml = escapeHtml(tf("labels.privacy")).replace(
      "{privacyLink}",
      `<a href="${pathFor("/privacy")}">${escapeHtml(tf("labels.privacyLink"))}</a>`
    );
    const req = `<span class="req" aria-hidden="true">${escapeHtml(tf("labels.required"))}</span>`;
    const opt = `<span class="opt">${escapeHtml(tf("labels.optional"))}</span>`;
    const chips = (name, type, options) =>
      options
        .map(
          (option) => `
                <label class="chip"><input type="${type}" name="${name}" value="${escapeHtml(option.value)}"${option.extra ? " data-extra" : ""} /><span>${escapeHtml(option.label)}</span></label>`
        )
        .join("");

    const quoteView = view.quote;
    const t = view.text;
    const choicePrice = {
      abonnement: `${t.From} ${view.subscription.from} ${t.billing.monthly}`,
      eenmalig: `${t.From} ${view.oneTime.from} ${t.billing.oneTime}`,
      webshop: t.onRequest,
      maatwerk: t.onRequest,
    };
    const choices = Object.entries(quoteView.models)
      .map(
        ([id, model]) => `
              <label class="choice">
                <input class="choice__input" type="radio" name="quoteModel" value="${id}" />
                <span class="choice__body">
                  <span class="choice__name">${escapeHtml(model.name)}</span>
                  ${choicePrice[id] ? `<span class="choice__price">${escapeHtml(choicePrice[id])}</span>` : ""}
                  <span class="choice__text">${escapeHtml(t.models[id].text)}</span>
                </span>
                <span class="choice__check" aria-hidden="true"></span>
              </label>`
      )
      .join("");

    const defaultTerm = view.subscription.defaultTerm;
    const planChoices = view.subscription.plans
      .map(
        (plan) => `
              <label class="choice choice--plan">
                <input class="choice__input" type="radio" name="quotePlan" value="${plan.id}" />
                <span class="choice__body">
                  <span class="choice__name">${escapeHtml(plan.name)}</span>
                  <span class="choice__price"><strong data-plan-price="${plan.id}">${escapeHtml(plan.prices[defaultTerm])}</strong> <span data-plan-unit>${escapeHtml(t.billing.monthly)}</span></span>
                  <span class="choice__text" data-plan-summary="${plan.id}">${escapeHtml(quoteView.plans.abonnement[plan.id].summary)}</span>
                </span>
                <span class="choice__check" aria-hidden="true"></span>
              </label>`
      )
      .join("");

    const termChips = ["12", "monthly"]
      .map(
        (id) => `
                <label class="chip"><input type="radio" name="quoteTerm" value="${id}"${id === defaultTerm ? " checked" : ""} /><span>${escapeHtml(t.terms[id].label)}</span></label>`
      )
      .join("");

    const addonChips = Object.entries(quoteView.addons)
      .map(
        ([id, label]) => `
                <label class="chip chip--addon" data-addon="${id}"><input type="checkbox" name="quoteAddons" value="${id}" /><span>${escapeHtml(label)}<small class="chip__note" data-addon-note></small></span></label>`
      )
      .join("");

    const stepHead = (index) => `
            <p class="quote-step__count">${escapeHtml(page.progress.replace("{current}", index + 1).replace("{total}", total))}</p>
            <h2 class="quote-step__title" id="quote-step-${index + 1}" tabindex="-1">${escapeHtml(page.steps[index].title)}</h2>`;

    const nav = (index) => `
            <div class="quote-nav">
              ${index > 0 ? `<button type="button" class="btn btn--text" data-quote-back>${escapeHtml(page.back)}</button>` : ""}
              ${index < total - 1 ? ctaButton({ label: page.next, attrs: "data-quote-next" }) : ""}
            </div>`;

    const progress = page.steps
      .map(
        (step, index) =>
          `<li class="quote-progress__item" data-quote-progress="${index}"><span class="quote-progress__num">${index + 1}</span><span class="quote-progress__label">${escapeHtml(step.short)}</span></li>`
      )
      .join("");

    const summaryRows = ["model", "plan", "term", "addons", "timing"]
      .map(
        (key) => `
              <div><dt>${escapeHtml(page.summary[key])}</dt><dd data-summary="${key}">${escapeHtml(page.summary.empty)}</dd></div>`
      )
      .join("");

    const clientData = {
      ...quoteView,
      summary: page.summary,
      planError: page.planError,
      messageTitle: page.messageTitle,
    };

    const main = `${pageHead({ label: page.label, title: page.title, text: page.text })}

    <section class="section section--tight quote-section" aria-label="${escapeHtml(page.label)}">
      <div class="container quote-layout">
        <form class="quote" id="contactForm" novalidate data-contact-form data-quote data-clarity-mask="True" aria-labelledby="page-title">
          <input type="hidden" name="formStartedAt" id="formStartedAt" value="" />
          <input type="hidden" name="sourcePage" id="sourcePage" value="${escapeHtml(localizedPath("/offerte", locale))}" />
          <input type="hidden" name="projectType" id="projectType" value="" />
          <textarea id="message" name="message" hidden></textarea>
          <div class="hp-field" aria-hidden="true">
            <label for="website">Website</label>
            <input type="text" id="website" name="website" tabindex="-1" autocomplete="off" />
          </div>

          <ol class="quote-progress" aria-hidden="true">${progress}</ol>

          <fieldset class="quote-step" data-quote-step="0" aria-labelledby="quote-step-1">${stepHead(0)}
            <div class="choices" role="radiogroup" aria-labelledby="quote-step-1">${choices}
            </div>
            <p class="field__error" id="projectTypeError" role="alert" hidden></p>${nav(0)}
          </fieldset>

          <fieldset class="quote-step" data-quote-step="1" aria-labelledby="quote-step-2">${stepHead(1)}
            <div class="quote-group" role="group" aria-labelledby="quote-plan-label" data-plan-group>
              <p class="quote-group__label" id="quote-plan-label">${escapeHtml(page.planLabel)}</p>
              <div class="choices choices--plans">${planChoices}
              </div>
              <p class="field__error" id="quotePlanError" role="alert" hidden></p>
            </div>
            <p class="quote-extra-note" data-no-plans hidden>${escapeHtml(page.noPlans)}</p>
            <div class="quote-group" role="group" aria-labelledby="quote-term-label" data-term-group>
              <p class="quote-group__label" id="quote-term-label">${escapeHtml(t.terms.legend)}</p>
              <div class="chips">${termChips}
              </div>
              <p class="field__hint">${escapeHtml(t.terms.explain)}</p>
            </div>
            <div class="quote-group" role="group" aria-labelledby="quote-addons-label">
              <p class="quote-group__label" id="quote-addons-label">${escapeHtml(page.addonsLabel)} <span class="opt">${escapeHtml(page.addonsHint)}</span></p>
              <div class="chips">${addonChips}
              </div>
            </div>${nav(1)}
          </fieldset>

          <fieldset class="quote-step" data-quote-step="2" aria-labelledby="quote-step-3">${stepHead(2)}
            <div class="quote-group" role="group" aria-labelledby="quote-timing-label">
              <p class="quote-group__label" id="quote-timing-label">${escapeHtml(page.timing.label)}</p>
              <div class="chips">${chips("quoteTiming", "radio", page.timing.options)}
              </div>
            </div>
            <div class="quote-group" role="group" aria-labelledby="quote-domain-label">
              <p class="quote-group__label" id="quote-domain-label">${escapeHtml(page.domain.label)}</p>
              <div class="chips">${chips("quoteDomain", "radio", page.domain.options)}
              </div>
            </div>
            <div class="field" data-domain-field>
              <label for="domainName">${escapeHtml(page.domain.nameLabel)} ${opt}</label>
              <input class="field__control" type="text" id="domainName" name="domainName" inputmode="url" autocomplete="off" autocapitalize="none" spellcheck="false" maxlength="200" placeholder="${escapeHtml(page.domain.placeholder)}" />
            </div>${nav(2)}
          </fieldset>

          <fieldset class="quote-step" data-quote-step="3" aria-labelledby="quote-step-4">${stepHead(3)}
            <div class="form-row">
              <div class="field">
                <label for="name">${escapeHtml(tf("labels.name"))} ${req}</label>
                <input class="field__control" type="text" id="name" name="name" autocomplete="name" required maxlength="120" aria-required="true" aria-describedby="nameError" />
                <p class="field__error" id="nameError" role="alert" hidden></p>
              </div>
              <div class="field">
                <label for="company">${escapeHtml(tf("labels.company"))} ${opt}</label>
                <input class="field__control" type="text" id="company" name="company" autocomplete="organization" maxlength="160" />
              </div>
            </div>
            <div class="form-row">
              <div class="field">
                <label for="email">${escapeHtml(tf("labels.email"))} ${req}</label>
                <input class="field__control" type="email" id="email" name="email" autocomplete="email" inputmode="email" required maxlength="254" aria-required="true" aria-describedby="emailError" />
                <p class="field__error" id="emailError" role="alert" hidden></p>
              </div>
              <div class="field">
                <label for="phone">${escapeHtml(tf("labels.phone"))} ${opt}</label>
                <input class="field__control" type="tel" id="phone" name="phone" autocomplete="tel" inputmode="tel" maxlength="40" aria-describedby="phoneError" />
                <p class="field__error" id="phoneError" role="alert" hidden></p>
              </div>
            </div>
            <div class="field">
              <label for="quoteNote">${escapeHtml(page.note.label)} ${opt}</label>
              <textarea class="field__control" id="quoteNote" name="quoteNote" rows="4" maxlength="3000" placeholder="${escapeHtml(page.note.placeholder)}"></textarea>
            </div>
            <div class="field">
              <label class="checkbox" for="privacy">
                <input type="checkbox" id="privacy" name="privacy" required aria-required="true" aria-describedby="privacyError" />
                <span>${privacyHtml}</span>
              </label>
              <p class="field__error" id="privacyError" role="alert" hidden></p>
            </div>
            <p class="field__error" id="messageError" role="alert" hidden></p>
            <div class="quote-nav">
              <button type="button" class="btn btn--text" data-quote-back>${escapeHtml(page.back)}</button>
              ${ctaButton({ type: "submit", label: page.submit, className: "send-btn", attrs: `id="submitBtn" data-label-default="${escapeHtml(page.submit)}" data-label-loading="${escapeHtml(tf("actions.sending"))}" data-label-sent="${escapeHtml(tf("actions.sent"))}"`, iconHtml: `<svg class="send-btn__plane" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 2 11 13"/><path d="M22 2 15 22l-4-9-9-4 20-7z"/></svg><svg class="send-btn__check" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg>` })}
            </div>
            <p class="form-status" id="formStatus" role="status" aria-live="polite" aria-atomic="true" tabindex="-1" hidden></p>
          </fieldset>
        </form>

        <aside class="quote-summary" aria-labelledby="quote-summary-title">
          <h2 class="quote-summary__title" id="quote-summary-title">${escapeHtml(page.summary.title)}</h2>
          <dl class="quote-summary__list">${summaryRows}
          </dl>
          <div class="quote-summary__estimate" data-estimate hidden>
            <p class="quote-summary__label">${escapeHtml(page.summary.estimate)}</p>
            <dl class="quote-summary__totals" data-estimate-lines></dl>
            <p class="quote-summary__disclaimer">${escapeHtml(page.summary.disclaimer)}</p>
          </div>
          <p class="quote-summary__vat">${escapeHtml(page.summary.vat)}</p>
        </aside>
      </div>
      <script type="application/json" id="quote-data">${JSON.stringify(clientData).replace(/</g, "\\u003c")}</script>
    </section>`;

    const seo = seoFor("offerte");
    return {
      file: locale === "en" ? "quote.html" : "offerte.html",
      html: renderDocument({
        ...seo,
        pathname: "/offerte",
        pageId: "offerte",
        main,
        jsonLd: buildJsonLdGraph([
          ...baseNodes(),
          breadcrumbNode("/offerte", [{ label: page.label, href: localizedPath("/offerte", locale) }]),
        ]),
      }),
    };
  }

  /* ---------- Contact ---------- */

  function faqList(items) {
    return items
      .map(
        (item) => `
          <details class="faq-item reveal" data-accordion>
            <summary class="faq-item__q"><span>${escapeHtml(item.question)}</span><span class="faq-item__icon" aria-hidden="true"></span></summary>
            <div class="faq-item__a"><p>${escapeHtml(item.answer)}</p></div>
          </details>`
      )
      .join("");
  }

  function contactPage() {
    const page = content.contactPage;
    const options = page.options
      .map((option) => {
        const value = option.href
          ? `<a class="contact-option__value" href="${pathFor(option.href)}">${escapeHtml(option.value)}</a>`
          : `<p class="contact-option__value">${escapeHtml(option.value)}</p>`;
        return `
          <div class="contact-option reveal">
            <p class="contact-option__label">${escapeHtml(option.label)}</p>
            ${value}
            <p class="contact-option__text">${escapeHtml(option.text)}</p>
          </div>`;
      })
      .join("");

    const main = `${pageHead({ label: page.label, title: page.title, text: page.text })}

    <section class="section section--tight" aria-label="${escapeHtml(page.label)}">
      <div class="container">
        <div class="contact-options">${options}
        </div>
      </div>
    </section>

    <section class="section" aria-labelledby="faq-title">
      <div class="container faq-layout">
        <h2 id="faq-title" class="section-title">${escapeHtml(page.faq.title)}</h2>
        <div class="faq">${faqList(page.faq.items)}
        </div>
      </div>
    </section>

${ctaBand()}`;

    const seo = seoFor("contact");
    return {
      file: "contact.html",
      html: renderDocument({
        ...seo,
        pathname: "/contact",
        navKey: "contact",
        pageId: "contact",
        main,
        jsonLd: buildJsonLdGraph([
          ...baseNodes(),
          breadcrumbNode("/contact", [{ label: page.label, href: localizedPath("/contact", locale) }]),
          buildContactPageNode(localizedPath("/contact", locale)),
          buildFaqPage(page.faq.items),
        ]),
      }),
    };
  }

  /* ---------- Over ons ---------- */

  function aboutPage() {
    const page = content.aboutPage;
    const stats = [
      [String(projects.length), page.stats.projects],
      [page.stats.response.value, page.stats.response.label],
      [view.subscription.from, page.stats.price.label],
    ]
      .map(
        ([value, label]) => `
          <div class="about-stat reveal"><dt>${escapeHtml(label)}</dt><dd>${escapeHtml(value)}</dd></div>`
      )
      .join("");
    const values = page.values.items
      .map(
        (item, index) => `
          <li class="step reveal">
            <span class="step__num">${String(index + 1).padStart(2, "0")}</span>
            <h3 class="step__title">${escapeHtml(item.title)}</h3>
            <p class="step__text">${escapeHtml(item.text)}</p>
          </li>`
      )
      .join("");

    const main = `${pageHead({ label: page.label, title: page.title, text: page.text })}

    <section class="section section--tight" aria-labelledby="story-title">
      <div class="container about-story">
        <h2 id="story-title" class="section-title">${escapeHtml(page.story.title)}</h2>
        <div class="about-story__body">${page.story.paragraphs.map((text) => `<p>${escapeHtml(text)}</p>`).join("")}</div>
      </div>
      <div class="container">
        <dl class="about-stats">${stats}
        </dl>
      </div>
    </section>

    <section class="section" aria-labelledby="values-title">
      <div class="container">
        <div class="section-head">
          <h2 id="values-title" class="section-title">${escapeHtml(page.values.title)}</h2>
        </div>
        <ol class="steps steps--three">${values}
        </ol>
        <p class="about-work">${escapeHtml(page.work.text)} ${link(page.work.link)}</p>
      </div>
    </section>

${ctaBand()}`;

    const seo = seoFor("overOns");
    return {
      file: locale === "en" ? "about.html" : "over-ons.html",
      html: renderDocument({
        ...seo,
        pathname: "/over-ons",
        navKey: "overOns",
        pageId: "over-ons",
        main,
        jsonLd: buildJsonLdGraph([
          ...baseNodes(),
          breadcrumbNode("/over-ons", [{ label: page.label, href: localizedPath("/over-ons", locale) }]),
        ]),
      }),
    };
  }

  /* ---------- 404 ---------- */

  function notFoundPage() {
    const main = `    <section class="not-found">
      <div class="container">
        <p class="section-label">${escapeHtml(t("notFound.eyebrow"))}</p>
        <h1 class="page-head__title">${escapeHtml(t("notFound.title"))}</h1>
        <p class="page-head__text">${escapeHtml(t("notFound.text"))}</p>
        ${ctaButton({ href: pathFor("/"), label: t("notFound.button") })}
      </div>
    </section>`;
    return {
      file: "404.html",
      html: renderDocument({
        title: `${t("notFound.title")} | AxaWeb`,
        description: t("notFound.text"),
        pathname: "/",
        canonical: canonicalUrl("/", locale),
        robots: "noindex, follow",
        pageId: "404",
        main,
      }),
    };
  }

  out.push(homePage(), pricingPage(), workPage(), quotePage(), aboutPage(), contactPage(), notFoundPage());
  projects.forEach((project) => out.push(casePage(project)));
  return out;
}

export function generatePages() {
  const activeLocales = englishLocaleLive ? locales : [defaultLocale];
  for (const locale of activeLocales) {
    const outRoot = locale === "en" ? join(root, "en") : root;
    for (const page of renderSite(locale)) {
      const filePath = join(outRoot, page.file);
      mkdirSync(dirname(filePath), { recursive: true });
      writeFileSync(filePath, page.html, "utf8");
      console.log(`Generated ${locale === "en" ? "en/" : ""}${page.file}`);
    }
  }
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  generatePages();
}
