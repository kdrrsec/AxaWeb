/**
 * Prijzenpagina: wisselen tussen "Website abonnement" en "Website kopen",
 * en tussen 12 maanden vast en maandelijks opzegbaar.
 *
 * Zonder JavaScript staan beide aankoopmodellen onder elkaar met de prijzen
 * bij 12 maanden vast. Alle bedragen staan al in de HTML (data-12 en
 * data-monthly); dit script wisselt alleen welke zichtbaar is.
 */
export function initPricing() {
  const root = document.querySelector("[data-pricing]");
  if (!root) return;

  const tabs = [...root.querySelectorAll("[data-model-tab]")];
  const panels = [...root.querySelectorAll("[data-model-panel]")];
  root.dataset.enhanced = "true";

  function selectModel(id, { focus = false, updateHash = false } = {}) {
    const target = panels.some((panel) => panel.dataset.modelPanel === id) ? id : panels[0]?.dataset.modelPanel;
    tabs.forEach((tab) => {
      const active = tab.dataset.modelTab === target;
      tab.setAttribute("aria-selected", String(active));
      tab.tabIndex = active ? 0 : -1;
      if (active && focus) tab.focus();
    });
    panels.forEach((panel) => {
      const active = panel.dataset.modelPanel === target;
      panel.classList.toggle("is-active", active);
      panel.hidden = !active;
    });
    if (updateHash && window.history?.replaceState) {
      window.history.replaceState(null, "", `#${target}`);
    }
  }

  tabs.forEach((tab, index) => {
    tab.addEventListener("click", (event) => {
      event.preventDefault();
      selectModel(tab.dataset.modelTab, { updateHash: true });
    });
    tab.addEventListener("keydown", (event) => {
      if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return;
      event.preventDefault();
      const nextIndex = (index + (event.key === "ArrowRight" ? 1 : -1) + tabs.length) % tabs.length;
      selectModel(tabs[nextIndex].dataset.modelTab, { focus: true, updateHash: true });
    });
  });

  function selectTerm(term) {
    root.querySelectorAll("[data-term-text]").forEach((el) => {
      const value = el.dataset[term === "monthly" ? "monthly" : "12"];
      if (value) el.textContent = value;
    });
    root.querySelectorAll("[data-term-href]").forEach((el) => {
      const value = el.dataset[term === "monthly" ? "monthly" : "12"];
      if (value) el.setAttribute("href", value);
    });
  }

  root.querySelectorAll('[data-term-switch] input[name="term"]').forEach((input) => {
    input.addEventListener("change", () => input.checked && selectTerm(input.value));
  });

  const fromHash = () => selectModel(window.location.hash.replace("#", "") || "abonnement");
  fromHash();
  window.addEventListener("hashchange", fromHash);

  const checkedTerm = root.querySelector('[data-term-switch] input[name="term"]:checked');
  if (checkedTerm) selectTerm(checkedTerm.value);
}
