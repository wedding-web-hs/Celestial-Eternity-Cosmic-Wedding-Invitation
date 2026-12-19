import * as THREE from 'three';

function createLunarTextures() {
  const width = 1024;
  const height = 512;

  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = width;
  colorCanvas.height = height;
  const cCtx = colorCanvas.getContext('2d');

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = width;
  bumpCanvas.height = height;
  const bCtx = bumpCanvas.getContext('2d');

  // Base pearl-silver lunar regolith
  cCtx.fillStyle = '#d6dae8';
  cCtx.fillRect(0, 0, width, height);

  bCtx.fillStyle = '#808080';
  bCtx.fillRect(0, 0, width, height);

  // Broad lunar maria (soft slate-violet shadows)
  for (let i = 0; i < 34; i++) {
    const x = Math.random() * width;
    const y = Math.random() * height;
    const r = 45 + Math.random() * 115;
    const grad = cCtx.createRadialGradient(x, y, 4, x, y, r);
    grad.addColorStop(0, 'rgba(130, 128, 165, 0.34)');
    grad.addColorStop(1, 'rgba(130, 128, 165, 0)');
    cCtx.fillStyle = grad;
    cCtx.beginPath();
    cCtx.arc(x, y, r, 0, Math.PI * 2);
    cCtx.fill();
  }

  // Crisp multi-scale lunar craters
  for (let i = 0; i < 240; i++) {
    const x = Math.random() * width;
    const y = Math.random() * height;
    const r = 3 + Math.random() * 24;

    const rim = cCtx.createRadialGradient(x, y, r * 0.4, x, y, r);
    rim.addColorStop(0, 'rgba(110, 114, 146, 0.38)');
    rim.addColorStop(0.76, 'rgba(247, 243, 255, 0.35)');
    rim.addColorStop(1, 'rgba(216, 220, 232, 0)');
    cCtx.fillStyle = rim;
    cCtx.beginPath();
    cCtx.arc(x, y, r, 0, Math.PI * 2);
    cCtx.fill();

    const bumpGrad = bCtx.createRadialGradient(x, y, 0, x, y, r);
    bumpGrad.addColorStop(0, 'rgba(40, 40, 40, 0.65)');
    bumpGrad.addColorStop(0.8, 'rgba(215, 215, 215, 0.6)');
    bumpGrad.addColorStop(1, 'rgba(128, 128, 128, 0)');
    bCtx.fillStyle = bumpGrad;
    bCtx.beginPath();
    bCtx.arc(x, y, r, 0, Math.PI * 2);
    bCtx.fill();
  }

  const map = new THREE.CanvasTexture(colorCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = THREE.RepeatWrapping;

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.wrapS = THREE.RepeatWrapping;

  return { map, bumpMap };
}

function createVioletPlanetTextures() {
  const width = 1024;
  const height = 512;

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');

  const grad = ctx.createLinearGradient(0, 0, 0, height);
  grad.addColorStop(0, '#18143b');
  grad.addColorStop(0.22, '#33205c');
  grad.addColorStop(0.45, '#7655a5');
  grad.addColorStop(0.58, '#4b317d');
  grad.addColorStop(0.78, '#281a4e');
  grad.addColorStop(1, '#0d1130');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, width, height);

  // Atmospheric cloud bands
  for (let i = 0; i < 42; i++) {
    const y = Math.random() * height;
    const bandH = 3 + Math.random() * 14;
    ctx.fillStyle =
      i % 2 === 0 ? 'rgba(247, 243, 255, 0.12)' : 'rgba(216, 220, 232, 0.08)';
    ctx.fillRect(0, y, width, bandH);
  }

  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = THREE.RepeatWrapping;

  // Concentric translucent rings
  const ringCanvas = document.createElement('canvas');
  ringCanvas.width = 512;
  ringCanvas.height = 64;
  const rCtx = ringCanvas.getContext('2d');
  const ringGrad = rCtx.createLinearGradient(0, 0, 512, 0);
  ringGrad.addColorStop(0, 'rgba(216, 220, 232, 0)');
  ringGrad.addColorStop(0.18, 'rgba(216, 220, 232, 0.55)');
  ringGrad.addColorStop(0.35, 'rgba(118, 85, 165, 0.35)');
  ringGrad.addColorStop(0.52, 'rgba(247, 243, 255, 0.72)');
  ringGrad.addColorStop(0.66, 'rgba(51, 32, 92, 0.16)');
  ringGrad.addColorStop(0.84, 'rgba(216, 220, 232, 0.45)');
  ringGrad.addColorStop(1, 'rgba(216, 220, 232, 0)');
  rCtx.fillStyle = ringGrad;
  rCtx.fillRect(0, 0, 512, 64);

  const ringMap = new THREE.CanvasTexture(ringCanvas);
  ringMap.colorSpace = THREE.SRGBColorSpace;

  return { map, ringMap };
}

function createHaloMaterial(colorHex, intensity = 0.75) {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: THREE.BackSide,
    blending: THREE.AdditiveBlending,
    uniforms: {
      uColor: { value: new THREE.Color(colorHex) },
      uIntensity: { value: intensity }
    },
    vertexShader: `
      varying vec3 vNormal;
      varying vec3 vViewPos;
      void main() {
        vNormal = normalize(normalMatrix * normal);
        vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
        vViewPos = -mvPos.xyz;
        gl_Position = projectionMatrix * mvPos;
      }
    `,
    fragmentShader: `
      uniform vec3 uColor;
      uniform float uIntensity;
      varying vec3 vNormal;
      varying vec3 vViewPos;
      void main() {
        float viewDot = dot(normalize(vNormal), normalize(vViewPos));
        float rim = pow(clamp(0.75 - viewDot, 0.0, 1.0), 3.0);
        gl_FragColor = vec4(uColor, rim * uIntensity);
      }
    `
  });
}

function createOrbitRing(radiusX, radiusZ, color = '#D8DCE8', opacity = 0.2) {
  const pts = [];
  const segments = 128;
  for (let i = 0; i <= segments; i++) {
    const a = (i / segments) * Math.PI * 2;
    pts.push(new THREE.Vector3(Math.cos(a) * radiusX, 0, Math.sin(a) * radiusZ));
  }
  const geometry = new THREE.BufferGeometry().setFromPoints(pts);
  const material = new THREE.LineBasicMaterial({
    color,
    transparent: true,
    opacity
  });
  return new THREE.Line(geometry, material);
}

export class CelestialBodies {
  constructor(scene, isReducedMotion = false) {
    this.scene = scene;
    this.isReducedMotion = isReducedMotion;
    this.systemGroup = new THREE.Group();
    this.scene.add(this.systemGroup);

    this.interactiveTargets = [];
    this.moonAngle = 0.6;
    this.planetAngle = 2.4;
    this.moonletAngle = 0;

    this._buildMoon();
    this._buildVioletPlanet();
    this._buildOrbitPaths();
  }

  _buildMoon() {
    const { map, bumpMap } = createLunarTextures();

    this.moonPivot = new THREE.Group();
    this.moonGroup = new THREE.Group();
    this.moonGroup.position.set(16, 4.2, -9); // Starts further right/off-frame for Intro entrance

    const moonGeo = new THREE.SphereGeometry(2.65, 64, 64);
    const moonMat = new THREE.MeshStandardMaterial({
      map,
      bumpMap,
      bumpScale: 0.06,
      roughness: 0.86,
      metalness: 0.05,
      emissive: new THREE.Color('#271e46'),
      emissiveIntensity: 0.35
    });

    this.moonMesh = new THREE.Mesh(moonGeo, moonMat);
    this.moonMesh.userData.skyKey = 'moon';
    this.interactiveTargets.push(this.moonMesh);

    const haloGeo = new THREE.SphereGeometry(3.25, 48, 48);
    const haloMat = createHaloMaterial('#D8DCE8', 0.62);
    this.moonHalo = new THREE.Mesh(haloGeo, haloMat);

    this.moonGroup.add(this.moonMesh, this.moonHalo);
    this.moonPivot.add(this.moonGroup);
    this.systemGroup.add(this.moonPivot);
  }

  _buildVioletPlanet() {
    const { map, ringMap } = createVioletPlanetTextures();

    this.planetPivot = new THREE.Group();
    this.planetGroup = new THREE.Group();
    this.planetGroup.position.set(-10.5, -3.4, -13);

    const planetGeo = new THREE.SphereGeometry(2.1, 56, 56);
    const planetMat = new THREE.MeshStandardMaterial({
      map,
      roughness: 0.6,
      metalness: 0.12,
      emissive: new THREE.Color('#33205C'),
      emissiveIntensity: 0.45
    });

    this.planetMesh = new THREE.Mesh(planetGeo, planetMat);
    this.planetMesh.userData.skyKey = 'planet';
    this.interactiveTargets.push(this.planetMesh);

    // Custom tilted planetary ring with UV mapped radially
    const ringGeo = new THREE.RingGeometry(2.9, 5.2, 96, 1);
    const pos = ringGeo.attributes.position;
    const uv = ringGeo.attributes.uv;
    for (let i = 0; i < pos.count; i++) {
      const v3 = new THREE.Vector3().fromBufferAttribute(pos, i);
      const radius = v3.length();
      const t = (radius - 2.9) / (5.2 - 2.9);
      uv.setXY(i, t, 0.5);
    }
    const ringMat = new THREE.MeshBasicMaterial({
      map: ringMap,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.9,
      depthWrite: false
    });
    this.planetRing = new THREE.Mesh(ringGeo, ringMat);
    this.planetRing.rotation.x = Math.PI * 0.37;
    this.planetRing.rotation.y = 0.25;
    this.planetRing.userData.skyKey = 'planet';
    this.interactiveTargets.push(this.planetRing);

    const atmosHalo = new THREE.Mesh(
      new THREE.SphereGeometry(2.55, 42, 42),
      createHaloMaterial('#7655A5', 0.72)
    );

    // Orbiting companion silver moonlet
    this.moonletMesh = new THREE.Mesh(
      new THREE.SphereGeometry(0.42, 24, 24),
      new THREE.MeshStandardMaterial({
        color: '#F7F3FF',
        emissive: '#7655A5',
        emissiveIntensity: 0.4,
        roughness: 0.4
      })
    );
    this.moonletMesh.userData.skyKey = 'planet';

    const moonletOrbit = createOrbitRing(6.2, 6.2, '#D8DCE8', 0.22);
    moonletOrbit.rotation.x = 0.32;

    this.planetGroup.add(
      this.planetMesh,
      this.planetRing,
      atmosHalo,
      this.moonletMesh,
      moonletOrbit
    );
    this.planetPivot.add(this.planetGroup);
    this.systemGroup.add(this.planetPivot);
  }

  _buildOrbitPaths() {
    this.orbitPathsGroup = new THREE.Group();
    const outerOrbit = createOrbitRing(14.5, 11.5, '#7655A5', 0.22);
    outerOrbit.rotation.x = 0.22;
    outerOrbit.rotation.z = -0.14;

    const innerOrbit = createOrbitRing(9.5, 7.6, '#D8DCE8', 0.16);
    innerOrbit.rotation.x = -0.18;
    innerOrbit.rotation.z = 0.12;

    this.orbitPathsGroup.position.set(0, 0, -10);
    this.orbitPathsGroup.add(outerOrbit, innerOrbit);
    this.systemGroup.add(this.orbitPathsGroup);
  }

  setIntroMoonPosition(x, y, z, scale = 1, opacity = 1) {
    this.moonGroup.position.set(x, y, z);
    this.moonGroup.scale.setScalar(scale);
    this.moonMesh.material.opacity = opacity;
    this.moonHalo.material.uniforms.uIntensity.value = 0.62 * opacity;
  }

  setSystemReveal(alpha) {
    this.planetGroup.visible = alpha > 0.02;
    this.orbitPathsGroup.visible = alpha > 0.02;
    this.planetGroup.scale.setScalar(Math.max(0.01, alpha));
  }

  getMoonWorldPosition() {
    const v = new THREE.Vector3();
    this.moonGroup.getWorldPosition(v);
    return v;
  }

  getPlanetWorldPosition() {
    const v = new THREE.Vector3();
    this.planetGroup.getWorldPosition(v);
    return v;
  }

  update(elapsed, delta, { orbitActive = true } = {}) {
    if (this.isReducedMotion) return;

    this.moonMesh.rotation.y += delta * 0.14;
    this.planetMesh.rotation.y += delta * 0.18;
    this.planetRing.rotation.z += delta * 0.03;

    // Moonlet orbital motion around Violet Saturn
    this.moonletAngle += delta * 0.55;
    this.moonletMesh.position.set(
      Math.cos(this.moonletAngle) * 6.2,
      Math.sin(this.moonletAngle) * 1.9,
      Math.sin(this.moonletAngle) * 6.2
    );

    if (orbitActive) {
      this.orbitPathsGroup.rotation.y = elapsed * 0.025;
      this.planetGroup.position.y = -3.4 + Math.sin(elapsed * 0.45) * 0.45;
      this.moonGroup.position.y += Math.sin(elapsed * 0.38) * 0.0025;
    }
  }
}
