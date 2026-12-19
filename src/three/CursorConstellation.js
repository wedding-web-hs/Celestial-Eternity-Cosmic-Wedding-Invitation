export function initCursorConstellation(canvas) {
  const ctx = canvas.getContext('2d');
  const isReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const nodes = [];
  const NODE_COUNT = 34;

  const pointer = { x: -9999, y: -9999, active: false };

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = window.innerWidth * dpr;
    canvas.height = window.innerHeight * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function seedNodes() {
    nodes.length = 0;
    for (let i = 0; i < NODE_COUNT; i++) {
      nodes.push({
        x: Math.random() * window.innerWidth,
        y: Math.random() * window.innerHeight,
        vx: (Math.random() - 0.5) * 0.22,
        vy: (Math.random() - 0.5) * 0.22,
        r: 1.1 + Math.random() * 1.4
      });
    }
  }

  resize();
  seedNodes();

  window.addEventListener('resize', () => {
    resize();
    seedNodes();
  });

  window.addEventListener(
    'pointermove',
    (e) => {
      pointer.x = e.clientX;
      pointer.y = e.clientY;
      pointer.active = true;
    },
    { passive: true }
  );

  window.addEventListener('pointerleave', () => {
    pointer.active = false;
  });

  function draw() {
    requestAnimationFrame(draw);
    ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
    if (isReducedMotion) return;

    for (let i = 0; i < nodes.length; i++) {
      const n = nodes[i];
      n.x += n.vx;
      n.y += n.vy;

      if (n.x < 0) n.x = window.innerWidth;
      if (n.x > window.innerWidth) n.x = 0;
      if (n.y < 0) n.y = window.innerHeight;
      if (n.y > window.innerHeight) n.y = 0;

      // Subtle star node
      ctx.fillStyle = 'rgba(216, 220, 232, 0.35)';
      ctx.beginPath();
      ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
      ctx.fill();

      // Connect nearby drifting nodes softly
      for (let j = i + 1; j < nodes.length; j++) {
        const m = nodes[j];
        const dist = Math.hypot(n.x - m.x, n.y - m.y);
        if (dist < 135) {
          const alpha = (1 - dist / 135) * 0.14;
          ctx.strokeStyle = `rgba(118, 85, 165, ${alpha})`;
          ctx.lineWidth = 0.8;
          ctx.beginPath();
          ctx.moveTo(n.x, n.y);
          ctx.lineTo(m.x, m.y);
          ctx.stroke();
        }
      }

      // Interactive constellation lines from cursor to nearby stars
      if (pointer.active) {
        const cDist = Math.hypot(n.x - pointer.x, n.y - pointer.y);
        if (cDist < 185) {
          const alpha = (1 - cDist / 185) * 0.42;
          ctx.strokeStyle = `rgba(247, 243, 255, ${alpha})`;
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(pointer.x, pointer.y);
          ctx.lineTo(n.x, n.y);
          ctx.stroke();
        }
      }
    }
  }

  draw();
}
