document.addEventListener('DOMContentLoaded', () => {
  // Accordion
  document.querySelectorAll('.accordion .item .hd').forEach(hd => {
    hd.addEventListener('click', () => hd.parentElement.classList.toggle('is-open'));
  });

  // Animated counters when in view
  const counters = document.querySelectorAll('.metric .num');
  const io = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const el = entry.target;
      const end = Number(el.dataset.count || '0');
      const start = 0;
      const duration = 1200;
      const t0 = performance.now();
      function tick(t) {
        const p = Math.min(1, (t - t0) / duration);
        const val = Math.floor(start + (end - start) * (1 - Math.pow(1 - p, 3)));
        el.textContent = val.toLocaleString();
        if (p < 1) requestAnimationFrame(tick);
      }
      requestAnimationFrame(tick);
      io.unobserve(el);
    });
  }, { threshold: 0.4 });
  counters.forEach(c => io.observe(c));
});


