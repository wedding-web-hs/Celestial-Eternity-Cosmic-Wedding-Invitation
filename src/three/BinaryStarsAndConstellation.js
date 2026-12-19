import * as THREE from 'three';

function createStarGlowTexture(innerHex, midHex) {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  const cx = size / 2;
  const grad = ctx.createRadialGradient(cx, cx, 0, cx, cx, cx);
  grad.addColorStop(0, '#ffffff');
  grad.addColorStop(0.18, innerHex);
  grad.addColorStop(0.45, midHex);
  grad.addColorStop(1, 'rgba(8, 13, 37, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  // Subtle 4-point diffraction flare
  ctx.save();
  ctx.translate(cx, cx);
  ctx.fillStyle = 'rgba(247, 243, 255, 0.38)';
  ctx.fillRect(-size * 0.42, -1.5, size * 0.84, 3);
  ctx.fillRect(-1.5, -size * 0.42, 3, size * 0.84);
  ctx.restore();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export class BinaryStarsAndConstellation {
  constructor(scene, isReducedMotion = false) {
    this.scene = scene;
    this.isReducedMotion = isReducedMotion;
    this.group = new THREE.Group();
    this.scene.add(this.group);

    this.interactiveTargets = [];
    this.binaryOrbitAngle = 0;
    this.binaryActiveOrbit = false;
    this.binaryCenter = new THREE.Vector3(0, 0.4, -7);

    this._buildBinaryStars();
    this._buildConstellationInitials();
  }

  _buildBinaryStars() {
    this.binaryGroup = new THREE.Group();

    const starATex = createStarGlowTexture('#F7F3FF', 'rgba(216, 220, 232, 0.45)');
    const starBTex = createStarGlowTexture('#E4D7FF', 'rgba(118, 85, 165, 0.52)');

    const matA = new THREE.SpriteMaterial({
      map: starATex,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      opacity: 0
    });
    const matB = new THREE.SpriteMaterial({
      map: starBTex,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      opacity: 0
    });

    this.starA = new THREE.Sprite(matA);
    this.starA.scale.set(2.4, 2.4, 1);
    this.starA.userData.skyKey = 'binary';

    this.starB = new THREE.Sprite(matB);
    this.starB.scale.set(2.4, 2.4, 1);
    this.starB.userData.skyKey = 'binary';

    // Invisible interactive collider spheres for reliable raycasting
    const hitGeo = new THREE.SphereGeometry(0.95, 16, 16);
    const hitMat = new THREE.MeshBasicMaterial({ visible: false });
    this.starAHit = new THREE.Mesh(hitGeo, hitMat);
    this.starAHit.userData.skyKey = 'binary';
    this.starA.add(this.starAHit);

    this.starBHit = new THREE.Mesh(hitGeo, hitMat);
    this.starBHit.userData.skyKey = 'binary';
    this.starB.add(this.starBHit);

    // Union Burst Halo when the two stars converge
    const burstTex = createStarGlowTexture('#F7F3FF', 'rgba(118, 85, 165, 0.65)');
    this.unionBurst = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: burstTex,
        transparent: true,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        opacity: 0
      })
    );
    this.unionBurst.position.copy(this.binaryCenter);
    this.unionBurst.scale.set(0.5, 0.5, 1);

    this.interactiveTargets.push(this.starAHit, this.starBHit);
    this.binaryGroup.add(this.starA, this.starB, this.unionBurst);
    this.group.add(this.binaryGroup);
  }

  _buildConstellationInitials() {
    this.constellationGroup = new THREE.Group();
    this.constellationGroup.position.set(0, 0.4, -7.5);

    // 3D Star Node Coordinates spelling "E ◇ L"
    const nodes = [
      // Letter E (0..5)
      [-3.5, 1.35, 0.1],
      [-5.1, 1.35, 0.0],
      [-5.1, 0.0, 0.2],
      [-3.8, 0.0, 0.0],
      [-5.1, -1.35, -0.1],
      [-3.45, -1.35, 0.1],
      // Center Celestial Diamond (6..11)
      [-1.35, 0.0, 0.2],
      [0.0, 1.0, 0.35],
      [1.35, 0.0, 0.2],
      [0.0, -1.0, 0.35],
      [-2.1, 0.0, 0.1],
      [2.1, 0.0, 0.1],
      // Letter L (12..14)
      [3.6, 1.35, 0.0],
      [3.6, -1.35, 0.15],
      [5.25, -1.35, 0.0]
    ];

    const edges = [
      [0, 1],
      [1, 2],
      [2, 3],
      [2, 4],
      [4, 5],
      [10, 6],
      [6, 7],
      [7, 8],
      [8, 9],
      [9, 6],
      [8, 11],
      [12, 13],
      [13, 14]
    ];

    // Anchor star sprites at each constellation vertex
    const nodeTex = createStarGlowTexture('#F7F3FF', 'rgba(118, 85, 165, 0.42)');
    this.constellationNodes = nodes.map((pt) => {
      const sp = new THREE.Sprite(
        new THREE.SpriteMaterial({
          map: nodeTex,
          transparent: true,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
          opacity: 0
        })
      );
      sp.position.set(pt[0], pt[1], pt[2]);
      sp.scale.set(0.68, 0.68, 1);
      this.constellationGroup.add(sp);
      return sp;
    });

    // Edge lines with drawProgress support
    const linePositions = new Float32Array(edges.length * 2 * 3);
    edges.forEach(([a, b], idx) => {
      const pa = nodes[a];
      const pb = nodes[b];
      linePositions.set(pa, idx * 6);
      linePositions.set(pb, idx * 6 + 3);
    });

    const lineGeo = new THREE.BufferGeometry();
    lineGeo.setAttribute('position', new THREE.BufferAttribute(linePositions, 3));
    lineGeo.setDrawRange(0, 0);

    this.constellationLineMat = new THREE.LineBasicMaterial({
      color: '#D8DCE8',
      transparent: true,
      opacity: 0.78,
      blending: THREE.AdditiveBlending
    });

    this.constellationLines = new THREE.LineSegments(lineGeo, this.constellationLineMat);
    this.totalLineVertices = edges.length * 2;

    // Interactive invisible target for Sky Explorer raycaster
    const hitPlane = new THREE.Mesh(
      new THREE.PlaneGeometry(11.5, 4.0),
      new THREE.MeshBasicMaterial({ visible: false })
    );
    hitPlane.userData.skyKey = 'constellation';
    this.interactiveTargets.push(hitPlane);

    this.constellationGroup.add(this.constellationLines, hitPlane);
    this.group.add(this.constellationGroup);
  }

  /**
   * t in [0, 1] animates the two stars spiraling inward toward their shared center.
   */
  setBinaryConvergence(t, opacity = 1) {
    this.binaryActiveOrbit = false;
    const ease = 1 - Math.pow(1 - t, 3);
    const radius = 11.5 * (1 - ease) + 1.05 * ease;
    const angle = ease * Math.PI * 1.45;

    this.starA.position.set(
      this.binaryCenter.x - Math.cos(angle) * radius,
      this.binaryCenter.y + Math.sin(angle * 0.8) * (2.4 * (1 - ease) + 0.45 * ease),
      this.binaryCenter.z + Math.sin(angle) * 2.2
    );

    this.starB.position.set(
      this.binaryCenter.x + Math.cos(angle) * radius,
      this.binaryCenter.y - Math.sin(angle * 0.8) * (2.4 * (1 - ease) + 0.45 * ease),
      this.binaryCenter.z - Math.sin(angle) * 2.2
    );

    this.starA.material.opacity = opacity;
    this.starB.material.opacity = opacity;

    const scale = 2.0 + Math.sin(t * Math.PI) * 1.1;
    this.starA.scale.set(scale, scale, 1);
    this.starB.scale.set(scale, scale, 1);

    // Union flare peaks near t = 0.92
    const burstAmt = Math.max(0, (t - 0.72) / 0.28);
    this.unionBurst.material.opacity = Math.sin(burstAmt * Math.PI) * 0.85;
    const burstScale = 0.8 + burstAmt * 6.5;
    this.unionBurst.scale.set(burstScale, burstScale, 1);
  }

  enableContinuousOrbit() {
    this.binaryActiveOrbit = true;
    this.starA.material.opacity = 0.95;
    this.starB.material.opacity = 0.95;
    this.unionBurst.material.opacity = 0.16;
    this.unionBurst.scale.set(3.2, 3.2, 1);
  }

  setConstellationDraw(progress, opacity = 0.85) {
    const clamped = Math.max(0, Math.min(1, progress));
    const drawCount = Math.floor((this.totalLineVertices / 2) * clamped) * 2;
    this.constellationLines.geometry.setDrawRange(0, drawCount);
    this.constellationLineMat.opacity = opacity * clamped;

    this.constellationNodes.forEach((node, idx) => {
      const threshold = idx / this.constellationNodes.length;
      const localAlpha = Math.max(0, Math.min(1, (clamped - threshold * 0.65) / 0.35));
      node.material.opacity = localAlpha * opacity;
    });
  }

  getBinaryCenterWorld() {
    return this.binaryCenter.clone();
  }

  getConstellationWorld() {
    const v = new THREE.Vector3();
    this.constellationGroup.getWorldPosition(v);
    return v;
  }

  update(elapsed, delta) {
    if (this.isReducedMotion) return;

    if (this.binaryActiveOrbit) {
      this.binaryOrbitAngle += delta * 0.65;
      const r = 1.35;
      this.starA.position.set(
        this.binaryCenter.x + Math.cos(this.binaryOrbitAngle) * r,
        this.binaryCenter.y + Math.sin(this.binaryOrbitAngle * 1.4) * 0.45,
        this.binaryCenter.z + Math.sin(this.binaryOrbitAngle) * r
      );
      this.starB.position.set(
        this.binaryCenter.x - Math.cos(this.binaryOrbitAngle) * r,
        this.binaryCenter.y - Math.sin(this.binaryOrbitAngle * 1.4) * 0.45,
        this.binaryCenter.z - Math.sin(this.binaryOrbitAngle) * r
      );
      const pulse = 2.1 + Math.sin(elapsed * 2.2) * 0.25;
      this.starA.scale.set(pulse, pulse, 1);
      this.starB.scale.set(pulse, pulse, 1);
    }

    // Gentle twinkle on constellation anchor stars
    this.constellationNodes.forEach((node, i) => {
      const s = 0.56 + Math.sin(elapsed * 2.6 + i) * 0.14;
      node.scale.set(s, s, 1);
    });
  }
}
