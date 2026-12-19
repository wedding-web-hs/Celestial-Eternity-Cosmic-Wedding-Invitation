import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import gsap from 'gsap';
import { StarfieldLayer } from './StarfieldLayer.js';
import { CelestialBodies } from './CelestialBodies.js';
import { BinaryStarsAndConstellation } from './BinaryStarsAndConstellation.js';

export class UniverseEngine {
  constructor(canvas, onBodySelect) {
    this.canvas = canvas;
    this.onBodySelect = onBodySelect;
    this.isReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color('#080D25');
    this.scene.fog = new THREE.FogExp2('#080D25', 0.0042);

    const width = window.innerWidth;
    const height = window.innerHeight;
    this.camera = new THREE.PerspectiveCamera(48, width / height, 0.1, 300);
    this.camera.position.set(0, 0, 12);

    this.renderer = new THREE.WebGLRenderer({
      canvas: this.canvas,
      antialias: true,
      alpha: false,
      powerPreference: 'high-performance'
    });
    this.renderer.setSize(width, height);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.12;

    this.controls = new OrbitControls(this.camera, this.canvas);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.06;
    this.controls.minDistance = 5;
    this.controls.maxDistance = 42;
    this.controls.enabled = false;
    this.controls.target.set(0, 0, -7);

    // Base camera state driven by Intro or ScrollChoreography
    this.camTargetState = {
      x: 0,
      y: 0,
      z: 12,
      lookX: 0,
      lookY: 0,
      lookZ: -8
    };
    this.pointer = { x: 0, y: 0, smoothX: 0, smoothY: 0 };
    this.skyExplorerMode = false;
    this.raycaster = new THREE.Raycaster();
    this.pointerNdc = new THREE.Vector2();

    this._setupLighting();
    this.starfield = new StarfieldLayer(this.scene, this.isReducedMotion);
    this.celestialBodies = new CelestialBodies(this.scene, this.isReducedMotion);
    this.binaryAndConstellation = new BinaryStarsAndConstellation(this.scene, this.isReducedMotion);

    this.clock = new THREE.Clock();
    this._bindEvents();
    this._animate();
  }

  _setupLighting() {
    const ambient = new THREE.AmbientLight('#43317a', 1.15);
    const moonSunLight = new THREE.DirectionalLight('#F7F3FF', 2.45);
    moonSunLight.position.set(-14, 10, 12);

    const cosmicRim = new THREE.PointLight('#7655A5', 5.2, 65);
    cosmicRim.position.set(12, -6, -4);

    const silverFill = new THREE.DirectionalLight('#D8DCE8', 0.65);
    silverFill.position.set(10, -8, 10);

    this.scene.add(ambient, moonSunLight, cosmicRim, silverFill);
  }

  _bindEvents() {
    this._onResize = () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      this.camera.aspect = w / h;
      this.camera.updateProjectionMatrix();
      this.renderer.setSize(w, h);
      const pr = Math.min(window.devicePixelRatio || 1, 2);
      this.renderer.setPixelRatio(pr);
      this.starfield.resize(pr);
    };

    this._onPointerMove = (e) => {
      const nx = (e.clientX / window.innerWidth) * 2 - 1;
      const ny = -(e.clientY / window.innerHeight) * 2 + 1;
      this.pointer.x = nx;
      this.pointer.y = ny;
    };

    this._onCanvasPointerDown = (e) => {
      this._downPos = { x: e.clientX, y: e.clientY };
    };

    this._onCanvasClick = (e) => {
      if (!this.skyExplorerMode || !this._downPos) return;
      const moved = Math.hypot(e.clientX - this._downPos.x, e.clientY - this._downPos.y);
      if (moved > 8) return; // Ignore orbit drags

      this.pointerNdc.x = (e.clientX / window.innerWidth) * 2 - 1;
      this.pointerNdc.y = -(e.clientY / window.innerHeight) * 2 + 1;
      this.raycaster.setFromCamera(this.pointerNdc, this.camera);

      const targets = [
        ...this.celestialBodies.interactiveTargets,
        ...this.binaryAndConstellation.interactiveTargets
      ];
      const hits = this.raycaster.intersectObjects(targets, false);
      if (hits.length > 0) {
        const skyKey = hits[0].object.userData.skyKey;
        if (skyKey) {
          this.focusBody(skyKey);
          this.onBodySelect?.(skyKey);
        }
      }
    };

    window.addEventListener('resize', this._onResize);
    window.addEventListener('pointermove', this._onPointerMove, { passive: true });
    this.canvas.addEventListener('pointerdown', this._onCanvasPointerDown);
    this.canvas.addEventListener('click', this._onCanvasClick);
  }

  setSkyExplorerMode(enabled) {
    this.skyExplorerMode = enabled;
    this.controls.enabled = enabled;
    document.body.classList.toggle('sky-explorer-active', enabled);

    if (enabled) {
      this.focusBody('overview');
    } else {
      gsap.to(this.camera.position, {
        x: this.camTargetState.x,
        y: this.camTargetState.y,
        z: this.camTargetState.z,
        duration: 1.0,
        ease: 'power3.out'
      });
    }
  }

  focusBody(targetKey) {
    let destPos = new THREE.Vector3(0, 1.5, 16);
    let destLook = new THREE.Vector3(0, 0, -8);

    if (targetKey === 'moon') {
      const m = this.celestialBodies.getMoonWorldPosition();
      destLook.copy(m);
      destPos.set(m.x - 2.6, m.y + 1.2, m.z + 7.2);
    } else if (targetKey === 'planet') {
      const p = this.celestialBodies.getPlanetWorldPosition();
      destLook.copy(p);
      destPos.set(p.x + 3.2, p.y + 2.4, p.z + 8.6);
    } else if (targetKey === 'binary') {
      const b = this.binaryAndConstellation.getBinaryCenterWorld();
      destLook.copy(b);
      destPos.set(b.x, b.y + 0.6, b.z + 6.8);
    } else if (targetKey === 'constellation') {
      const c = this.binaryAndConstellation.getConstellationWorld();
      destLook.copy(c);
      destPos.set(c.x, c.y + 0.2, c.z + 11.2);
    }

    gsap.to(this.camera.position, {
      x: destPos.x,
      y: destPos.y,
      z: destPos.z,
      duration: 1.15,
      ease: 'power3.inOut'
    });
    gsap.to(this.controls.target, {
      x: destLook.x,
      y: destLook.y,
      z: destLook.z,
      duration: 1.15,
      ease: 'power3.inOut'
    });
  }

  _animate() {
    this._rafId = requestAnimationFrame(() => this._animate());
    const delta = Math.min(this.clock.getDelta(), 0.05);
    const elapsed = this.clock.elapsedTime;

    this.starfield.update(elapsed, delta);
    this.celestialBodies.update(elapsed, delta, { orbitActive: !this.skyExplorerMode });
    this.binaryAndConstellation.update(elapsed, delta);

    if (this.skyExplorerMode) {
      this.controls.update();
    } else {
      const parallaxScale = this.isReducedMotion ? 0 : 1;
      this.pointer.smoothX += (this.pointer.x - this.pointer.smoothX) * 0.04;
      this.pointer.smoothY += (this.pointer.y - this.pointer.smoothY) * 0.04;

      this.camera.position.x = this.camTargetState.x + this.pointer.smoothX * 0.85 * parallaxScale;
      this.camera.position.y = this.camTargetState.y + this.pointer.smoothY * 0.52 * parallaxScale;
      this.camera.position.z = this.camTargetState.z;
      this.camera.lookAt(
        this.camTargetState.lookX,
        this.camTargetState.lookY,
        this.camTargetState.lookZ
      );
    }

    this.renderer.render(this.scene, this.camera);
  }
}
