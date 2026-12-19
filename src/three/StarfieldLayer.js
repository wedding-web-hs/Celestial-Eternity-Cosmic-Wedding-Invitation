import * as THREE from 'three';

function createNebulaTexture(innerColor, outerColor) {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  const grad = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  grad.addColorStop(0, innerColor);
  grad.addColorStop(0.42, outerColor);
  grad.addColorStop(1, 'rgba(8, 13, 37, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export class StarfieldLayer {
  constructor(scene, isReducedMotion = false) {
    this.scene = scene;
    this.isReducedMotion = isReducedMotion;
    this.group = new THREE.Group();
    this.scene.add(this.group);

    this.uniforms = {
      uTime: { value: 0 },
      uOpacity: { value: 0 },
      uPixelRatio: { value: Math.min(window.devicePixelRatio || 1, 2) },
      uMouse: { value: new THREE.Vector2(0, 0) }
    };

    this.shootingStars = [];
    this.nextShootingStarAt = 2.5;

    this._buildMicroStars();
    this._buildHeroStars();
    this._buildNebulaClouds();
  }

  _buildMicroStars() {
    const count = 11000;
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    const sizes = new Float32Array(count);
    const phases = new Float32Array(count);
    const thresholds = new Float32Array(count);

    const palette = [
      new THREE.Color('#F7F3FF'),
      new THREE.Color('#D8DCE8'),
      new THREE.Color('#B59FE2'),
      new THREE.Color('#7655A5')
    ];

    for (let i = 0; i < count; i++) {
      // Distribute across a deep spherical cosmos shell
      const radius = 38 + Math.random() * 145;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);

      positions[i * 3] = radius * Math.sin(phi) * Math.cos(theta);
      positions[i * 3 + 1] = radius * Math.sin(phi) * Math.sin(theta);
      positions[i * 3 + 2] = radius * Math.cos(phi) - 18;

      const pick = Math.random();
      const color =
        pick < 0.56 ? palette[0] : pick < 0.84 ? palette[1] : pick < 0.95 ? palette[2] : palette[3];
      colors[i * 3] = color.r;
      colors[i * 3 + 1] = color.g;
      colors[i * 3 + 2] = color.b;

      sizes[i] = 0.7 + Math.random() * 2.1;
      phases[i] = Math.random() * Math.PI * 2;
      thresholds[i] = Math.random();
    }

    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute('aColor', new THREE.BufferAttribute(colors, 3));
    geometry.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1));
    geometry.setAttribute('aPhase', new THREE.BufferAttribute(phases, 1));
    geometry.setAttribute('aThreshold', new THREE.BufferAttribute(thresholds, 1));

    const material = new THREE.ShaderMaterial({
      uniforms: this.uniforms,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      vertexShader: `
        attribute vec3 aColor;
        attribute float aSize;
        attribute float aPhase;
        attribute float aThreshold;
        uniform float uTime;
        uniform float uOpacity;
        uniform float uPixelRatio;
        varying vec3 vColor;
        varying float vAlpha;

        void main() {
          vColor = aColor;
          float waveReveal = smoothstep(aThreshold * 0.78, aThreshold * 0.78 + 0.22, uOpacity);
          float twinkle = 0.55 + 0.45 * sin(uTime * 1.4 + aPhase);
          vAlpha = waveReveal * twinkle;

          vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
          gl_PointSize = aSize * uPixelRatio * (110.0 / max(10.0, -mvPosition.z));
          gl_Position = projectionMatrix * mvPosition;
        }
      `,
      fragmentShader: `
        varying vec3 vColor;
        varying float vAlpha;

        void main() {
          vec2 uv = gl_PointCoord - vec2(0.5);
          float dist = length(uv);
          if (dist > 0.5) discard;
          float soft = pow(1.0 - dist * 2.0, 2.2);
          gl_FragColor = vec4(vColor, soft * vAlpha * 0.92);
        }
      `
    });

    this.microStars = new THREE.Points(geometry, material);
    this.group.add(this.microStars);
  }

  _buildHeroStars() {
    const count = 1800;
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    const sizes = new Float32Array(count);
    const phases = new Float32Array(count);
    const thresholds = new Float32Array(count);

    const starWhite = new THREE.Color('#F7F3FF');
    const silver = new THREE.Color('#D8DCE8');
    const violet = new THREE.Color('#9F7ED6');

    for (let i = 0; i < count; i++) {
      const r = 18 + Math.random() * 82;
      const theta = Math.random() * Math.PI * 2;
      const y = (Math.random() - 0.5) * 65;

      positions[i * 3] = Math.cos(theta) * r;
      positions[i * 3 + 1] = y;
      positions[i * 3 + 2] = Math.sin(theta) * r - 18;

      const c = Math.random() < 0.65 ? starWhite : Math.random() < 0.7 ? silver : violet;
      colors[i * 3] = c.r;
      colors[i * 3 + 1] = c.g;
      colors[i * 3 + 2] = c.b;

      sizes[i] = 2.2 + Math.random() * 3.8;
      phases[i] = Math.random() * Math.PI * 2;
      thresholds[i] = Math.random() * 0.9;
    }

    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute('aColor', new THREE.BufferAttribute(colors, 3));
    geometry.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1));
    geometry.setAttribute('aPhase', new THREE.BufferAttribute(phases, 1));
    geometry.setAttribute('aThreshold', new THREE.BufferAttribute(thresholds, 1));

    const material = new THREE.ShaderMaterial({
      uniforms: this.uniforms,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      vertexShader: `
        attribute vec3 aColor;
        attribute float aSize;
        attribute float aPhase;
        attribute float aThreshold;
        uniform float uTime;
        uniform float uOpacity;
        uniform float uPixelRatio;
        varying vec3 vColor;
        varying float vAlpha;

        void main() {
          vColor = aColor;
          float waveReveal = smoothstep(aThreshold * 0.7, aThreshold * 0.7 + 0.3, uOpacity);
          float twinkle = 0.65 + 0.35 * sin(uTime * 2.1 + aPhase);
          vAlpha = waveReveal * twinkle;

          vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
          gl_PointSize = aSize * uPixelRatio * (135.0 / max(12.0, -mvPosition.z));
          gl_Position = projectionMatrix * mvPosition;
        }
      `,
      fragmentShader: `
        varying vec3 vColor;
        varying float vAlpha;

        void main() {
          vec2 uv = gl_PointCoord - vec2(0.5);
          float dist = length(uv);
          if (dist > 0.5) discard;
          float core = exp(-dist * 7.5);
          float crossGlow = max(0.0, 1.0 - abs(uv.x) * 14.0) * max(0.0, 1.0 - abs(uv.y) * 3.0) * 0.35
                          + max(0.0, 1.0 - abs(uv.y) * 14.0) * max(0.0, 1.0 - abs(uv.x) * 3.0) * 0.35;
          float intensity = clamp(core + crossGlow, 0.0, 1.0);
          gl_FragColor = vec4(vColor, intensity * vAlpha);
        }
      `
    });

    this.heroStars = new THREE.Points(geometry, material);
    this.group.add(this.heroStars);
  }

  _buildNebulaClouds() {
    this.nebulaGroup = new THREE.Group();
    const violetTex = createNebulaTexture('rgba(118, 85, 165, 0.32)', 'rgba(51, 32, 92, 0.14)');
    const silverTex = createNebulaTexture('rgba(216, 220, 232, 0.16)', 'rgba(51, 32, 92, 0.08)');

    const cloudConfigs = [
      { pos: [-24, 10, -45], scale: 48, tex: violetTex, opacity: 0.48 },
      { pos: [26, -8, -52], scale: 54, tex: violetTex, opacity: 0.42 },
      { pos: [0, 14, -64], scale: 62, tex: silverTex, opacity: 0.35 },
      { pos: [-14, -14, -38], scale: 36, tex: violetTex, opacity: 0.3 }
    ];

    this.nebulaSprites = cloudConfigs.map((cfg) => {
      const mat = new THREE.SpriteMaterial({
        map: cfg.tex,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        opacity: 0
      });
      const sprite = new THREE.Sprite(mat);
      sprite.position.set(...cfg.pos);
      sprite.scale.set(cfg.scale, cfg.scale * 0.72, 1);
      sprite.userData.targetOpacity = cfg.opacity;
      this.nebulaGroup.add(sprite);
      return sprite;
    });

    this.group.add(this.nebulaGroup);
  }

  _spawnShootingStar() {
    const start = new THREE.Vector3(
      (Math.random() - 0.5) * 44,
      10 + Math.random() * 14,
      -20 - Math.random() * 25
    );
    const dir = new THREE.Vector3(
      (Math.random() < 0.5 ? 1 : -1) * (10 + Math.random() * 12),
      -(5 + Math.random() * 6),
      2
    );

    const points = [start.clone(), start.clone().addScaledVector(dir.clone().normalize(), 3.6)];
    const geometry = new THREE.BufferGeometry().setFromPoints(points);
    const material = new THREE.LineBasicMaterial({
      color: '#F7F3FF',
      transparent: true,
      opacity: 0.85,
      blending: THREE.AdditiveBlending
    });
    const line = new THREE.Line(geometry, material);
    this.group.add(line);

    this.shootingStars.push({
      line,
      vel: dir,
      age: 0,
      maxAge: 1.05
    });
  }

  setRevealProgress(value) {
    this.uniforms.uOpacity.value = Math.max(0, Math.min(1, value));
    this.nebulaSprites.forEach((sprite) => {
      sprite.material.opacity = sprite.userData.targetOpacity * this.uniforms.uOpacity.value;
    });
  }

  update(elapsed, delta) {
    this.uniforms.uTime.value = elapsed;

    if (!this.isReducedMotion) {
      this.group.rotation.y = elapsed * 0.012;
      this.group.rotation.x = Math.sin(elapsed * 0.04) * 0.02;

      if (this.uniforms.uOpacity.value > 0.7 && elapsed > this.nextShootingStarAt) {
        this._spawnShootingStar();
        this.nextShootingStarAt = elapsed + 3.5 + Math.random() * 4.5;
      }
    }

    for (let i = this.shootingStars.length - 1; i >= 0; i--) {
      const s = this.shootingStars[i];
      s.age += delta;
      const t = s.age / s.maxAge;
      s.line.position.addScaledVector(s.vel, delta);
      s.line.material.opacity = Math.max(0, Math.sin(t * Math.PI) * 0.9);
      if (t >= 1) {
        this.group.remove(s.line);
        s.line.geometry.dispose();
        s.line.material.dispose();
        this.shootingStars.splice(i, 1);
      }
    }
  }

  resize(pixelRatio) {
    this.uniforms.uPixelRatio.value = pixelRatio;
  }
}
