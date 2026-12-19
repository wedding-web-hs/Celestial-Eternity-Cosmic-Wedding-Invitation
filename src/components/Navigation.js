import { WEDDING_DATA } from '../data/weddingData.js';

export function initNavigation({ universeEngine, onReplayIntro }) {
  const skyToggleBtn = document.getElementById('sky-explorer-toggle');
  const heroSkyBtn = document.getElementById('hero-explore-sky-btn');
  const skyHud = document.getElementById('sky-explorer-hud');
  const skyHudClose = document.getElementById('sky-hud-close');
  const skyBodyName = document.getElementById('sky-body-name');
  const skyBodyDesc = document.getElementById('sky-body-desc');
  const presetBtns = Array.from(document.querySelectorAll('.sky-preset-btn'));

  const replayBtn = document.getElementById('replay-intro-btn');
  const closingReplayBtn = document.getElementById('closing-replay-btn');

  const mobileMenuBtn = document.getElementById('mobile-menu-btn');
  const mobileDrawer = document.getElementById('mobile-drawer');

  function updateSkyBodyInfo(key) {
    const info = WEDDING_DATA.celestialBodies[key] || WEDDING_DATA.celestialBodies.overview;
    if (skyBodyName) skyBodyName.textContent = info.name;
    if (skyBodyDesc) skyBodyDesc.textContent = info.description;
    presetBtns.forEach((btn) => btn.classList.toggle('active', btn.dataset.target === key));
  }

  function setSkyMode(enabled) {
    universeEngine.setSkyExplorerMode(enabled);
    skyToggleBtn?.setAttribute('aria-pressed', String(enabled));
    if (skyHud) skyHud.hidden = !enabled;
    if (enabled) updateSkyBodyInfo('overview');
  }

  skyToggleBtn?.addEventListener('click', () => {
    setSkyMode(!universeEngine.skyExplorerMode);
  });

  heroSkyBtn?.addEventListener('click', () => {
    setSkyMode(true);
  });

  skyHudClose?.addEventListener('click', () => {
    setSkyMode(false);
  });

  presetBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const target = btn.dataset.target;
      universeEngine.focusBody(target);
      updateSkyBodyInfo(target);
    });
  });

  replayBtn?.addEventListener('click', () => {
    if (universeEngine.skyExplorerMode) setSkyMode(false);
    onReplayIntro?.();
  });

  closingReplayBtn?.addEventListener('click', () => {
    if (universeEngine.skyExplorerMode) setSkyMode(false);
    onReplayIntro?.();
  });

  // Mobile Menu Drawer
  mobileMenuBtn?.addEventListener('click', () => {
    const isExpanded = mobileMenuBtn.getAttribute('aria-expanded') === 'true';
    mobileMenuBtn.setAttribute('aria-expanded', String(!isExpanded));
    if (mobileDrawer) mobileDrawer.hidden = isExpanded;
  });

  mobileDrawer?.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => {
      mobileMenuBtn?.setAttribute('aria-expanded', 'false');
      mobileDrawer.hidden = true;
    });
  });

  // Highlight active section in desktop nav
  const navLinks = Array.from(document.querySelectorAll('.nav-links a[href^="#"]'));
  const sectionObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const id = `#${entry.target.id}`;
        navLinks.forEach((a) => a.classList.toggle('active', a.getAttribute('href') === id));
      });
    },
    { rootMargin: '-40% 0px -50% 0px' }
  );

  document.querySelectorAll('.wedding-section[id]').forEach((sec) => sectionObserver.observe(sec));

  return { updateSkyBodyInfo, setSkyMode };
}
