/**
 * Offertepagina (/offerte): vier stappen in één formulier.
 *
 * Zonder JavaScript staan alle stappen onder elkaar. Met JavaScript toont dit
 * script één stap tegelijk, laat het alleen de pakketten en uitbreidingen zien
 * die bij het gekozen aankoopmodel horen, houdt het de samenvatting en de
 * prijsindicatie bij, en zet het de antwoorden in de verborgen velden
 * projectType en message. Het verzenden zelf doet form.js.
 *
 * Prijzen komen uit #quote-data, dat bij de build uit data/pricing.js wordt
 * gevuld. Hier staan geen bedragen.
 */
import { t } from "./i18n.js";

function readData() {
  try {
    return JSON.parse(document.getElementById("quote-data")?.textContent || "{}");
  } catch {
    return {};
  }
}

function checkedLabel(input) {
  const label = input.closest("label");
  if (!label) return input.value;
  const clone = label.cloneNode(true);
  clone.querySelectorAll("[data-addon-note]").forEach((note) => note.remove());
  return clone.textContent.trim();
}

/** Optellen in centen, zodat er geen afrondingsfouten ontstaan. */
function sum(amounts) {
  return amounts.reduce((total, amount) => total + Math.round(amount * 100), 0) / 100;
}

export function initQuote() {
  const form = document.querySelector("[data-quote]");
  if (!form) return;

  const data = readData();
  const s = data.summary || {};
  const labels = data.labels || {};
  const locale = data.locale === "en" ? "en-GB" : "nl-NL";

  const euro = (amount) => {
    const digits = Number.isInteger(amount) ? 0 : 2;
    return `€${amount.toLocaleString(locale, { minimumFractionDigits: digits, maximumFractionDigits: digits })}`;
  };

  const steps = [...form.querySelectorAll("[data-quote-step]")];
  const progressItems = [...form.querySelectorAll("[data-quote-progress]")];
  const projectType = form.querySelector("#projectType");
  const message = form.querySelector("#message");
  const modelError = form.querySelector("#projectTypeError");
  const planError = form.querySelector("#quotePlanError");
  const planGroup = form.querySelector("[data-plan-group]");
  const termGroup = form.querySelector("[data-term-group]");
  const noPlans = form.querySelector("[data-no-plans]");
  const domainField = form.querySelector("[data-domain-field]");
  const addonLabels = [...form.querySelectorAll("[data-addon]")];
  const summary = document.querySelector(".quote-summary");
  const estimate = summary?.querySelector("[data-estimate]");
  const estimateLines = summary?.querySelector("[data-estimate-lines]");
  let current = 0;

  form.dataset.enhanced = "true";

  const checked = (name) => form.querySelector(`input[name="${name}"]:checked`);

  function state() {
    const model = checked("quoteModel")?.value || "";
    const modelInfo = data.models?.[model];
    const plan = modelInfo?.hasPlans ? checked("quotePlan")?.value || "" : "";
    const term = modelInfo?.hasTerm ? checked("quoteTerm")?.value || "12" : "";
    const addonStates = data.addonStates?.[model]?.[plan || "_"] || data.addonStates?.[model]?._ || {};
    const addons = [...form.querySelectorAll('input[name="quoteAddons"]:checked')]
      .filter((input) => !addonStates[input.value]?.included)
      .map((input) => input.value);
    return { model, modelInfo, plan, term, addonStates, addons };
  }

  /** Prijsindicatie: per maand, eenmalig, per jaar en wat op aanvraag is. */
  function estimateFor(st) {
    const monthly = [];
    const oneTime = [];
    const yearly = [];
    const onRequest = [];

    if (st.model === "abonnement" && st.plan) {
      monthly.push(data.plans.abonnement[st.plan].amounts[st.term]);
    } else if (st.model === "eenmalig" && st.plan) {
      oneTime.push(data.plans.eenmalig[st.plan].amount);
    } else if (st.model === "webshop" || st.model === "maatwerk") {
      onRequest.push(st.modelInfo?.name || "");
    }

    st.addons.forEach((id) => {
      const addon = st.addonStates[id] || {};
      const name = data.addons?.[id] || id;
      if (addon.price === null || addon.price === undefined) onRequest.push(name);
      else if (addon.billing === "monthly") monthly.push(addon.price);
      else if (addon.billing === "yearly") yearly.push(addon.price);
      else oneTime.push(addon.price);
    });

    const lines = [];
    if (monthly.length) lines.push([s.perMonth, `${labels.from} ${euro(sum(monthly))}`]);
    if (oneTime.length) lines.push([s.oneTime, `${labels.from} ${euro(sum(oneTime))}`]);
    if (yearly.length) lines.push([s.perYear, `${labels.from} ${euro(sum(yearly))}`]);
    if (onRequest.length) lines.push([s.onRequest, onRequest.join(", ")]);
    return lines;
  }

  function answers(st) {
    const timing = checked("quoteTiming");
    const domainChoice = checked("quoteDomain");
    const domainName = form.querySelector("#domainName")?.value.trim() || "";
    return {
      model: st.modelInfo?.name || "",
      plan: st.plan ? data.plans?.[st.model]?.[st.plan]?.name || "" : "",
      term: st.term ? labels.terms?.[st.term] || "" : "",
      addons: st.addons.map((id) => data.addons?.[id] || id).join(", "),
      timing: timing ? checkedLabel(timing) : "",
      domain: domainChoice
        ? domainChoice.value === "ja" && domainName
          ? domainName
          : checkedLabel(domainChoice)
        : "",
      note: form.querySelector("#quoteNote")?.value.trim() || "",
    };
  }

  function composeMessage(a, lines) {
    const rows = [
      [s.model, a.model],
      [s.plan, a.plan],
      [s.term, a.term],
      [s.addons, a.addons],
      [s.timing, a.timing],
      [s.domain, a.domain],
    ]
      .filter(([, value]) => value)
      .map(([label, value]) => `${label}: ${value}`);
    if (lines.length) {
      rows.push("", `${s.estimate} (${s.vat})`, ...lines.map(([label, value]) => `${label}: ${value}`));
    }
    if (a.note) rows.push("", `${s.note}:`, a.note);
    return [data.messageTitle, ...rows].join("\n");
  }

  function setSummary(key, value, { hideWhenEmpty = false } = {}) {
    const el = summary?.querySelector(`[data-summary="${key}"]`);
    if (!el) return;
    el.textContent = value || s.empty || "";
    el.classList.toggle("is-empty", !value);
    el.parentElement.hidden = hideWhenEmpty && !value;
  }

  /** Toon alleen de pakketten, looptijd en uitbreidingen die bij het model horen. */
  function updateOptions(st) {
    const hasPlans = Boolean(st.modelInfo?.hasPlans);
    if (planGroup) planGroup.hidden = !hasPlans;
    if (noPlans) noPlans.hidden = hasPlans || !st.model;
    if (termGroup) termGroup.hidden = !st.modelInfo?.hasTerm;

    if (hasPlans) {
      Object.entries(data.plans[st.model]).forEach(([id, plan]) => {
        const price = form.querySelector(`[data-plan-price="${id}"]`);
        const unit = price?.parentElement.querySelector("[data-plan-unit]");
        const text = form.querySelector(`[data-plan-summary="${id}"]`);
        const amount = st.model === "abonnement" ? plan.amounts[st.term || "12"] : plan.amount;
        if (price) price.textContent = euro(amount);
        if (unit) unit.textContent = st.model === "abonnement" ? labels.billing.monthly : labels.billing.oneTime;
        if (text) text.textContent = plan.summary;
      });
    }

    addonLabels.forEach((label) => {
      const id = label.dataset.addon;
      const input = label.querySelector("input");
      const note = label.querySelector("[data-addon-note]");
      const addon = st.addonStates[id] || {};
      const included = Boolean(addon.included);
      input.disabled = included;
      if (included) input.checked = false;
      label.classList.toggle("is-included", included);
      if (!note) return;
      if (included) note.textContent = labels.included;
      else if (addon.price !== null && addon.price !== undefined) {
        note.textContent = `${labels.from} ${euro(addon.price)} ${labels.billing[addon.billing] || ""}`.trim();
      } else note.textContent = addon.billing === "onRequest" ? labels.billing.onRequest : "";
    });
  }

  function sync() {
    updateOptions(state());
    const st = state();
    const a = answers(st);
    const lines = estimateFor(st);
    const hasModel = Boolean(st.model);

    projectType.value = st.model;
    message.value = hasModel ? composeMessage(a, lines) : "";

    setSummary("model", a.model);
    setSummary("plan", a.plan, { hideWhenEmpty: hasModel && !st.modelInfo?.hasPlans });
    setSummary("term", a.term, { hideWhenEmpty: hasModel && !st.modelInfo?.hasTerm });
    setSummary("addons", a.addons);
    setSummary("timing", a.timing);

    if (estimate && estimateLines) {
      estimate.hidden = !lines.length;
      estimateLines.replaceChildren(
        ...lines.map(([label, value]) => {
          const row = document.createElement("div");
          const dt = document.createElement("dt");
          const dd = document.createElement("dd");
          dt.textContent = label;
          dd.textContent = value;
          row.append(dt, dd);
          return row;
        })
      );
    }

    if (domainField) domainField.hidden = checked("quoteDomain")?.value !== "ja";
  }

  function showStep(index, { focus = true } = {}) {
    current = Math.max(0, Math.min(index, steps.length - 1));
    steps.forEach((step, i) => {
      const active = i === current;
      step.classList.toggle("is-active", active);
      step.toggleAttribute("inert", !active);
    });
    progressItems.forEach((item, i) => {
      item.classList.toggle("is-done", i < current);
      item.classList.toggle("is-current", i === current);
    });
    form.dataset.step = String(current);
    if (focus) {
      const title = steps[current].querySelector(".quote-step__title");
      title?.focus({ preventScroll: true });
      const top = form.getBoundingClientRect().top + window.scrollY - 110;
      if (window.scrollY > top) window.scrollTo({ top, behavior: "smooth" });
    }
  }

  function showError(el, text, show) {
    if (!el) return;
    el.textContent = show ? text : "";
    el.hidden = !show;
  }

  function validateStep(index) {
    const st = state();
    if (index === 0) {
      const ok = Boolean(st.model);
      showError(modelError, t("form.errors.projectRequired"), !ok);
      if (!ok) form.querySelector('input[name="quoteModel"]')?.focus();
      return ok;
    }
    if (index === 1 && st.modelInfo?.hasPlans) {
      const ok = Boolean(st.plan);
      showError(planError, data.planError || "", !ok);
      if (!ok) form.querySelector('input[name="quotePlan"]')?.focus();
      return ok;
    }
    return true;
  }

  function next() {
    if (!validateStep(current)) return;
    showStep(current + 1);
  }

  form.addEventListener("click", (event) => {
    if (event.target.closest("[data-quote-next]")) next();
    if (event.target.closest("[data-quote-back]")) showStep(current - 1);
  });

  form.addEventListener("change", (event) => {
    if (event.target.name === "quoteModel") showError(modelError, "", false);
    if (event.target.name === "quotePlan") showError(planError, "", false);
    sync();
  });
  form.addEventListener("input", sync);

  // Enter in een eerdere stap gaat naar de volgende stap in plaats van verzenden.
  form.addEventListener(
    "submit",
    (event) => {
      sync();
      if (current < steps.length - 1) {
        event.preventDefault();
        event.stopImmediatePropagation();
        next();
      }
    },
    true
  );

  // Na succesvol verzenden zet form.js het formulier terug; samenvatting mee.
  form.addEventListener("reset", () => window.setTimeout(sync, 0));

  /*
   * Voorkeuze vanaf een pakketkaart:
   * /offerte?model=abonnement&pakket=business&looptijd=monthly
   */
  const params = new URLSearchParams(window.location.search);
  const pick = (name, value) => {
    const input = [...form.querySelectorAll(`input[name="${name}"]`)].find((el) => el.value === value);
    if (input) input.checked = true;
    return Boolean(input);
  };
  const modelPicked = pick("quoteModel", params.get("model") || params.get("type") || "");
  const planPicked = modelPicked && pick("quotePlan", params.get("pakket") || "");
  if (modelPicked) pick("quoteTerm", params.get("looptijd") || "");

  sync();
  showStep(planPicked ? 1 : 0, { focus: false });
}
