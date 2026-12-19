import { WEDDING_DATA } from '../data/weddingData.js';

export function initCountdown() {
  const daysEl = document.getElementById('cd-days');
  const hoursEl = document.getElementById('cd-hours');
  const minsEl = document.getElementById('cd-minutes');
  const secsEl = document.getElementById('cd-seconds');
  const tzEl = document.getElementById('cd-local-tz');

  const targetMs = Date.parse(WEDDING_DATA.couple.targetIsoUtc);

  if (tzEl) {
    try {
      const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
      const localDate = new Date(targetMs).toLocaleString(undefined, {
        dateStyle: 'medium',
        timeStyle: 'short'
      });
      tzEl.textContent = `Ceremony in your local time (${tz}): ${localDate}`;
    } catch {
      tzEl.textContent = 'May 22, 2027 · 5:00 PM PDT';
    }
  }

  function update() {
    const diff = Math.max(0, targetMs - Date.now());
    const totalSeconds = Math.floor(diff / 1000);
    const days = Math.floor(totalSeconds / 86400);
    const hours = Math.floor((totalSeconds % 86400) / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;

    if (daysEl) daysEl.textContent = String(days).padStart(3, '0');
    if (hoursEl) hoursEl.textContent = String(hours).padStart(2, '0');
    if (minsEl) minsEl.textContent = String(minutes).padStart(2, '0');
    if (secsEl) secsEl.textContent = String(seconds).padStart(2, '0');
  }

  update();
  return window.setInterval(update, 1000);
}
