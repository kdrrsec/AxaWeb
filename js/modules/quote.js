/**
 * Keuzehulp op /offerte: vier stappen in één formulier.
 *
 * Zonder JavaScript staan alle stappen onder elkaar. Met JavaScript toont dit
 * script één stap tegelijk, houdt het de samenvatting bij en zet het de
 * antwoorden in de verborgen velden projectType en message. Het verzenden zelf
 * doet form.js, net als op de contactpagina.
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
  return input.closest("label")?.textContent.trim() || input.value;
}

export function initQuote() {
  const form = document.querySelector("[data-quote]");
  if (!form) return;

  const data = readData();
  const summaryText = data.summary || {};
  const steps = [...form.querySelectorAll("[data-quote-step]")];
  const progressItems = [...form.querySelectorAll("[data-quote-progress]")];
  const projectType = form.querySelector("#projectType");
  const message = form.querySelector("#message");
  const choiceError = form.querySelector("#projectTypeError");
  const extraNote = form.querySelector("[data-quote-extra]");
  const summary = document.querySelector(".quote-summary");
  const summaryExtra = summary?.querySelector("[data-summary-extra]");
  let current = 0;

  form.dataset.enhanced = "true";

  const domainField = form.querySelector("[data-domain-field]");

  /** De domeinnaam zelf, of anders het gekozen antwoord ("Ja", "Nee, nog niet"). */
  function domainAnswer() {
    const choice = form.querySelector('input[name="quoteDomain"]:checked');
    if (!choice) return "";
    const label = checkedLabel(choice);
    const name = form.querySelector("#domainName")?.value.trim() || "";
    return choice.value === "ja" && name ? name : label;
  }

  function answers() {
    const choice = form.querySelector('input[name="quoteChoice"]:checked');
    const pages = form.querySelector('input[name="quotePages"]:checked');
    const timing = form.querySelector('input[name="quoteTiming"]:checked');
    const features = [...form.querySelectorAll('input[name="quoteFeatures"]:checked')];
    const extra = Boolean(pages?.hasAttribute("data-extra") || features.some((f) => f.hasAttribute("data-extra")));
    const choiceData = choice ? data.choices?.[choice.value] : null;
    return {
      choice: choice?.value || "",
      choiceName: choiceData?.name || "",
      price: choiceData?.price || "",
      priceExtra: choiceData?.extra ? `+ ${choiceData.extra}` : "",
      pages: pages ? checkedLabel(pages) : "",
      features: features.map(checkedLabel),
      timing: timing ? checkedLabel(timing) : "",
      domain: domainAnswer(),
      note: form.querySelector("#quoteNote")?.value.trim() || "",
      extra,
    };
  }

  function composeMessage(a) {
    const s = summaryText;
    const lines = [
      [s.choice, a.choiceName],
      [s.price, [a.price, a.priceExtra].filter(Boolean).join(" ") || (a.choice ? s.priceAdvice : "")],
      [s.pages, a.pages],
      [s.features, a.features.join(", ")],
      [s.timing, a.timing],
      [s.domain, a.domain],
    ]
      .filter(([, value]) => value)
      .map(([label, value]) => `${label}: ${value}`);
    if (a.note) lines.push("", `${s.note}:`, a.note);
    return [data.messageTitle, ...lines].join("\n");
  }

  function setSummary(key, value) {
    const el = summary?.querySelector(`[data-summary="${key}"]`);
    if (!el) return;
    el.textContent = value || summaryText.empty || "";
    el.classList.toggle("is-empty", !value);
  }

  function sync() {
    const a = answers();
    projectType.value = a.choice;
    message.value = a.choice ? composeMessage(a) : "";

    setSummary("choice", a.choiceName);
    setSummary("price", a.price || (a.choice ? summaryText.priceAdvice : ""));
    const priceEl = summary?.querySelector('[data-summary="price"]');
    if (priceEl && a.priceExtra) {
      const sub = document.createElement("span");
      sub.className = "quote-summary__sub";
      sub.textContent = a.priceExtra;
      priceEl.append(sub);
    }
    setSummary("pages", a.pages);
    setSummary("features", a.features.join(", "));
    setSummary("timing", a.timing);

    if (domainField) {
      domainField.hidden = form.querySelector('input[name="quoteDomain"]:checked')?.value !== "ja";
    }

    if (extraNote) extraNote.hidden = !a.extra;
    if (summaryExtra) {
      summaryExtra.hidden = !a.extra;
      summaryExtra.textContent = a.extra ? summaryText.extraNote || "" : "";
    }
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

  function validateStep(index) {
    if (index !== 0) return true;
    const ok = Boolean(form.querySelector('input[name="quoteChoice"]:checked'));
    if (choiceError) {
      const text = t("form.errors.projectRequired");
      choiceError.textContent = ok ? "" : text;
      choiceError.hidden = ok;
    }
    if (!ok) form.querySelector('input[name="quoteChoice"]')?.focus();
    return ok;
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
    if (event.target.name === "quoteChoice" && choiceError) {
      choiceError.hidden = true;
      choiceError.textContent = "";
    }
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

  // Voorkeuze vanaf de prijzen: /offerte?type=op-maat
  const type = new URLSearchParams(window.location.search).get("type");
  const preset = [...form.querySelectorAll('input[name="quoteChoice"]')].find((input) => input.value === type);
  if (preset) preset.checked = true;

  sync();
  showStep(0, { focus: false });
}
