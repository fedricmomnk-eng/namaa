/* NAMAA 3D interactions — progressive enhancement, no dependencies */
(() => {
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const cards = document.querySelectorAll('.service-card, .package-card, .portfolio-card, .why-card, .info-card');
  cards.forEach(card => {
    card.classList.add('reveal-3d');
    if (!reduceMotion && window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
      card.addEventListener('pointermove', event => {
        const rect = card.getBoundingClientRect();
        const x = (event.clientX - rect.left) / rect.width;
        const y = (event.clientY - rect.top) / rect.height;
        card.style.setProperty('--tilt-x', ((x - .5) * 7).toFixed(2) + 'deg');
        card.style.setProperty('--tilt-y', ((.5 - y) * 7).toFixed(2) + 'deg');
        card.style.transform = 'perspective(1100px) rotateX(var(--tilt-y)) rotateY(var(--tilt-x)) translateY(-5px) translateZ(8px)';
      });
      card.addEventListener('pointerleave', () => {
        card.style.removeProperty('--tilt-x');
        card.style.removeProperty('--tilt-y');
        card.style.removeProperty('transform');
      });
    }
  });

  const revealItems = document.querySelectorAll('.section-header, .hero-content, .why-content, .contact-grid, .cta-box, .footer-grid');
  revealItems.forEach(item => item.classList.add('reveal-3d'));
  if ('IntersectionObserver' in window && !reduceMotion) {
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: .12, rootMargin: '0px 0px -35px 0px' });
    document.querySelectorAll('.reveal-3d').forEach(item => observer.observe(item));
  } else {
    document.querySelectorAll('.reveal-3d').forEach(item => item.classList.add('is-visible'));
  }
})();