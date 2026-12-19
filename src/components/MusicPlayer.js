import { WEDDING_DATA } from '../data/weddingData.js';

// Polyphonic Web Audio Celestial Synthesizer — zero external MP3 failures
const TRACK_PATTERNS = [
  // Nocturne I: Db Major shimmering Rhodes & harp arpeggios
  {
    tempoSec: 0.56,
    chords: [
      [277.18, 349.23, 415.3, 523.25], // DbMaj7
      [233.08, 277.18, 349.23, 466.16], // Bbm7
      [185.0, 277.18, 349.23, 415.3], // GbMaj7
      [207.65, 311.13, 415.3, 523.25] // Ab6
    ]
  },
  // Nocturne II: F Major 3/4 waltz harmonics
  {
    tempoSec: 0.44,
    chords: [
      [174.61, 261.63, 329.63, 440.0], // FMaj7
      [146.83, 220.0, 261.63, 349.23], // Dm7
      [233.08, 293.66, 349.23, 440.0], // BbMaj7
      [196.0, 261.63, 329.63, 392.0] // Csus4 -> C
    ]
  },
  // Nocturne III: Ambient A minor / C major chimes
  {
    tempoSec: 0.68,
    chords: [
      [220.0, 261.63, 329.63, 493.88], // Am9
      [174.61, 261.63, 329.63, 392.0], // FMaj9
      [130.81, 261.63, 329.63, 392.0], // C
      [196.0, 246.94, 329.63, 392.0] // G6
    ]
  }
];

export class MusicPlayer {
  constructor() {
    this.tracks = WEDDING_DATA.soundtrack;
    this.currentIndex = 0;
    this.isPlaying = false;
    this.volume = 0.55;

    this.ctx = null;
    this.masterGain = null;
    this.analyser = null;
    this.dataArray = null;
    this.schedulerId = null;
    this.stepIndex = 0;

    this._cacheElements();
    this._renderTrackList();
    this._bindEvents();
    this._updateUI();
    this._drawVisualizer();
  }

  _cacheElements() {
    this.miniBar = document.getElementById('floating-music-bar');
    this.miniPlayBtn = document.getElementById('mini-play-btn');
    this.miniPlayIcon = document.getElementById('mini-play-icon');
    this.miniTitle = document.getElementById('mini-track-title');
    this.miniStatus = document.getElementById('mini-track-status');
    this.miniNextBtn = document.getElementById('mini-next-btn');
    this.miniVolume = document.getElementById('mini-volume-slider');

    this.showcasePlayBtn = document.getElementById('showcase-play-btn');
    this.showcasePrevBtn = document.getElementById('showcase-prev-btn');
    this.showcaseNextBtn = document.getElementById('showcase-next-btn');
    this.trackListEl = document.getElementById('music-track-list');
    this.vizCanvas = document.getElementById('music-visualizer-canvas');
  }

  _ensureAudioContext() {
    if (this.ctx) return;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;

    this.ctx = new AudioCtx();
    this.masterGain = this.ctx.createGain();
    this.masterGain.gain.value = this.volume;

    this.analyser = this.ctx.createAnalyser();
    this.analyser.fftSize = 64;
    this.dataArray = new Uint8Array(this.analyser.frequencyBinCount);

    // Subtle stereo delay reverb sheen
    this.delay = this.ctx.createDelay();
    this.delay.delayTime.value = 0.34;
    this.feedback = this.ctx.createGain();
    this.feedback.gain.value = 0.32;

    this.masterGain.connect(this.analyser);
    this.masterGain.connect(this.delay);
    this.delay.connect(this.feedback);
    this.feedback.connect(this.delay);
    this.delay.connect(this.analyser);
    this.analyser.connect(this.ctx.destination);
  }

  _playCelestialVoice(freq, durationSec, type = 'sine', peakGain = 0.08) {
    if (!this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const filter = this.ctx.createBiquadFilter();
    const env = this.ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(2200, now);

    env.gain.setValueAtTime(0.0001, now);
    env.gain.linearRampToValueAtTime(peakGain, now + 0.09);
    env.gain.exponentialRampToValueAtTime(0.0001, now + durationSec);

    osc.connect(filter);
    filter.connect(env);
    env.connect(this.masterGain);

    osc.start(now);
    osc.stop(now + durationSec + 0.05);
  }

  _tickNote() {
    const pattern = TRACK_PATTERNS[this.currentIndex % TRACK_PATTERNS.length];
    const chordIdx = Math.floor(this.stepIndex / 4) % pattern.chords.length;
    const noteIdx = this.stepIndex % 4;
    const chord = pattern.chords[chordIdx];

    // On downbeat of each chord, layer warm low harmonic pad
    if (noteIdx === 0) {
      this._playCelestialVoice(chord[0] * 0.5, pattern.tempoSec * 4.2, 'triangle', 0.09);
      this._playCelestialVoice(chord[1], pattern.tempoSec * 3.8, 'sine', 0.05);
    }

    // Arpeggiated starlight chime note
    const shimmerFreq = chord[noteIdx] * (this.stepIndex % 8 === 7 ? 2 : 1);
    this._playCelestialVoice(shimmerFreq, pattern.tempoSec * 2.2, 'sine', 0.075);
    this.stepIndex++;
  }

  play() {
    this._ensureAudioContext();
    if (!this.ctx) return;
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
    if (this.isPlaying) return;

    this.isPlaying = true;
    const pattern = TRACK_PATTERNS[this.currentIndex % TRACK_PATTERNS.length];
    this._tickNote();
    this.schedulerId = window.setInterval(() => this._tickNote(), pattern.tempoSec * 1000);
    this._updateUI();
  }

  pause() {
    this.isPlaying = false;
    if (this.schedulerId) {
      window.clearInterval(this.schedulerId);
      this.schedulerId = null;
    }
    this._updateUI();
  }

  toggle() {
    if (this.isPlaying) {
      this.pause();
    } else {
      this.play();
    }
  }

  selectTrack(idx) {
    this.currentIndex = (idx + this.tracks.length) % this.tracks.length;
    this.stepIndex = 0;
    const wasPlaying = this.isPlaying;
    if (wasPlaying) {
      this.pause();
      this.play();
    } else {
      this._updateUI();
    }
  }

  _setVolume(val) {
    this.volume = Math.max(0, Math.min(1, Number(val)));
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(this.volume, this.ctx.currentTime, 0.04);
    }
  }

  _renderTrackList() {
    if (!this.trackListEl) return;
    this.trackListEl.innerHTML = this.tracks
      .map(
        (t, idx) => `
        <button type="button" class="track-item-btn ${idx === 0 ? 'active' : ''}" data-track-idx="${idx}">
          <div>
            <span class="track-item-title">${t.title}</span>
            <span class="track-item-sub">${t.subtitle}</span>
          </div>
          <span>${t.durationLabel}</span>
        </button>
      `
      )
      .join('');

    this.trackListEl.querySelectorAll('.track-item-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.selectTrack(Number(btn.dataset.trackIdx));
        if (!this.isPlaying) this.play();
      });
    });
  }

  _bindEvents() {
    this.miniPlayBtn?.addEventListener('click', () => this.toggle());
    this.showcasePlayBtn?.addEventListener('click', () => this.toggle());
    this.miniNextBtn?.addEventListener('click', () => this.selectTrack(this.currentIndex + 1));
    this.showcaseNextBtn?.addEventListener('click', () => this.selectTrack(this.currentIndex + 1));
    this.showcasePrevBtn?.addEventListener('click', () => this.selectTrack(this.currentIndex - 1));
    this.miniVolume?.addEventListener('input', (e) => this._setVolume(e.target.value));
  }

  _updateUI() {
    const track = this.tracks[this.currentIndex];
    if (this.miniTitle) this.miniTitle.textContent = track.title;
    if (this.miniStatus) {
      this.miniStatus.textContent = this.isPlaying ? 'Playing · Celestial Suite' : 'Paused · Click to listen';
    }
    if (this.miniPlayIcon) this.miniPlayIcon.innerHTML = this.isPlaying ? '&#10074;&#10074;' : '&#9654;';
    if (this.showcasePlayBtn) {
      this.showcasePlayBtn.textContent = this.isPlaying ? 'Pause Soundtrack' : 'Play Soundtrack';
    }
    this.miniBar?.classList.toggle('is-playing', this.isPlaying);

    this.trackListEl?.querySelectorAll('.track-item-btn').forEach((btn, idx) => {
      btn.classList.toggle('active', idx === this.currentIndex);
    });
  }

  _drawVisualizer() {
    requestAnimationFrame(() => this._drawVisualizer());
    if (!this.vizCanvas) return;
    const ctx = this.vizCanvas.getContext('2d');
    const w = this.vizCanvas.width;
    const h = this.vizCanvas.height;

    ctx.clearRect(0, 0, w, h);

    // Subtle cosmic backdrop
    const bg = ctx.createLinearGradient(0, 0, 0, h);
    bg.addColorStop(0, 'rgba(51, 32, 92, 0.35)');
    bg.addColorStop(1, 'rgba(8, 13, 37, 0.85)');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    const bars = 28;
    const barWidth = (w - 40) / bars;
    if (this.analyser && this.isPlaying && this.dataArray) {
      this.analyser.getByteFrequencyData(this.dataArray);
    }

    const time = performance.now() * 0.0022;
    for (let i = 0; i < bars; i++) {
      const liveVal =
        this.isPlaying && this.dataArray ? this.dataArray[i % this.dataArray.length] / 255 : 0;
      const idleWave = 0.14 + 0.1 * Math.sin(time + i * 0.35);
      const amp = this.isPlaying ? Math.max(idleWave, liveVal * 0.92) : idleWave * 0.6;
      const barH = amp * (h - 46);
      const x = 20 + i * barWidth;
      const y = h - 22 - barH;

      const grad = ctx.createLinearGradient(x, y, x, h - 22);
      grad.addColorStop(0, '#F7F3FF');
      grad.addColorStop(0.55, '#7655A5');
      grad.addColorStop(1, '#33205C');

      ctx.fillStyle = grad;
      ctx.beginPath();
      if (typeof ctx.roundRect === 'function') {
        ctx.roundRect(x + 1.5, y, Math.max(3, barWidth - 4), barH, 4);
      } else {
        ctx.rect(x + 1.5, y, Math.max(3, barWidth - 4), barH);
      }
      ctx.fill();
    }
  }
}
