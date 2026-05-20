/* ============================================================
   PRELOADER
   Counts from 0→100%, then fades out and reveals the site
   ============================================================ */

(function () {
  const preloader  = document.getElementById('preloader');
  const bar        = document.getElementById('preloader-bar');
  const count      = document.getElementById('preloader-count');

  if (!preloader) return;

  let progress = 0;
  const duration = 1800; // ms total
  const interval = 18;   // ms per tick
  const steps    = duration / interval;
  const increment= 100 / steps;

  const timer = setInterval(() => {
    progress = Math.min(progress + increment + Math.random() * 0.8, 100);
    const rounded = Math.floor(progress);

    bar.style.width   = rounded + '%';
    count.textContent = rounded + '%';

    if (progress >= 100) {
      clearInterval(timer);
      bar.style.width   = '100%';
      count.textContent = '100%';

      // Short pause then reveal
      setTimeout(hidePreloader, 320);
    }
  }, interval);

  function hidePreloader() {
    preloader.style.transition = 'opacity 0.7s cubic-bezier(0.16,1,0.3,1), transform 0.7s cubic-bezier(0.16,1,0.3,1)';
    preloader.style.opacity    = '0';
    preloader.style.transform  = 'translateY(-20px)';

    setTimeout(() => {
      preloader.style.display = 'none';
      // Fire an event so other modules know the site is visible
      document.dispatchEvent(new CustomEvent('portfolioReady'));
    }, 720);
  }
})();
