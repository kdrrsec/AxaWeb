const reduceMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Rustige fade-in van .reveal-elementen zodra ze in beeld komen. */
function initReveals() {
  const elements = document.querySelectorAll(".reveal");
  if (!elements.length) return;

  if (reduceMotion() || !("IntersectionObserver" in window)) {
    elements.forEach((el) => el.classList.add("is-visible"));
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      });
    },
    { threshold: 0.12, rootMargin: "0px 0px -6% 0px" }
  );

  elements.forEach((el) => observer.observe(el));
}

export function initAnimations() {
  initReveals();
}
