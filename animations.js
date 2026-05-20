/* ============================================================
   ANIMATIONS.JS v2 — Complete animation system
   1. Typing cycler (hero)
   2. Scroll reveal (IntersectionObserver)
   3. Stats counter
   4. Service card mouse glow
   5. Navbar scroll + active link
   6. Hamburger menu
   7. GSAP ScrollTrigger enhancements
   8. Image loaded class
   ============================================================ */

/* ── 1. TYPING CYCLER ──────────────────────────────────────── */
(function () {
  const target = document.getElementById('typing-text');
  if (!target) return;

  const phrases = [
    'MBA Finance @ JBIMS Mumbai',
    'Finance Intern @ Moneyboxx',
    'BFSI Analytics & Power BI',
    'MH-CET State Rank #14',
    'Capital Markets Learner',
    'B.E. CS Graduate · 8.34 CGPA',
    'Bridging Tech & Finance',
  ];

  let pi = 0, ci = 0, deleting = false;
  const TYPE_MS = 55, DEL_MS = 28, PAUSE_END = 1900, PAUSE_START = 350;

  function tick() {
    const cur = phrases[pi];
    if (!deleting) {
      target.textContent = cur.slice(0, ci + 1);
      ci++;
      if (ci === cur.length) { deleting = true; setTimeout(tick, PAUSE_END); return; }
    } else {
      target.textContent = cur.slice(0, ci - 1);
      ci--;
      if (ci === 0) { deleting = false; pi = (pi + 1) % phrases.length; setTimeout(tick, PAUSE_START); return; }
    }
    setTimeout(tick, deleting ? DEL_MS : TYPE_MS);
  }

  function startTyping() { if (!target.textContent) tick(); }
  document.addEventListener('portfolioReady', () => setTimeout(startTyping, 400));
  setTimeout(startTyping, 2600); // fallback
})();


/* ── 2. SCROLL REVEAL ──────────────────────────────────────── */
(function () {
  const els = document.querySelectorAll('.reveal');
  if (!els.length) return;

  const obs = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (e.isIntersecting) {
        e.target.classList.add('visible');
        obs.unobserve(e.target);
      }
    });
  }, { threshold: 0.1, rootMargin: '0px 0px -40px 0px' });

  els.forEach(el => obs.observe(el));
})();


/* ── 3. STATS COUNTER ──────────────────────────────────────── */
(function () {
  const nums = document.querySelectorAll('.stat-number');
  if (!nums.length) return;

  function run(el) {
    const target  = parseFloat(el.dataset.count);
    const prefix  = el.dataset.prefix || '';
    const suffix  = el.dataset.suffix || '';
    const isFloat = String(target).includes('.');
    let cur = 0;
    const steps = 60, dur = 1600;
    const inc = target / steps;

    const timer = setInterval(() => {
      cur = Math.min(cur + inc, target);
      el.textContent = prefix + (isFloat ? cur.toFixed(2) : Math.floor(cur)) + suffix;
      if (cur >= target) clearInterval(timer);
    }, dur / steps);
  }

  const obs = new IntersectionObserver((entries) => {
    entries.forEach((e) => { if (e.isIntersecting) { run(e.target); obs.unobserve(e.target); } });
  }, { threshold: 0.5 });

  nums.forEach(el => obs.observe(el));
})();


/* ── 4. SERVICE CARD MOUSE GLOW ─────────────────────────────── */
(function () {
  document.querySelectorAll('.service-card').forEach((card) => {
    card.addEventListener('mousemove', (e) => {
      const r = card.getBoundingClientRect();
      card.style.setProperty('--mx', ((e.clientX - r.left) / r.width  * 100) + '%');
      card.style.setProperty('--my', ((e.clientY - r.top)  / r.height * 100) + '%');
    });
  });
})();


/* ── 5. NAVBAR SCROLL + ACTIVE LINKS ───────────────────────── */
(function () {
  const navbar   = document.getElementById('navbar');
  const progress = document.getElementById('scroll-progress');
  const links    = document.querySelectorAll('.navbar__links a[data-nav]');
  if (!navbar) return;

  const sectionMap = {};
  links.forEach(l => { const s = document.getElementById(l.dataset.nav); if (s) sectionMap[l.dataset.nav] = s; });

  let ticking = false;
  function update() {
    const sy   = window.scrollY;
    const docH = document.body.scrollHeight - window.innerHeight;

    navbar.classList.toggle('scrolled', sy > 60);
    if (progress) progress.style.width = (docH > 0 ? (sy / docH * 100) : 0) + '%';

    let current = '';
    Object.entries(sectionMap).forEach(([id, sec]) => { if (sy >= sec.offsetTop - 150) current = id; });
    links.forEach(l => l.classList.toggle('active', l.dataset.nav === current));

    ticking = false;
  }

  window.addEventListener('scroll', () => { if (!ticking) { requestAnimationFrame(update); ticking = true; } }, { passive: true });
  update();
})();


/* ── 6. HAMBURGER MENU ──────────────────────────────────────── */
(function () {
  const btn  = document.getElementById('hamburger');
  const menu = document.getElementById('mobile-menu');
  if (!btn || !menu) return;

  btn.addEventListener('click', () => {
    const open = menu.classList.toggle('open');
    btn.setAttribute('aria-expanded', open);
    document.body.style.overflow = open ? 'hidden' : '';
    const spans = btn.querySelectorAll('span');
    if (open) {
      spans[0].style.transform = 'translateY(6.5px) rotate(45deg)';
      spans[1].style.opacity   = '0';
      spans[2].style.transform = 'translateY(-6.5px) rotate(-45deg)';
    } else {
      spans.forEach(s => { s.style.transform = ''; s.style.opacity = ''; });
    }
  });

  // Close on ESC
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && menu.classList.contains('open')) window.closeMobileMenu();
  });
})();

window.closeMobileMenu = function () {
  const menu = document.getElementById('mobile-menu');
  const btn  = document.getElementById('hamburger');
  if (!menu) return;
  menu.classList.remove('open');
  document.body.style.overflow = '';
  if (btn) {
    btn.setAttribute('aria-expanded', 'false');
    btn.querySelectorAll('span').forEach(s => { s.style.transform = ''; s.style.opacity = ''; });
  }
};


/* ── 7. GSAP SCROLL ANIMATIONS ──────────────────────────────── */
(function () {
  if (typeof gsap === 'undefined' || typeof ScrollTrigger === 'undefined') return;
  gsap.registerPlugin(ScrollTrigger);

  // Hero name parallax on scroll out
  gsap.to('.hero__name', {
    scrollTrigger: { trigger: '#hero', start: 'top top', end: 'bottom top', scrub: 1.2 },
    y: 90, opacity: 0.2,
  });

  // Hero tagline parallax (slower)
  gsap.to('.hero__tagline', {
    scrollTrigger: { trigger: '#hero', start: 'top top', end: 'bottom top', scrub: 1.8 },
    y: 55, opacity: 0.1,
  });

  // Hero profile float parallax
  gsap.to('.hero__profile-float', {
    scrollTrigger: { trigger: '#hero', start: 'top top', end: 'bottom top', scrub: 1 },
    y: 60, opacity: 0,
  });

  // Section headings spring in
  gsap.utils.toArray('.section-title').forEach((el) => {
    gsap.from(el, {
      scrollTrigger: { trigger: el, start: 'top 88%', once: true },
      y: 45, opacity: 0, duration: 0.85, ease: 'power3.out',
    });
  });

  // Timeline alternating slide in
  document.querySelectorAll('.timeline__item').forEach((el, i) => {
    const fromX = i % 2 === 0 ? -35 : 35;
    gsap.from(el, {
      scrollTrigger: { trigger: el, start: 'top 90%', once: true },
      x: fromX, opacity: 0, duration: 0.7, ease: 'power2.out', delay: 0.04,
    });
  });

  // Project cards spring pop
  gsap.utils.toArray('.project-card').forEach((el, i) => {
    gsap.from(el, {
      scrollTrigger: { trigger: el, start: 'top 90%', once: true },
      y: 55, opacity: 0, scale: 0.97,
      duration: 0.75, ease: 'back.out(1.5)', delay: i * 0.08,
    });
  });

  // Service cards stagger
  const serviceGrid = document.querySelector('.services__grid');
  if (serviceGrid) {
    gsap.from('.service-card', {
      scrollTrigger: { trigger: serviceGrid, start: 'top 85%', once: true },
      y: 40, opacity: 0, stagger: 0.09, duration: 0.65, ease: 'power2.out',
    });
  }

  // Stat cards count-up visual pop
  gsap.utils.toArray('.stat-card').forEach((el, i) => {
    gsap.from(el, {
      scrollTrigger: { trigger: el, start: 'top 90%', once: true },
      scale: 0.92, opacity: 0, duration: 0.5, ease: 'back.out(2)', delay: i * 0.08,
    });
  });

  // Contact section — big email scale up
  gsap.from('.contact__email', {
    scrollTrigger: { trigger: '#contact', start: 'top 80%', once: true },
    scale: 0.88, opacity: 0, duration: 1, ease: 'power3.out',
  });

  // Social links stagger
  gsap.from('.social-link', {
    scrollTrigger: { trigger: '.socials-grid', start: 'top 90%', once: true },
    y: 20, opacity: 0, stagger: 0.07, duration: 0.5, ease: 'power2.out',
  });
})();


/* ── 8. IMAGE LOADED CLASS ───────────────────────────────────── */
(function () {
  document.querySelectorAll('img').forEach((img) => {
    if (img.complete) {
      img.classList.add('loaded');
    } else {
      img.addEventListener('load',  () => img.classList.add('loaded'));
      img.addEventListener('error', () => img.classList.add('loaded')); // remove shimmer on error too
    }
  });
})();
