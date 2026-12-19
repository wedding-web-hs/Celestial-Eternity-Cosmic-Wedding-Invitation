export function initHolographicTilt() {
  const isReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const cards = document.querySelectorAll('.holo-tilt');

  cards.forEach((card) => {
    if (card.dataset.tiltBound === 'true') return;
    card.dataset.tiltBound = 'true';

    const maxTilt = Number(card.dataset.tiltIntensity || 8);

    card.addEventListener('pointermove', (e) => {
      if (isReducedMotion) return;
      const rect = card.getBoundingClientRect();
      const px = (e.clientX - rect.left) / rect.width;
      const py = (e.clientY - rect.top) / rect.height;

      card.style.setProperty('--pointer-x', `${(px * 100).toFixed(1)}%`);
      card.style.setProperty('--pointer-y', `${(py * 100).toFixed(1)}%`);

      const rotateY = (px - 0.5) * maxTilt * 1.4;
      const rotateX = -(py - 0.5) * maxTilt;
      card.style.transform = `perspective(1200px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg)`;
    });

    card.addEventListener('pointerleave', () => {
      card.style.transform = '';
      card.style.setProperty('--pointer-x', '50%');
      card.style.setProperty('--pointer-y', '35%');
    });
  });
}
