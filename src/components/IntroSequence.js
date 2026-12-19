import gsap from 'gsap';

export class IntroSequence {
  constructor(universeEngine, onComplete) {
    this.universe = universeEngine;
    this.onComplete = onComplete;

    this.stageEl = document.getElementById('intro-stage');
    this.eyebrowEl = document.getElementById('intro-act-eyebrow');
    this.titleEl = document.getElementById('intro-act-title');
    this.subtitleEl = document.getElementById('intro-act-subtitle');
    this.narrativeEl = document.querySelector('.intro-narrative');
    this.constellationOverlay = document.getElementById('intro-constellation-overlay');
    this.cardPerspective = document.getElementById('intro-card-perspective');
    this.holoCard = document.getElementById('intro-holo-card');
    this.steps = Array.from(document.querySelectorAll('.intro-step'));

    this.skipBtn = document.getElementById('intro-skip-btn');
    this.enterMusicBtn = document.getElementById('enter-with-music-btn');
    this.enterSilentBtn = document.getElementById('enter-silent-btn');

    this.tl = null;
    this.isFinished = false;
    this._bindEvents();
  }

  _bindEvents() {
    this.skipBtn?.addEventListener('click', () => this.finishIntro({ withMusic: false }));
    this.enterMusicBtn?.addEventListener('click', () => this.finishIntro({ withMusic: true }));
    this.enterSilentBtn?.addEventListener('click', () => this.finishIntro({ withMusic: false }));

    // Subtle pointer tilt on revealed holographic invitation card
    this.holoCard?.addEventListener('pointermove', (e) => {
      if (!this.cardPerspective.classList.contains('is-active')) return;
      const rect = this.holoCard.getBoundingClientRect();
      const nx = (e.clientX - rect.left) / rect.width - 0.5;
      const ny = (e.clientY - rect.top) / rect.height - 0.5;
      gsap.to(this.holoCard, {
        rotateY: 180 + nx * 16,
        rotateX: -ny * 12,
        duration: 0.4,
        ease: 'power2.out'
      });
    });

    this.holoCard?.addEventListener('pointerleave', () => {
      if (!this.cardPerspective.classList.contains('is-active')) return;
      gsap.to(this.holoCard, {
        rotateY: 180,
        rotateX: 0,
        duration: 0.6,
        ease: 'power2.out'
      });
    });
  }

  _setStep(stepIndex, eyebrow, title, subtitle) {
    this.steps.forEach((dot, idx) => dot.classList.toggle('active', idx === stepIndex));
    if (this.eyebrowEl) this.eyebrowEl.textContent = eyebrow;
    if (this.titleEl) this.titleEl.textContent = title;
    if (this.subtitleEl) this.subtitleEl.textContent = subtitle;
  }

  start() {
    const isReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    this.isFinished = false;
    document.body.classList.add('intro-locked');
    this.stageEl.classList.remove('is-hidden');
    this.narrativeEl?.classList.remove('fade-away');
    this.constellationOverlay?.classList.remove('is-visible');
    this.cardPerspective?.classList.remove('is-active');

    // Reset 3D scene for dark universe opening
    const { starfield, celestialBodies, binaryAndConstellation } = this.universe;
    starfield.setRevealProgress(isReducedMotion ? 1 : 0);
    celestialBodies.setIntroMoonPosition(16, 4.2, -9, 0.9, 0);
    celestialBodies.setSystemReveal(0);
    binaryAndConstellation.setBinaryConvergence(0, 0);
    binaryAndConstellation.setConstellationDraw(0, 0);

    gsap.set(this.cardPerspective, { opacity: 0, scale: 0.85 });
    gsap.set(this.holoCard, { rotateY: 0, rotateX: 8, z: -80 });
    document.querySelectorAll('.constellation-stroke').forEach((path) => {
      gsap.set(path, { strokeDashoffset: 520 });
    });
    document.querySelectorAll('.constellation-nodes circle').forEach((c) => {
      gsap.set(c, { opacity: 0, scale: 0.4 });
    });

    if (isReducedMotion) {
      starfield.setRevealProgress(1);
      celestialBodies.setIntroMoonPosition(5.4, 2.4, -8.5, 1, 1);
      celestialBodies.setSystemReveal(1);
      binaryAndConstellation.enableContinuousOrbit();
      binaryAndConstellation.setConstellationDraw(1, 0.75);
      this.narrativeEl?.classList.add('fade-away');
      gsap.set(this.cardPerspective, { opacity: 1, scale: 1 });
      gsap.set(this.holoCard, { rotateY: 180, rotateX: 0, z: 0 });
      this.cardPerspective.classList.add('is-active');
      return;
    }

    if (this.tl) this.tl.kill();

    const state = {
      starReveal: 0,
      moonProgress: 0,
      binaryT: 0,
      binaryAlpha: 0,
      constellationT: 0,
      systemAlpha: 0
    };

    this.tl = gsap.timeline({ defaults: { ease: 'power2.inOut' } });

    // ACT I: Dark Universe -> Millions of Stars Appear Gradually
    this.tl.call(() =>
      this._setStep(
        0,
        'Act I · The Quiet Cosmos',
        'In the stillness of a dark universe…',
        'Millions of distant starlights awaken across the night.'
      )
    );
    this.tl.to(state, {
      starReveal: 1,
      duration: 2.3,
      ease: 'power1.inOut',
      onUpdate: () => starfield.setRevealProgress(state.starReveal)
    });

    // ACT II: 3D Moon Rotates Into Scene
    this.tl.call(() =>
      this._setStep(
        1,
        'Act II · Lunar Light',
        'A silver moon turns into view…',
        'Illuminating the coastal sky for May 22, 2027.'
      )
    );
    this.tl.to(state, {
      moonProgress: 1,
      duration: 2.1,
      ease: 'power3.out',
      onUpdate: () => {
        const p = state.moonProgress;
        const x = 16 * (1 - p) + 5.6 * p;
        const y = 4.2 * (1 - p) + 2.3 * p;
        const z = -9;
        celestialBodies.setIntroMoonPosition(x, y, z, 0.85 + 0.15 * p, Math.min(1, p * 1.4));
      }
    });

    // ACT III: Two Glowing Stars Move Towards Each Other
    this.tl.call(() =>
      this._setStep(
        2,
        'Act III · Two Souls',
        'Two glowing stars cross the sky…',
        'Drawn by shared gravity toward one eternal orbit.'
      )
    );
    this.tl.to(state, {
      binaryAlpha: 1,
      duration: 0.4,
      onUpdate: () => binaryAndConstellation.setBinaryConvergence(state.binaryT, state.binaryAlpha)
    });
    this.tl.to(state, {
      binaryT: 1,
      duration: 2.4,
      ease: 'power2.inOut',
      onUpdate: () => binaryAndConstellation.setBinaryConvergence(state.binaryT, state.binaryAlpha)
    });

    // ACT IV: Constellation Draws Couple's Initials (E & L)
    this.tl.call(() => {
      this._setStep(
        3,
        'Act IV · The Constellation',
        'Starlight traces their initials…',
        'Elena Vance & Lucas Mercer — E & L.'
      );
      this.constellationOverlay?.classList.add('is-visible');
      binaryAndConstellation.enableContinuousOrbit();
    });
    this.tl.to(
      state,
      {
        constellationT: 1,
        systemAlpha: 1,
        duration: 2.2,
        onUpdate: () => {
          binaryAndConstellation.setConstellationDraw(state.constellationT, 0.85);
          celestialBodies.setSystemReveal(state.systemAlpha);
        }
      },
      '<'
    );
    this.tl.to(
      '.constellation-stroke',
      {
        strokeDashoffset: 0,
        duration: 1.9,
        stagger: 0.18,
        ease: 'power2.out'
      },
      '<'
    );
    this.tl.to(
      '.constellation-nodes circle',
      {
        opacity: 1,
        scale: 1,
        duration: 0.6,
        stagger: 0.08,
        ease: 'back.out(2)'
      },
      '<0.2'
    );

    // ACT V: Floating Holographic Invitation Card Appears & Rotates in 3D to Reveal Invitation
    this.tl.call(() => {
      this._setStep(
        4,
        'Act V · Your Invitation',
        'You are invited…',
        'Opening your holographic invitation.'
      );
      this.narrativeEl?.classList.add('fade-away');
      this.constellationOverlay?.classList.remove('is-visible');
    });
    this.tl.to(this.cardPerspective, {
      opacity: 1,
      scale: 1,
      duration: 0.9,
      ease: 'power3.out'
    });
    this.tl.to(
      this.holoCard,
      {
        rotateY: 180,
        rotateX: 0,
        z: 0,
        duration: 1.55,
        ease: 'power3.inOut',
        onComplete: () => {
          this.cardPerspective?.classList.add('is-active');
        }
      },
      '+=0.35'
    );
  }

  finishIntro({ withMusic = false } = {}) {
    if (this.isFinished) return;
    this.isFinished = true;

    if (this.tl) {
      this.tl.kill();
    }

    // Ensure full 3D universe is visible & lively behind the wedding website
    this.universe.starfield.setRevealProgress(1);
    this.universe.celestialBodies.setIntroMoonPosition(5.6, 2.3, -8.5, 1, 1);
    this.universe.celestialBodies.setSystemReveal(1);
    this.universe.binaryAndConstellation.enableContinuousOrbit();
    this.universe.binaryAndConstellation.setConstellationDraw(1, 0.34);

    this.stageEl.classList.add('is-hidden');
    document.body.classList.remove('intro-locked');

    this.onComplete?.({ withMusic });
  }
}
