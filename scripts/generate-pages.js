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
import { createChrome, escapeHtml } from "./site-chrome.js";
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

const arrow = `<svg class="icon-arrow" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14"/><path d="m13 6 6 6-6 6"/></svg>`;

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

function browserFrame(inner, extraClass = "") {
  return `<div class="browser${extraClass ? ` ${extraClass}` : ""}">
          <div class="browser__bar" aria-hidden="true"><span></span><span></span><span></span></div>
          <div class="browser__screen">${inner}</div>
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

  const linkArrow = (link, extraClass = "") =>
    `<a class="link-arrow${extraClass ? ` ${extraClass}` : ""}" href="${pathFor(link.href)}">${escapeHtml(link.label)}${arrow}</a>`;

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
              ${picture(project.images.desktop, project.images.desktopJpg, project.images.altDesktop, { width: 1600, height: 1000 })}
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
            <a class="btn ${offer.id === "abonnement" ? "btn--light" : "btn--outline-light"} offer__cta" href="${pathFor(offer.cta.href)}">${escapeHtml(offer.cta.label)}</a>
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
            <a class="btn btn--light" href="${pathFor(contact.button.href)}">${escapeHtml(contact.button.label)}</a>
            <a class="cta-band__email" href="mailto:info@axaweb.nl">info@axaweb.nl</a>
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

    const steps = process.steps
      .map(
        (step, index) => `
          <li class="step reveal">
            <span class="step__num">${String(index + 1).padStart(2, "0")}</span>
            <h3 class="step__title">${escapeHtml(step.title)}</h3>
            <p class="step__text">${escapeHtml(step.text)}</p>
          </li>`
      )
      .join("");

    const main = `    <section class="hero" aria-labelledby="hero-title">
      <div class="container">
        <h1 id="hero-title" class="hero__title">${escapeHtml(hero.title)}</h1>
        <div class="hero__row">
          <div class="hero__intro">
            <p class="hero__text">${escapeHtml(hero.text)}</p>
            <div class="hero__actions">
              <a class="btn btn--primary" href="${pathFor(hero.primary.href)}">${escapeHtml(hero.primary.label)}</a>
              ${linkArrow(hero.secondary)}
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
        ${browserFrame(picture(showDesktop.images.desktop, showDesktop.images.desktopJpg, "", { width: 1600, height: 1000, eager: true }), "hero__browser")}
        ${phoneFrame(picture(showMobile.images.mobile, showMobile.images.mobileJpg, "", { width: 780, height: 1328, eager: true }), "hero__phone")}
      </div>
    </section>

    <section class="section" id="werk" aria-labelledby="werk-title">
      <div class="container">
        <div class="section-head section-head--split">
          ${sectionLabel(work.label, "01")}
          <h2 id="werk-title" class="section-title">${escapeHtml(work.title)}</h2>
          <div class="section-head__aside">
            <p class="section-text">${escapeHtml(work.text)}</p>
            ${linkArrow(work.link)}
          </div>
        </div>
        <div class="work-grid">${projects
          .slice(0, HOME_PROJECT_COUNT)
          .map((project) => workCard(project))
          .join("")}
        </div>
      </div>
    </section>

${offersBlock()}

    <section class="section" id="werkwijze" aria-labelledby="werkwijze-title">
      <div class="container">
        <div class="section-head section-head--split">
          ${sectionLabel(process.label, "03")}
          <h2 id="werkwijze-title" class="section-title">${escapeHtml(process.title)}</h2>
        </div>
        <ol class="steps">${steps}
        </ol>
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
    const [subscription, custom] = content.offers.items;
    const spec = (price, unitText) => ({
      "@type": "UnitPriceSpecification",
      price,
      priceCurrency: pricing.currency,
      valueAddedTaxIncluded: false,
      ...(unitText ? { unitText } : {}),
    });
    return [
      {
        "@type": "Service",
        name: subscription.name,
        description: subscription.text,
        url: `${url}#${subscription.id}`,
        provider,
        offers: {
          "@type": "Offer",
          priceSpecification: spec(pricing.subscription.monthlyFrom, "MONTH"),
        },
      },
      {
        "@type": "Service",
        name: custom.name,
        description: custom.text,
        url: `${url}#${custom.id}`,
        provider,
        offers: [
          { "@type": "Offer", priceSpecification: spec(pricing.custom.oneTimeFrom) },
          {
            "@type": "Offer",
            name: custom.extra.label,
            priceSpecification: spec(pricing.hostingMaintenance.monthly, "MONTH"),
          },
        ],
      },
    ];
  }

  function pricingPage() {
    const page = content.pricingPage;
    const facts = page.facts.items
      .map(
        (item) => `
          <div class="fact reveal">
            <dt class="fact__q">${escapeHtml(item.question)}</dt>
            <dd class="fact__a">${escapeHtml(item.answer)}</dd>
          </div>`
      )
      .join("");

    const main = `${pageHead({ label: page.label, title: page.title, text: page.text })}

${offersBlock({ withHeader: false })}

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
    const blocks = [
      [t("case.client"), project.client?.text],
      [t("case.challenge"), project.challenge?.text],
      [t("case.approach"), project.approach?.text, project.approach?.points],
      [t("case.result"), project.result?.text],
    ]
      .filter(([, text]) => text)
      .map(
        ([title, text, points]) => `
          <div class="case-block reveal">
            <h2 class="case-block__title">${escapeHtml(title)}</h2>
            <div class="case-block__body">
              <p>${escapeHtml(text)}</p>${
                points?.length
                  ? `
              <ul class="case-block__points">${points.map((point) => `<li>${escapeHtml(point)}</li>`).join("")}</ul>`
                  : ""
              }
            </div>
          </div>`
      )
      .join("");

    const main = `    <section class="case-head" aria-labelledby="page-title">
      <div class="container">
        <nav class="breadcrumb" aria-label="${escapeHtml(t("breadcrumb.ariaLabel"))}"><a href="${pathFor("/")}">${escapeHtml(t("breadcrumb.home"))}</a><span aria-hidden="true">/</span><a href="${pathFor("/projecten")}">${escapeHtml(t("nav.werk"))}</a><span aria-hidden="true">/</span><span aria-current="page">${escapeHtml(project.name)}</span></nav>
        <p class="section-label">${escapeHtml(project.category)}</p>
        <h1 id="page-title" class="page-head__title">${escapeHtml(project.name)}</h1>
        <div class="case-head__row">
          <p class="page-head__text">${escapeHtml(project.intro)}</p>
          <dl class="case-meta">
            <div><dt>${escapeHtml(t("case.live"))}</dt><dd><a href="${project.url}" target="_blank" rel="noopener noreferrer" data-track="outbound_project">${escapeHtml(liveHost)}</a></dd></div>
            <div><dt>${escapeHtml(t("case.services"))}</dt><dd>${project.services.map(escapeHtml).join(", ")}</dd></div>
          </dl>
        </div>
      </div>
    </section>

    <section class="case-visual" aria-hidden="true">
      <div class="container case-visual__inner">
        ${browserFrame(picture(project.images.desktop, project.images.desktopJpg, "", { width: 1600, height: 1000, eager: true }), "case-visual__browser")}
        ${phoneFrame(picture(project.images.mobile, project.images.mobileJpg, "", { width: 780, height: 1328 }), "case-visual__phone")}
      </div>
    </section>

    <section class="section" aria-label="${escapeHtml(project.name)}">
      <div class="container case-body">${blocks}
      </div>
    </section>

    <section class="section section--tight" aria-hidden="true">
      <div class="container">
        ${browserFrame(picture(project.images.mid, project.images.midJpg, "", { width: 1600, height: 1000 }), "case-visual__wide reveal")}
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

  /* ---------- Contact ---------- */

  function contactPage() {
    const page = content.contactPage;
    const options = (messages.form.options?.projectTypes || [])
      .map((item) => `<option value="${escapeHtml(item.value)}">${escapeHtml(item.label)}</option>`)
      .join("\n                ");
    const privacyHtml = escapeHtml(tf("labels.privacy")).replace(
      "{privacyLink}",
      `<a href="${pathFor("/privacy")}">${escapeHtml(tf("labels.privacyLink"))}</a>`
    );
    const req = `<span class="req" aria-hidden="true">${escapeHtml(tf("labels.required"))}</span>`;
    const opt = `<span class="opt">${escapeHtml(tf("labels.optional"))}</span>`;

    const main = `${pageHead({ label: page.label, title: page.title, text: page.text })}

    <section class="section section--tight" aria-label="${escapeHtml(tf("aria.form"))}">
      <div class="container contact-layout">
        <aside class="contact-aside" aria-label="${escapeHtml(tf("aria.contactInfo"))}">
          <dl class="contact-facts">
            <div><dt>${escapeHtml(page.aside.emailLabel)}</dt><dd><a href="mailto:info@axaweb.nl">info@axaweb.nl</a></dd></div>
            <div><dt>${escapeHtml(page.aside.responseLabel)}</dt><dd>${escapeHtml(page.aside.responseValue)}</dd></div>
          </dl>
          <p class="contact-aside__prices">${escapeHtml(page.aside.pricesText)} ${linkArrow(page.aside.pricesLink)}</p>
        </aside>

        <form class="contact-form" id="contactForm" novalidate data-contact-form data-clarity-mask="True">
          <input type="hidden" name="formStartedAt" id="formStartedAt" value="" />
          <input type="hidden" name="sourcePage" id="sourcePage" value="${escapeHtml(localizedPath("/contact", locale))}" />
          <div class="hp-field" aria-hidden="true">
            <label for="website">Website</label>
            <input type="text" id="website" name="website" tabindex="-1" autocomplete="off" />
          </div>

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
            <label for="projectType">${escapeHtml(tf("labels.projectType"))} ${req}</label>
            <select class="field__control" id="projectType" name="projectType" required aria-required="true" aria-describedby="projectTypeError">
              <option value="">${escapeHtml(tf("placeholders.select"))}</option>
                ${options}
            </select>
            <p class="field__error" id="projectTypeError" role="alert" hidden></p>
          </div>

          <div class="field">
            <label for="message">${escapeHtml(tf("labels.message"))} ${req}</label>
            <textarea class="field__control" id="message" name="message" rows="5" maxlength="5000" placeholder="${escapeHtml(tf("placeholders.message"))}" required aria-required="true" aria-describedby="messageError"></textarea>
            <p class="field__error" id="messageError" role="alert" hidden></p>
          </div>

          <div class="field">
            <label class="checkbox" for="privacy">
              <input type="checkbox" id="privacy" name="privacy" required aria-required="true" aria-describedby="privacyError" />
              <span>${privacyHtml}</span>
            </label>
            <p class="field__error" id="privacyError" role="alert" hidden></p>
          </div>

          <button type="submit" class="btn btn--primary send-btn" id="submitBtn" data-label-default="${escapeHtml(tf("actions.submit"))}" data-label-loading="${escapeHtml(tf("actions.sending"))}" data-label-sent="${escapeHtml(tf("actions.sent"))}">
            <span class="send-btn__icon" aria-hidden="true">
              <svg class="send-btn__plane" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 2 11 13"/><path d="M22 2 15 22l-4-9-9-4 20-7z"/></svg>
              <svg class="send-btn__check" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg>
            </span>
            <span class="send-btn__label" data-submit-label>${escapeHtml(tf("actions.submit"))}</span>
          </button>

          <p class="form-status" id="formStatus" role="status" aria-live="polite" aria-atomic="true" tabindex="-1" hidden></p>
        </form>
      </div>
    </section>`;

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
        <a class="btn btn--primary" href="${pathFor("/")}">${escapeHtml(t("notFound.button"))}</a>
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

  out.push(homePage(), pricingPage(), workPage(), contactPage(), notFoundPage());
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
