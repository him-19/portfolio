/* ============================================================
   MAIN.JS — Portfolio Orchestrator v2
   ============================================================ */

/* ── Footer year ──────────────────────────────────────────── */
const yearEl = document.getElementById('footer-year');
if (yearEl) yearEl.textContent = new Date().getFullYear();

/* ── Smooth anchor scroll ──────────────────────────────────── */
document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
  anchor.addEventListener('click', (e) => {
    const id = anchor.getAttribute('href').slice(1);
    const el = document.getElementById(id);
    if (!el) return;
    e.preventDefault();
    const navH = parseInt(
      getComputedStyle(document.documentElement).getPropertyValue('--navbar-height'), 10
    ) || 72;
    window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - navH, behavior: 'smooth' });
  });
});

/* ── Reduced-motion respect ──────────────────────────────── */
if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
  ['--dur-fast','--dur-med','--dur-slow'].forEach(v =>
    document.documentElement.style.setProperty(v, '0.01ms')
  );
}

/* ── Lazy-load images with data-src ─────────────────────── */
if ('IntersectionObserver' in window) {
  const lazy = document.querySelectorAll('img[data-src]');
  if (lazy.length) {
    const obs = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) {
          e.target.src = e.target.dataset.src;
          e.target.removeAttribute('data-src');
          obs.unobserve(e.target);
        }
      });
    }, { rootMargin: '200px' });
    lazy.forEach(img => obs.observe(img));
  }
}

/* ── portfolioReady event → trigger any deferred init ───── */
document.addEventListener('portfolioReady', () => {
  // All post-preload logic goes here if needed
  document.body.classList.add('portfolio-loaded');
});

/* ── Console signature ──────────────────────────────────── */
console.log(
  '%c Himanshu Attarde %c Finance × Technology × JBIMS ',
  'background:#06B6D4;color:#060810;padding:4px 10px;border-radius:4px 0 0 4px;font-weight:700;font-family:monospace;',
  'background:#0d1117;color:#06B6D4;padding:4px 10px;border-radius:0 4px 4px 0;border:1px solid #06B6D4;font-family:monospace;'
);
