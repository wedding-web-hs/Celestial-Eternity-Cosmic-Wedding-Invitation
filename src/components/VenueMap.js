import { WEDDING_DATA } from '../data/weddingData.js';

export function initVenueMap() {
  const mapEl = document.getElementById('venue-interactive-map');
  const detailEl = document.getElementById('venue-pin-detail');
  const copyBtn = document.getElementById('copy-address-btn');

  if (copyBtn) {
    copyBtn.addEventListener('click', async () => {
      const addr = WEDDING_DATA.couple.venueAddress;
      try {
        await navigator.clipboard.writeText(addr);
        copyBtn.textContent = 'Address Copied ✓';
      } catch {
        copyBtn.textContent = addr;
      }
      setTimeout(() => {
        copyBtn.textContent = 'Copy Venue Address';
      }, 2500);
    });
  }

  if (!mapEl) return;

  // Stylized celestial architectural blueprint SVG + interactive markers
  const blueprintSvg = `
    <svg viewBox="0 0 100 70" preserveAspectRatio="none" style="position:absolute;inset:0;width:100%;height:100%;pointer-events:none" aria-hidden="true">
      <defs>
        <radialGradient id="estateGlow" cx="55%" cy="42%" r="55%">
          <stop offset="0%" stop-color="rgba(118,85,165,0.34)" />
          <stop offset="100%" stop-color="rgba(8,13,37,0)" />
        </radialGradient>
      </defs>
      <rect width="100" height="70" fill="url(#estateGlow)" />
      <!-- Topographic celestial ridge contours -->
      <path d="M 4 56 Q 36 42, 74 52 T 98 40" stroke="rgba(216,220,232,0.14)" stroke-width="0.4" fill="none" />
      <path d="M 2 34 Q 44 20, 82 28 T 98 16" stroke="rgba(216,220,232,0.12)" stroke-width="0.4" fill="none" />
      <!-- Connected stone garden walkway paths -->
      <path d="M 16 50 Q 32 45, 42 31 T 56 18 Q 74 22, 84 24" stroke="rgba(247,243,255,0.42)" stroke-width="0.7" stroke-dasharray="1.6 1.2" fill="none" />
      <path d="M 42 31 Q 54 44, 68 43 Q 77 35, 84 24" stroke="rgba(216,220,232,0.32)" stroke-width="0.55" stroke-dasharray="1.4 1.2" fill="none" />
      <!-- Architectural Conservatory & Observatory Domes -->
      <circle cx="42" cy="31" r="6.2" stroke="rgba(247,243,255,0.42)" stroke-width="0.5" fill="rgba(118,85,165,0.22)" />
      <rect x="50" y="13" width="12" height="9" rx="2" stroke="rgba(216,220,232,0.4)" stroke-width="0.45" fill="rgba(51,32,92,0.35)" />
      <circle cx="84" cy="24" r="4.8" stroke="rgba(247,243,255,0.48)" stroke-width="0.5" fill="rgba(118,85,165,0.26)" />
      <!-- Compass rose -->
      <g transform="translate(10, 14)" stroke="rgba(216,220,232,0.45)" stroke-width="0.4">
        <line x1="0" y1="-5" x2="0" y2="5" />
        <line x1="-5" y1="0" x2="5" y2="0" />
        <text x="0" y="-6.5" fill="rgba(247,243,255,0.6)" font-size="3" text-anchor="middle" stroke="none">N</text>
      </g>
    </svg>
  `;

  const pinsHtml = WEDDING_DATA.venuePins
    .map(
      (pin, i) => `
      <button
        type="button"
        class="venue-pin-btn ${i === 1 ? 'active' : ''}"
        style="left:${pin.x}%;top:${pin.y}%"
        data-pin-id="${pin.id}"
      >
        ${pin.label}
      </button>
    `
    )
    .join('');

  mapEl.innerHTML = blueprintSvg + pinsHtml;

  const btns = Array.from(mapEl.querySelectorAll('.venue-pin-btn'));
  btns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const pin = WEDDING_DATA.venuePins.find((p) => p.id === btn.dataset.pinId);
      if (!pin) return;
      btns.forEach((b) => b.classList.toggle('active', b === btn));
      if (detailEl) {
        detailEl.innerHTML = `<strong>${pin.label}:</strong> ${pin.description}`;
      }
    });
  });
}
