import { WEDDING_DATA } from '../data/weddingData.js';
import { downloadEventIcs, downloadFullWeekendIcs } from '../utils/calendarIcs.js';
import { initHolographicTilt } from './HolographicTilt.js';

export function initSchedule() {
  const grid = document.getElementById('schedule-grid');
  const pills = Array.from(document.querySelectorAll('.schedule-filter-group .filter-pill'));
  const fullBtn = document.getElementById('download-full-schedule-ics');
  const heroIcsBtn = document.getElementById('hero-download-ics');
  const countdownIcsBtn = document.getElementById('countdown-ics-btn');

  let activeDay = 'all';

  function render() {
    if (!grid) return;
    const filtered =
      activeDay === 'all'
        ? WEDDING_DATA.events
        : WEDDING_DATA.events.filter((ev) => ev.day === activeDay);

    grid.innerHTML = filtered
      .map(
        (ev) => `
        <article class="glass-card schedule-card holo-tilt ${ev.highlight ? 'is-highlight' : ''}" data-tilt-intensity="6">
          <div class="holo-foil-sheen" aria-hidden="true"></div>
          <div class="schedule-card-top">
            <span>${ev.dayLabel}</span>
            <span class="schedule-time">${ev.time}</span>
          </div>
          <h3>${ev.title}</h3>
          <p class="schedule-loc">${ev.location}</p>
          <p class="schedule-desc">${ev.description}</p>
          <div class="schedule-footer">
            <span>Attire: ${ev.attire}</span>
            <button type="button" class="event-ics-link" data-event-id="${ev.id}">
              + Calendar
            </button>
          </div>
        </article>
      `
      )
      .join('');

    grid.querySelectorAll('.event-ics-link').forEach((btn) => {
      btn.addEventListener('click', () => {
        const ev = WEDDING_DATA.events.find((item) => item.id === btn.dataset.eventId);
        if (ev) downloadEventIcs(ev);
      });
    });

    initHolographicTilt();
  }

  pills.forEach((pill) => {
    pill.addEventListener('click', () => {
      activeDay = pill.dataset.day;
      pills.forEach((p) => {
        const isSelected = p === pill;
        p.classList.toggle('active', isSelected);
        p.setAttribute('aria-selected', String(isSelected));
      });
      render();
    });
  });

  const ceremonyEvent = WEDDING_DATA.events.find((e) => e.id === 'ceremony');
  fullBtn?.addEventListener('click', () => downloadFullWeekendIcs());
  heroIcsBtn?.addEventListener('click', () => ceremonyEvent && downloadEventIcs(ceremonyEvent));
  countdownIcsBtn?.addEventListener('click', () => ceremonyEvent && downloadEventIcs(ceremonyEvent));

  render();
}
