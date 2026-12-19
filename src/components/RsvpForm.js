import { initHolographicTilt } from './HolographicTilt.js';

const STORAGE_KEY = 'celestial-rsvp-2027';

function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

export function initRsvpForm() {
  const container = document.getElementById('rsvp-container');
  if (!container) return;

  function loadSaved() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  }

  function saveSubmission(data) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch {
      // Ignore storage failures
    }
  }

  function renderConfirmationPass(data) {
    const attending = data.attending === 'yes';
    const eventsText = data.events?.length ? data.events.join(', ') : 'Ceremony & Reception';
    container.innerHTML = `
      <div class="glass-card rsvp-pass-card holo-tilt" data-tilt-intensity="8">
        <div class="holo-foil-sheen" aria-hidden="true"></div>
        <span class="pass-badge">${attending ? 'Celestial Guest Pass Confirmed' : 'Warm Wishes Received'}</span>
        <h3>${attending ? `We Cannot Wait to Celebrate With You, ${escapeHtml(data.fullName)}` : `You Will Be Missed Beneath the Stars, ${escapeHtml(data.fullName)}`}</h3>
        <p class="section-lead">
          ${
            attending
              ? 'Your seat has been reserved for Elena & Lucas’s wedding celebration on May 22, 2027.'
              : 'Thank you for letting us know—your thoughtful words mean the universe to Elena & Lucas.'
          }
        </p>

        <div class="pass-summary-grid">
          <div>
            <span>Guest Party</span>
            <strong>${escapeHtml(data.fullName)}${attending ? ` (${escapeHtml(data.guestCount || '1')})` : ''}</strong>
          </div>
          <div>
            <span>Response</span>
            <strong>${attending ? 'Joyfully Accepts' : 'Regretfully Declines'}</strong>
          </div>
          ${
            attending
              ? `
            <div>
              <span>Events Selected</span>
              <strong>${escapeHtml(eventsText)}</strong>
            </div>
            <div>
              <span>Entrée Selection</span>
              <strong>${escapeHtml(data.entree || 'Chef’s Selection')}</strong>
            </div>
          `
              : ''
          }
          ${
            data.songRequest
              ? `
            <div>
              <span>Dance Floor Song</span>
              <strong>${escapeHtml(data.songRequest)}</strong>
            </div>
          `
              : ''
          }
          <div>
            <span>Confirmation Email</span>
            <strong>${escapeHtml(data.email)}</strong>
          </div>
        </div>

        <div class="hero-cta-group" style="justify-content:center">
          <button id="rsvp-edit-btn" type="button" class="btn-secondary-silver">
            Update RSVP Details
          </button>
        </div>
      </div>
    `;

    document.getElementById('rsvp-edit-btn')?.addEventListener('click', () => {
      renderForm(data);
    });
    initHolographicTilt();
  }

  function renderForm(prefill = null) {
    const attendingYes = !prefill || prefill.attending !== 'no';
    const checkedEvents = new Set(prefill?.events || ['Welcome Soirée', 'Ceremony & Reception']);

    container.innerHTML = `
      <form id="wedding-rsvp-form" class="glass-card rsvp-card holo-tilt" data-tilt-intensity="4" novalidate>
        <div class="holo-foil-sheen" aria-hidden="true"></div>
        <div class="rsvp-form-grid">
          <div class="form-field full-width">
            <span class="form-field-label">Will you join us under the stars?</span>
            <div class="attendance-toggle">
              <label class="attendance-option">
                <input type="radio" name="attending" value="yes" ${attendingYes ? 'checked' : ''} />
                <span>Joyfully Accepts</span>
              </label>
              <label class="attendance-option">
                <input type="radio" name="attending" value="no" ${!attendingYes ? 'checked' : ''} />
                <span>Regretfully Declines</span>
              </label>
            </div>
          </div>

          <div class="form-field">
            <label for="rsvp-name">Full Name(s) *</label>
            <input id="rsvp-name" name="fullName" type="text" required placeholder="e.g., Sophia & Marcus Bennett" value="${escapeHtml(prefill?.fullName || '')}" />
          </div>

          <div class="form-field">
            <label for="rsvp-email">Email Address *</label>
            <input id="rsvp-email" name="email" type="email" required placeholder="sophia@example.com" value="${escapeHtml(prefill?.email || '')}" />
          </div>

          <div class="form-field rsvp-attending-only" ${!attendingYes ? 'hidden' : ''}>
            <label for="rsvp-guests">Party Size</label>
            <select id="rsvp-guests" name="guestCount">
              <option value="1 Guest" ${prefill?.guestCount === '1 Guest' ? 'selected' : ''}>1 Guest</option>
              <option value="2 Guests" ${!prefill?.guestCount || prefill?.guestCount === '2 Guests' ? 'selected' : ''}>2 Guests</option>
              <option value="3 Guests" ${prefill?.guestCount === '3 Guests' ? 'selected' : ''}>3 Guests</option>
              <option value="4 Guests" ${prefill?.guestCount === '4 Guests' ? 'selected' : ''}>4 Guests</option>
            </select>
          </div>

          <div class="form-field rsvp-attending-only" ${!attendingYes ? 'hidden' : ''}>
            <label for="rsvp-entree">Dinner Entrée Preference</label>
            <select id="rsvp-entree" name="entree">
              <option value="Herb-Crusted Pacific Sea Bass" ${prefill?.entree === 'Herb-Crusted Pacific Sea Bass' ? 'selected' : ''}>Herb-Crusted Pacific Sea Bass</option>
              <option value="Filet Mignon · Black Truffle Jus" ${prefill?.entree === 'Filet Mignon · Black Truffle Jus' ? 'selected' : ''}>Filet Mignon · Black Truffle Jus</option>
              <option value="Wild Mushroom & Sage Risotto (V / GF)" ${prefill?.entree === 'Wild Mushroom & Sage Risotto (V / GF)' ? 'selected' : ''}>Wild Mushroom & Sage Risotto (V / GF)</option>
            </select>
          </div>

          <div class="form-field full-width rsvp-attending-only" ${!attendingYes ? 'hidden' : ''}>
            <span class="form-field-label">Weekend Events Attending</span>
            <div class="events-check-grid">
              <label class="event-checkbox-pill">
                <input type="checkbox" name="events" value="Welcome Soirée" ${checkedEvents.has('Welcome Soirée') ? 'checked' : ''} />
                <span>Fri · Welcome Soirée</span>
              </label>
              <label class="event-checkbox-pill">
                <input type="checkbox" name="events" value="Ceremony & Reception" ${checkedEvents.has('Ceremony & Reception') ? 'checked' : ''} />
                <span>Sat · Ceremony &amp; Dinner</span>
              </label>
              <label class="event-checkbox-pill">
                <input type="checkbox" name="events" value="Farewell Brunch" ${checkedEvents.has('Farewell Brunch') ? 'checked' : ''} />
                <span>Sun · Farewell Brunch</span>
              </label>
            </div>
          </div>

          <div class="form-field rsvp-attending-only" ${!attendingYes ? 'hidden' : ''}>
            <label for="rsvp-dietary">Dietary Notes or Allergies</label>
            <input id="rsvp-dietary" name="dietary" type="text" placeholder="Optional (e.g., nut allergy, gluten-free)" value="${escapeHtml(prefill?.dietary || '')}" />
          </div>

          <div class="form-field rsvp-attending-only" ${!attendingYes ? 'hidden' : ''}>
            <label for="rsvp-song">Dance Floor Song Request</label>
            <input id="rsvp-song" name="songRequest" type="text" placeholder="Song & Artist" value="${escapeHtml(prefill?.songRequest || '')}" />
          </div>

          <div class="form-field full-width">
            <label for="rsvp-note">Blessing or Note for Elena &amp; Lucas</label>
            <textarea id="rsvp-note" name="note" placeholder="Share a toast, memory, or marriage blessing...">${escapeHtml(prefill?.note || '')}</textarea>
          </div>

          <div class="rsvp-submit-row">
            <p id="rsvp-error" class="rsvp-error-msg" role="alert"></p>
            <button type="submit" class="btn-primary-celestial">
              Confirm Wedding RSVP
            </button>
          </div>
        </div>
      </form>
    `;

    const form = document.getElementById('wedding-rsvp-form');
    const errorEl = document.getElementById('rsvp-error');
    const attendingOnlyFields = Array.from(form.querySelectorAll('.rsvp-attending-only'));

    form.querySelectorAll('input[name="attending"]').forEach((radio) => {
      radio.addEventListener('change', () => {
        const isYes = radio.value === 'yes' && radio.checked;
        attendingOnlyFields.forEach((f) => {
          f.hidden = !isYes;
        });
      });
    });

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const fd = new FormData(form);
      const fullName = String(fd.get('fullName') || '').trim();
      const email = String(fd.get('email') || '').trim();
      const attending = String(fd.get('attending') || 'yes');

      if (!fullName) {
        if (errorEl) errorEl.textContent = 'Please enter your name(s) to confirm your invitation.';
        return;
      }
      if (!email || !email.includes('@')) {
        if (errorEl) errorEl.textContent = 'Please provide a valid email address for event updates.';
        return;
      }

      const submission = {
        fullName,
        email,
        attending,
        guestCount: String(fd.get('guestCount') || '1 Guest'),
        entree: String(fd.get('entree') || ''),
        events: fd.getAll('events').map(String),
        dietary: String(fd.get('dietary') || '').trim(),
        songRequest: String(fd.get('songRequest') || '').trim(),
        note: String(fd.get('note') || '').trim(),
        submittedAt: new Date().toISOString()
      };

      saveSubmission(submission);
      renderConfirmationPass(submission);
    });

    initHolographicTilt();
  }

  const saved = loadSaved();
  if (saved) {
    renderConfirmationPass(saved);
  } else {
    renderForm();
  }
}
