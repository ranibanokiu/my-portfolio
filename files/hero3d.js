import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.168.0/build/three.module.js';

const canvas = document.getElementById('hero-3d-canvas');
if (canvas) {
  initHeroScene(canvas);
}

function initHeroScene(canvas) {
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance'
    });
  } catch (err) {
    console.warn('WebGL unavailable, falling back to CSS atmosphere.', err);
    return;
  }

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));

  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0x050c0a, 0.042);

  const camera = new THREE.PerspectiveCamera(44, 1, 0.1, 120);
  camera.position.set(0, 1.5, 11.8);

  // Root container offset to the right on wide viewports so left hero copy stays crisp
  const world = new THREE.Group();
  scene.add(world);

  // Lighting
  const ambient = new THREE.AmbientLight(0xb8e0d2, 0.75);
  scene.add(ambient);

  const keyLight = new THREE.PointLight(0xe6b76c, 26, 35, 1.5);
  keyLight.position.set(5, 7, 6);
  scene.add(keyLight);

  const bioLight = new THREE.PointLight(0x52c498, 22, 28, 1.6);
  bioLight.position.set(-2, -1.5, 4);
  scene.add(bioLight);

  const neuralLight = new THREE.PointLight(0x63c7e6, 26, 32, 1.5);
  neuralLight.position.set(3.5, 4.5, -2);
  scene.add(neuralLight);

  // Layer groups for interactive HUD focus
  const layers = {
    mountains: new THREE.Group(),
    botanical: new THREE.Group(),
    dna: new THREE.Group(),
    neural: new THREE.Group(),
    streams: new THREE.Group()
  };
  Object.values(layers).forEach((g) => world.add(g));

  // ==========================================================
  // 1. HIMALAYAN MOUNTAIN ENVIRONMENT (sculpted ridge + wireframe)
  // ==========================================================
  {
    const width = 26;
    const depth = 16;
    const geo = new THREE.PlaneGeometry(width, depth, 48, 30);
    geo.rotateX(-Math.PI / 2);

    const pos = geo.attributes.position;
    const colors = [];
    const cLow = new THREE.Color(0x091a15);
    const cMid = new THREE.Color(0x16382e);
    const cSnow = new THREE.Color(0x88b8c2);

    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const z = pos.getZ(i);

      // Himalayan ridge silhouette: taller dramatic peaks behind, valley foreground
      const ridgeBack = Math.max(0, -z + 1.5) * 0.24;
      const peak1 = Math.exp(-((x - 4.2) ** 2 + (z + 4.2) ** 2) / 14) * 4.4;
      const peak2 = Math.exp(-((x + 3.6) ** 2 + (z + 5.2) ** 2) / 18) * 3.8;
      const peak3 = Math.exp(-((x - 0.5) ** 2 + (z + 6.4) ** 2) / 11) * 4.8;
      const crag =
        Math.sin(x * 0.75 + z * 0.4) * 0.35 +
        Math.cos(x * 1.4 - z * 1.1) * 0.2;

      const y = -3.15 + ridgeBack + peak1 + peak2 + peak3 + crag;
      pos.setY(i, y);

      const hNorm = THREE.MathUtils.clamp((y + 3.1) / 5.2, 0, 1);
      const c = hNorm > 0.62
        ? cMid.clone().lerp(cSnow, (hNorm - 0.62) / 0.38)
        : cLow.clone().lerp(cMid, hNorm / 0.62);
      colors.push(c.r, c.g, c.b);
    }

    geo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
    geo.computeVertexNormals();

    const solidMat = new THREE.MeshStandardMaterial({
      vertexColors: true,
      roughness: 0.92,
      metalness: 0.1,
      transparent: true,
      opacity: 0.72,
      flatShading: true
    });
    const mountainMesh = new THREE.Mesh(geo, solidMat);
    layers.mountains.add(mountainMesh);

    const wireMat = new THREE.MeshBasicMaterial({
      color: 0x3b7a6b,
      wireframe: true,
      transparent: true,
      opacity: 0.14
    });
    const mountainWire = new THREE.Mesh(geo, wireMat);
    mountainWire.position.y = 0.02;
    layers.mountains.add(mountainWire);
  }

  // Subtle soil/horizon telemetry disc where roots meet stem
  {
    const ringGeo = new THREE.RingGeometry(1.15, 1.2, 64);
    ringGeo.rotateX(-Math.PI / 2);
    const ringMat = new THREE.MeshBasicMaterial({
      color: 0x52c498,
      transparent: true,
      opacity: 0.4,
      side: THREE.DoubleSide
    });
    const soilRing = new THREE.Mesh(ringGeo, ringMat);
    soilRing.position.y = -1.25;
    layers.botanical.add(soilRing);

    const outerRingGeo = new THREE.RingGeometry(2.15, 2.18, 80);
    outerRingGeo.rotateX(-Math.PI / 2);
    const outerRingMat = new THREE.MeshBasicMaterial({
      color: 0x63c7e6,
      transparent: true,
      opacity: 0.22,
      side: THREE.DoubleSide
    });
    const outerRing = new THREE.Mesh(outerRingGeo, outerRingMat);
    outerRing.position.y = -1.25;
    layers.botanical.add(outerRing);
  }

  // ==========================================================
  // 2. BOTANICAL PLANT WITH VISIBLE GLOWING ROOTS
  // ==========================================================
  {
    const stemMat = new THREE.MeshStandardMaterial({
      color: 0x52c498,
      emissive: 0x174d3a,
      emissiveIntensity: 0.7,
      roughness: 0.4,
      metalness: 0.15
    });

    const leafMat = new THREE.MeshStandardMaterial({
      color: 0x6fe0b3,
      emissive: 0x1f6b4e,
      emissiveIntensity: 0.65,
      roughness: 0.35,
      transparent: true,
      opacity: 0.88,
      side: THREE.DoubleSide
    });

    const rootMat = new THREE.MeshStandardMaterial({
      color: 0xe6b76c,
      emissive: 0x735221,
      emissiveIntensity: 0.75,
      roughness: 0.5,
      transparent: true,
      opacity: 0.85
    });

    // Main curved stem
    const stemCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, -1.25, 0),
      new THREE.Vector3(-0.18, -0.3, 0.12),
      new THREE.Vector3(0.22, 0.65, -0.08),
      new THREE.Vector3(-0.12, 1.55, 0.1),
      new THREE.Vector3(0.08, 2.35, 0)
    ]);
    const stemGeo = new THREE.TubeGeometry(stemCurve, 44, 0.055, 8, false);
    layers.botanical.add(new THREE.Mesh(stemGeo, stemMat));

    // Leaf shape builder
    const leafShape = new THREE.Shape();
    leafShape.moveTo(0, 0);
    leafShape.bezierCurveTo(0.28, 0.18, 0.32, 0.65, 0, 1.0);
    leafShape.bezierCurveTo(-0.32, 0.65, -0.28, 0.18, 0, 0);
    const leafGeo = new THREE.ShapeGeometry(leafShape, 10);

    // Branches + leaves
    const branchSpecs = [
      { t: 0.28, dir: new THREE.Vector3(-1.0, 0.65, 0.45), scale: 0.72 },
      { t: 0.42, dir: new THREE.Vector3(1.05, 0.7, -0.35), scale: 0.78 },
      { t: 0.58, dir: new THREE.Vector3(-0.85, 0.75, -0.55), scale: 0.66 },
      { t: 0.72, dir: new THREE.Vector3(0.88, 0.8, 0.48), scale: 0.62 },
      { t: 0.86, dir: new THREE.Vector3(-0.55, 0.85, 0.35), scale: 0.52 },
      { t: 0.96, dir: new THREE.Vector3(0.32, 0.92, -0.2), scale: 0.46 }
    ];

    branchSpecs.forEach((b) => {
      const origin = stemCurve.getPoint(b.t);
      const mid = origin.clone().addScaledVector(b.dir, 0.48);
      const tip = origin.clone().addScaledVector(b.dir, 0.92);
      const bCurve = new THREE.CatmullRomCurve3([origin, mid, tip]);
      const bMesh = new THREE.Mesh(new THREE.TubeGeometry(bCurve, 16, 0.025, 6, false), stemMat);
      layers.botanical.add(bMesh);

      const leaf = new THREE.Mesh(leafGeo, leafMat);
      leaf.position.copy(tip);
      leaf.scale.setScalar(b.scale);
      leaf.lookAt(tip.clone().add(b.dir).add(new THREE.Vector3(0, 0.4, 0.5)));
      layers.botanical.add(leaf);
    });

    // Visible intricate root system descending below soil plane (y = -1.25 down to -3.05)
    const rootCount = 9;
    for (let r = 0; r < rootCount; r++) {
      const angle = (r / rootCount) * Math.PI * 2 + (r % 2) * 0.25;
      const spread = 0.75 + (r % 3) * 0.42;
      const depthY = -2.55 - (r % 3) * 0.32;

      const p0 = new THREE.Vector3(0, -1.25, 0);
      const p1 = new THREE.Vector3(Math.cos(angle) * spread * 0.35, -1.65, Math.sin(angle) * spread * 0.35);
      const p2 = new THREE.Vector3(Math.cos(angle + 0.22) * spread * 0.75, -2.18, Math.sin(angle + 0.22) * spread * 0.75);
      const p3 = new THREE.Vector3(Math.cos(angle - 0.12) * spread, depthY, Math.sin(angle - 0.12) * spread);

      const rCurve = new THREE.CatmullRomCurve3([p0, p1, p2, p3]);
      const rMesh = new THREE.Mesh(new THREE.TubeGeometry(rCurve, 20, 0.024, 6, false), rootMat);
      layers.botanical.add(rMesh);

      // Fine secondary rootlet
      const sOrigin = rCurve.getPoint(0.55);
      const sTip = sOrigin.clone().add(new THREE.Vector3(
        Math.cos(angle + 0.65) * 0.45,
        -0.55,
        Math.sin(angle + 0.65) * 0.45
      ));
      const sCurve = new THREE.CatmullRomCurve3([sOrigin, sOrigin.clone().lerp(sTip, 0.5).add(new THREE.Vector3(0, -0.1, 0)), sTip]);
      layers.botanical.add(new THREE.Mesh(new THREE.TubeGeometry(sCurve, 10, 0.012, 5, false), rootMat));
    }
  }

  // ==========================================================
  // 3. GLOWING DNA DOUBLE HELIX & MOLECULAR STRUCTURES
  // ==========================================================
  const dnaGroup = new THREE.Group();
  dnaGroup.position.set(2.35, 0.9, -0.4);
  dnaGroup.rotation.z = 0.18;
  layers.dna.add(dnaGroup);

  {
    const turns = 2.6;
    const height = 4.6;
    const radius = 0.52;
    const steps = 48;

    const ptsA = [];
    const ptsB = [];
    const rungMat = new THREE.MeshBasicMaterial({ color: 0xe6b76c, transparent: true, opacity: 0.62 });
    const baseMatA = new THREE.MeshStandardMaterial({ color: 0x52c498, emissive: 0x2c9c72, emissiveIntensity: 0.9 });
    const baseMatB = new THREE.MeshStandardMaterial({ color: 0x63c7e6, emissive: 0x297d99, emissiveIntensity: 0.9 });
    const nodeGeo = new THREE.SphereGeometry(0.055, 10, 10);

    for (let i = 0; i <= steps; i++) {
      const u = i / steps;
      const theta = u * Math.PI * 2 * turns;
      const y = (u - 0.5) * height;
      const a = new THREE.Vector3(Math.cos(theta) * radius, y, Math.sin(theta) * radius);
      const b = new THREE.Vector3(Math.cos(theta + Math.PI) * radius, y, Math.sin(theta + Math.PI) * radius);
      ptsA.push(a);
      ptsB.push(b);

      if (i % 3 === 0) {
        const dist = a.distanceTo(b);
        const rung = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, dist, 6), rungMat);
        rung.position.copy(a).lerp(b, 0.5);
        rung.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), b.clone().sub(a).normalize());
        dnaGroup.add(rung);

        const sA = new THREE.Mesh(nodeGeo, baseMatA);
        sA.position.copy(a);
        dnaGroup.add(sA);

        const sB = new THREE.Mesh(nodeGeo, baseMatB);
        sB.position.copy(b);
        dnaGroup.add(sB);
      }
    }

    const strandA = new THREE.Mesh(
      new THREE.TubeGeometry(new THREE.CatmullRomCurve3(ptsA), 72, 0.026, 6, false),
      baseMatA
    );
    const strandB = new THREE.Mesh(
      new THREE.TubeGeometry(new THREE.CatmullRomCurve3(ptsB), 72, 0.026, 6, false),
      baseMatB
    );
    dnaGroup.add(strandA, strandB);
  }

  // Orbiting hexagonal molecular structures (chlorophyll / aromatic rings)
  const moleculeClusters = [];
  {
    const molPositions = [
      new THREE.Vector3(-2.35, 1.75, 0.4),
      new THREE.Vector3(1.15, -0.55, 1.5),
      new THREE.Vector3(-1.6, -0.35, -1.2)
    ];
    const atomGeo = new THREE.SphereGeometry(0.055, 10, 10);
    const atomMat = new THREE.MeshStandardMaterial({ color: 0xe6b76c, emissive: 0x8a6120, emissiveIntensity: 0.85 });
    const bondMat = new THREE.LineBasicMaterial({ color: 0x52c498, transparent: true, opacity: 0.55 });

    molPositions.forEach((center, idx) => {
      const mGroup = new THREE.Group();
      mGroup.position.copy(center);
      const r = 0.42 + idx * 0.06;
      const ringPts = [];
      for (let k = 0; k < 6; k++) {
        const a = (k / 6) * Math.PI * 2;
        const p = new THREE.Vector3(Math.cos(a) * r, Math.sin(a) * r, 0);
        ringPts.push(p);
        const atom = new THREE.Mesh(atomGeo, atomMat);
        atom.position.copy(p);
        mGroup.add(atom);
      }
      ringPts.push(ringPts[0].clone());
      const lineGeo = new THREE.BufferGeometry().setFromPoints(ringPts);
      mGroup.add(new THREE.Line(lineGeo, bondMat));
      layers.dna.add(mGroup);
      moleculeClusters.push(mGroup);
    });
  }

  // ==========================================================
  // 4. FLOATING AI NEURAL-NETWORK NODES & SYNAPTIC PULSES
  // ==========================================================
  const neuralNodes = [];
  const signalPulses = [];
  {
    const nodeGeo = new THREE.SphereGeometry(0.085, 14, 14);
    const cyanMat = new THREE.MeshStandardMaterial({ color: 0x63c7e6, emissive: 0x2689a8, emissiveIntensity: 1.0 });
    const goldMat = new THREE.MeshStandardMaterial({ color: 0xe6b76c, emissive: 0x996d27, emissiveIntensity: 0.95 });

    // Layered constellation arcing over the plant canopy
    const coords = [
      [-2.6, 2.7, -0.8], [-1.7, 3.2, 0.5], [-0.5, 3.45, -0.4],
      [0.65, 3.3, 0.75], [1.7, 3.1, -0.6], [2.75, 2.65, 0.65],
      [-2.1, 1.55, -1.5], [-0.95, 2.35, 1.35], [0.25, 2.45, -1.25],
      [1.45, 2.15, 1.25], [2.85, 1.6, -1.35], [0.05, 3.9, 0.15],
      [-1.25, 3.75, -0.9], [1.3, 3.7, -0.95], [3.2, 2.9, -0.4]
    ];

    coords.forEach(([x, y, z], i) => {
      const m = new THREE.Mesh(nodeGeo, i % 4 === 0 ? goldMat : cyanMat);
      m.position.set(x, y, z);
      m.userData = { baseY: y, phase: i * 0.7 };
      layers.neural.add(m);
      neuralNodes.push(m);
    });

    // Connect neighboring nodes
    const edgeVerts = [];
    const edgePairs = [];
    for (let i = 0; i < neuralNodes.length; i++) {
      for (let j = i + 1; j < neuralNodes.length; j++) {
        const d = neuralNodes[i].position.distanceTo(neuralNodes[j].position);
        if (d < 2.25) {
          edgeVerts.push(
            neuralNodes[i].position.x, neuralNodes[i].position.y, neuralNodes[i].position.z,
            neuralNodes[j].position.x, neuralNodes[j].position.y, neuralNodes[j].position.z
          );
          edgePairs.push([neuralNodes[i], neuralNodes[j]]);
        }
      }
    }

    const edgeGeo = new THREE.BufferGeometry();
    edgeGeo.setAttribute('position', new THREE.Float32BufferAttribute(edgeVerts, 3));
    const edgeMat = new THREE.LineBasicMaterial({ color: 0x63c7e6, transparent: true, opacity: 0.3 });
    layers.neural.add(new THREE.LineSegments(edgeGeo, edgeMat));

    // Animated signal pulses traveling along edges
    const pulseGeo = new THREE.SphereGeometry(0.04, 8, 8);
    const pulseMat = new THREE.MeshBasicMaterial({ color: 0xede8dc });
    for (let k = 0; k < Math.min(14, edgePairs.length); k++) {
      const p = new THREE.Mesh(pulseGeo, pulseMat);
      const [a, b] = edgePairs[(k * 3) % edgePairs.length];
      p.userData = { a, b, t: Math.random(), speed: 0.28 + Math.random() * 0.35 };
      layers.neural.add(p);
      signalPulses.push(p);
    }

    // Subtle software-engineering orbital telemetry arc around neural network
    const arcGeo = new THREE.TorusGeometry(2.95, 0.009, 8, 96);
    const arcMat = new THREE.MeshBasicMaterial({ color: 0x63c7e6, transparent: true, opacity: 0.22 });
    const arc1 = new THREE.Mesh(arcGeo, arcMat);
    arc1.position.set(0.3, 1.4, -0.3);
    arc1.rotation.set(Math.PI / 2.6, 0.25, 0.15);
    layers.neural.add(arc1);

    const arc2 = new THREE.Mesh(new THREE.TorusGeometry(3.45, 0.007, 8, 96), new THREE.MeshBasicMaterial({
      color: 0xe6b76c,
      transparent: true,
      opacity: 0.16
    }));
    arc2.position.set(0.3, 1.4, -0.3);
    arc2.rotation.set(Math.PI / 1.9, -0.35, 0.4);
    layers.neural.add(arc2);
  }

  // ==========================================================
  // 5. RISING DATA STREAMS (Roots -> Biology -> AI Cloud)
  // ==========================================================
  const streamCount = 180;
  const streamPositions = new Float32Array(streamCount * 3);
  const streamColors = new Float32Array(streamCount * 3);
  const streamSpeeds = new Float32Array(streamCount);

  {
    const cEmerald = new THREE.Color(0x52c498);
    const cCyan = new THREE.Color(0x63c7e6);
    const cGold = new THREE.Color(0xe6b76c);

    for (let i = 0; i < streamCount; i++) {
      const radius = 0.4 + Math.random() * 3.8;
      const angle = Math.random() * Math.PI * 2;
      streamPositions[i * 3] = Math.cos(angle) * radius;
      streamPositions[i * 3 + 1] = -2.8 + Math.random() * 6.8;
      streamPositions[i * 3 + 2] = Math.sin(angle) * radius;
      streamSpeeds[i] = 0.28 + Math.random() * 0.55;

      const pick = i % 3 === 0 ? cCyan : i % 3 === 1 ? cEmerald : cGold;
      streamColors[i * 3] = pick.r;
      streamColors[i * 3 + 1] = pick.g;
      streamColors[i * 3 + 2] = pick.b;
    }

    const pGeo = new THREE.BufferGeometry();
    pGeo.setAttribute('position', new THREE.BufferAttribute(streamPositions, 3));
    pGeo.setAttribute('color', new THREE.BufferAttribute(streamColors, 3));
    const pMat = new THREE.PointsMaterial({
      size: 0.065,
      vertexColors: true,
      transparent: true,
      opacity: 0.85,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });
    const streamPoints = new THREE.Points(pGeo, pMat);
    layers.streams.add(streamPoints);
  }

  // ==========================================================
  // INTERACTIVITY: Mouse parallax + HUD Layer Focus + Pause
  // ==========================================================
  let pointerX = 0;
  let pointerY = 0;
  let isPaused = reducedMotion;
  let focusMode = 'unified';

  window.addEventListener('pointermove', (e) => {
    pointerX = (e.clientX / window.innerWidth - 0.5) * 2;
    pointerY = (e.clientY / window.innerHeight - 0.5) * 2;
  }, { passive: true });

  const hudButtons = document.querySelectorAll('[data-scene-focus]');
  hudButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      focusMode = btn.dataset.sceneFocus;
      hudButtons.forEach((b) => b.classList.toggle('active', b === btn));
    });
  });

  const pauseBtn = document.getElementById('hud-toggle-motion');
  if (pauseBtn) {
    pauseBtn.textContent = isPaused ? 'Resume 3D' : 'Pause 3D';
    pauseBtn.addEventListener('click', () => {
      isPaused = !isPaused;
      pauseBtn.textContent = isPaused ? 'Resume 3D' : 'Pause 3D';
    });
  }

  // Responsive layout sizing
  function resize() {
    const hero = canvas.parentElement;
    const w = hero.clientWidth;
    const h = hero.clientHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / Math.max(h, 1);
    camera.updateProjectionMatrix();

    // Shift focal sculpture to right half on wide screens so left copy reads cleanly
    world.position.x = w >= 1040 ? 2.45 : 0;
    world.position.y = w >= 1040 ? -0.1 : -0.35;
  }

  resize();
  window.addEventListener('resize', resize);

  // Focus camera presets
  const cameraTargets = {
    unified: { pos: new THREE.Vector3(0, 1.45, 11.4), look: new THREE.Vector3(0.4, 0.5, 0) },
    bio: { pos: new THREE.Vector3(-0.9, -0.35, 8.2), look: new THREE.Vector3(0.8, -0.7, 0) },
    dna: { pos: new THREE.Vector3(2.9, 1.2, 7.6), look: new THREE.Vector3(3.1, 0.8, -0.3) },
    neural: { pos: new THREE.Vector3(0.4, 3.2, 8.8), look: new THREE.Vector3(1.4, 2.3, -0.2) }
  };

  const currentLook = new THREE.Vector3(0.4, 0.5, 0);
  const clock = new THREE.Clock();

  function animate() {
    requestAnimationFrame(animate);
    const dt = Math.min(clock.getDelta(), 0.05);
    const elapsed = clock.elapsedTime;

    if (!isPaused) {
      // Gentle orbital breathing
      world.rotation.y += dt * 0.085;
      dnaGroup.rotation.y += dt * 0.45;

      moleculeClusters.forEach((m, i) => {
        m.rotation.x += dt * (0.3 + i * 0.12);
        m.rotation.y += dt * (0.4 - i * 0.08);
      });

      // Float neural nodes subtly
      neuralNodes.forEach((node) => {
        node.position.y = node.userData.baseY + Math.sin(elapsed * 1.4 + node.userData.phase) * 0.09;
      });

      // Advance synaptic signal pulses
      signalPulses.forEach((p) => {
        p.userData.t = (p.userData.t + dt * p.userData.speed) % 1;
        p.position.lerpVectors(p.userData.a.position, p.userData.b.position, p.userData.t);
      });

      // Rise data stream particles from roots to neural cloud
      const posAttr = layers.streams.children[0].geometry.attributes.position;
      for (let i = 0; i < streamCount; i++) {
        let y = posAttr.getY(i) + dt * streamSpeeds[i];
        if (y > 4.2) y = -2.8;
        posAttr.setY(i, y);
      }
      posAttr.needsUpdate = true;
    }

    // Smooth camera interpolation with pointer parallax
    const preset = cameraTargets[focusMode] || cameraTargets.unified;
    const isWide = window.innerWidth >= 1040;
    const targetPos = preset.pos.clone();
    if (!isWide) {
      targetPos.x *= 0.3;
      targetPos.z += 1.2;
    }
    targetPos.x += pointerX * 0.75;
    targetPos.y -= pointerY * 0.45;

    camera.position.lerp(targetPos, 0.045);

    const lookGoal = preset.look.clone();
    if (!isWide) lookGoal.x = 0;
    currentLook.lerp(lookGoal, 0.05);
    camera.lookAt(currentLook);

    renderer.render(scene, camera);
  }

  animate();
}
