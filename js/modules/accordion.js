/**
 * Uitklapvragen (<details data-accordion>): vloeiend open en dicht.
 * Zonder JavaScript werkt <details> gewoon, alleen zonder animatie.
 */
const DURATION = 280;

export function initAccordions() {
  const items = document.querySelectorAll("details[data-accordion]");
  if (!items.length) return;
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  items.forEach((details) => {
    const summary = details.querySelector("summary");
    const panel = details.querySelector(".faq-item__a");
    if (!summary || !panel || reduce || !panel.animate) return;

    let animation = null;

    summary.addEventListener("click", (event) => {
      event.preventDefault();
      animation?.cancel();
      const opening = !details.open;
      if (opening) details.open = true;
      const full = panel.scrollHeight;
      const from = opening ? 0 : panel.offsetHeight;
      const to = opening ? full : 0;
      animation = panel.animate(
        [
          { height: `${from}px`, opacity: opening ? 0 : 1 },
          { height: `${to}px`, opacity: opening ? 1 : 0 },
        ],
        { duration: DURATION, easing: "cubic-bezier(0.22, 1, 0.36, 1)" }
      );
      animation.onfinish = () => {
        animation = null;
        if (!opening) details.open = false;
      };
    });
  });
}
