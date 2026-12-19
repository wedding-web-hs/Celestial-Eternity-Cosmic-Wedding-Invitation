import './styles/tokens.css';
import './styles/base.css';
import './styles/intro.css';
import './styles/sections.css';
import './styles/music-nav.css';

import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

import { UniverseEngine } from './three/UniverseEngine.js';
import { initScrollChoreography } from './three/ScrollChoreography.js';
import { initCursorConstellation } from './three/CursorConstellation.js';

import { IntroSequence } from './components/IntroSequence.js';
import { initHolographicTilt } from './components/HolographicTilt.js';
import { initNavigation } from './components/Navigation.js';
import { renderStoryTimeline } from './components/StoryTimeline.js';
import { initSchedule } from './components/Schedule.js';
import { initCountdown } from './components/Countdown.js';
import { initGallery } from './components/Gallery.js';
import { initVenueMap } from './components/VenueMap.js';
import { initRsvpForm } from './components/RsvpForm.js';
import { MusicPlayer } from './components/MusicPlayer.js';

function bootstrap() {
  const universeCanvas = document.getElementById('universe-canvas');
  const cursorCanvas = document.getElementById('constellation-cursor-canvas');

  let navController = null;
  const universe = new UniverseEngine(universeCanvas, (selectedSkyKey) => {
    navController?.updateSkyBodyInfo(selectedSkyKey);
  });

  if (cursorCanvas) {
    initCursorConstellation(cursorCanvas);
  }

  // Render & bind all 10 Wedding Sections
  renderStoryTimeline();
  initSchedule();
  initCountdown();
  initGallery();
  initVenueMap();
  initRsvpForm();
  initHolographicTilt();

  const musicPlayer = new MusicPlayer();

  // Initialize GSAP + ScrollTrigger depth camera & section transitions
  initScrollChoreography(universe);

  // Cinematic 3D Intro Sequence
  const intro = new IntroSequence(universe, ({ withMusic }) => {
    if (withMusic) {
      musicPlayer.play();
    }
    requestAnimationFrame(() => ScrollTrigger.refresh());
  });

  navController = initNavigation({
    universeEngine: universe,
    onReplayIntro: () => {
      window.scrollTo({ top: 0, behavior: 'auto' });
      intro.start();
    }
  });

  // Allow skipping intro immediately via ?skipIntro=1 for direct deep-linking
  const params = new URLSearchParams(window.location.search);
  if (params.get('skipIntro') === '1') {
    intro.finishIntro({ withMusic: false });
  } else {
    intro.start();
  }
}

window.addEventListener('DOMContentLoaded', bootstrap);
