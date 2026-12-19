import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const CAMERA_KEYFRAMES = [
  { id: '#hero', x: 0.4, y: 0.5, z: 12.2, lookX: 0.2, lookY: 0.2, lookZ: -8.5 },
  { id: '#families', x: -2.2, y: 1.2, z: 10.6, lookX: -1.4, lookY: 0.6, lookZ: -9.5 },
  { id: '#story', x: 2.8, y: 0.8, z: 9.2, lookX: 0.6, lookY: 0.3, lookZ: -9.0 },
  { id: '#schedule', x: -4.2, y: -1.1, z: 10.4, lookX: -3.2, lookY: -1.4, lookZ: -11.0 },
  { id: '#countdown', x: 4.5, y: 2.1, z: 8.8, lookX: 3.4, lookY: 1.5, lookZ: -9.2 },
  { id: '#gallery', x: -1.2, y: 2.4, z: 11.4, lookX: -0.4, lookY: 0.8, lookZ: -9.0 },
  { id: '#venue', x: 3.8, y: -1.6, z: 10.8, lookX: 1.5, lookY: -0.8, lookZ: -10.5 },
  { id: '#rsvp', x: 0.0, y: 0.4, z: 9.6, lookX: 0.0, lookY: 0.2, lookZ: -8.5 },
  { id: '#music', x: -2.4, y: -0.6, z: 11.2, lookX: -0.8, lookY: 0.0, lookZ: -9.0 },
  { id: '#closing', x: 0.0, y: 0.4, z: 7.4, lookX: 0.0, lookY: 0.4, lookZ: -7.5 }
];

export function initScrollChoreography(universeEngine) {
  const isReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const camState = universeEngine.camTargetState;

  // Depth-based cosmic camera transitions across all 10 wedding sections
  CAMERA_KEYFRAMES.forEach((kf) => {
    const el = document.querySelector(kf.id);
    if (!el) return;

    ScrollTrigger.create({
      trigger: el,
      start: 'top 62%',
      end: 'bottom 38%',
      onEnter: () => tweenCameraTo(camState, kf, isReducedMotion),
      onEnterBack: () => tweenCameraTo(camState, kf, isReducedMotion)
    });
  });

  // Gentle planetary orbital scroll rotation
  gsap.to(universeEngine.celestialBodies.systemGroup.rotation, {
    y: 0.48,
    ease: 'none',
    scrollTrigger: {
      trigger: '#wedding-main',
      start: 'top top',
      end: 'bottom bottom',
      scrub: 1.4
    }
  });

  // Section reveal animations (never hide cards already inside or above viewport)
  if (!isReducedMotion) {
    document.querySelectorAll('.reveal-up').forEach((el) => {
      const rect = el.getBoundingClientRect();
      if (rect.top <= window.innerHeight * 0.92) return;

      gsap.set(el, { opacity: 0, y: 26 });
      ScrollTrigger.create({
        trigger: el,
        start: 'top 90%',
        once: true,
        onEnter: () => {
          gsap.to(el, {
            opacity: 1,
            y: 0,
            duration: 0.72,
            ease: 'power3.out',
            clearProps: 'transform,opacity'
          });
        }
      });
    });
  }
}

function tweenCameraTo(camState, kf, isReducedMotion) {
  if (isReducedMotion) {
    Object.assign(camState, {
      x: kf.x,
      y: kf.y,
      z: kf.z,
      lookX: kf.lookX,
      lookY: kf.lookY,
      lookZ: kf.lookZ
    });
    return;
  }

  gsap.to(camState, {
    x: kf.x,
    y: kf.y,
    z: kf.z,
    lookX: kf.lookX,
    lookY: kf.lookY,
    lookZ: kf.lookZ,
    duration: 1.45,
    ease: 'power2.out',
    overwrite: 'auto'
  });
}
