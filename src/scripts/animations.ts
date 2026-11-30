// Animaciones de entrada reutilizables: [data-reveal] y [data-blur-in].
// Solo mejoran: sin JS (o sin html.js) todo se ve.

const SELECTOR = '[data-reveal]:not(.is-visible), [data-blur-in]:not(.is-visible)';

function revealAll() {
  document.querySelectorAll(SELECTOR).forEach((el) => el.classList.add('is-visible'));
}

function initObserver() {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduce || !('IntersectionObserver' in window)) {
    revealAll();
    return;
  }

  // Escalonado de 80ms: data-blur-in="n" manual, o el orden dentro de su padre.
  const counters = new Map<Element, number>();
  document.querySelectorAll<HTMLElement>('[data-blur-in]').forEach((el) => {
    if (el.dataset.blurIn && !Number.isNaN(Number(el.dataset.blurIn))) {
      el.style.setProperty('--i', el.dataset.blurIn);
      return;
    }
    const parent = el.parentElement as Element;
    const n = counters.get(parent) ?? 0;
    el.style.setProperty('--i', String(n));
    counters.set(parent, n + 1);
  });

  const io = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          io.unobserve(entry.target);
        }
      }
    },
    { rootMargin: '0px 0px -8% 0px', threshold: 0.05 },
  );
  document.querySelectorAll(SELECTOR).forEach((el) => io.observe(el));

  // Respaldo: nada se queda oculto.
  window.setTimeout(revealAll, 3000);
}

try {
  initObserver();
} catch {
  revealAll();
}
(window as unknown as { __anim?: boolean }).__anim = true;
