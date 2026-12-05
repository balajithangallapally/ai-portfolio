import * as THREE from 'three';

export interface SculptedRobotHeadRig {
  group: THREE.Group;
  update: (elapsedSeconds: number) => void;
  setMasterOpacity: (alpha: number) => void;
  dispose: () => void;
}

function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function gauss(value: number, center: number, width: number): number {
  const d = (value - center) / width;
  return Math.exp(-d * d);
}

/**
 * Smooth parametric humanoid head surface used for both the sculpted dark obsidian
 * faceplate and the precision-fitted 3D cyan circuit seams.
 * @param azimuth Angle around Y axis in [-PI, PI], 0 = dead-front (+Z)
 * @param polar Polar angle from +Y crown in [0, PI], 0 = top of skull, PI = under chin
 * @param normalOffset Radial outward offset (e.g., +0.011 for surface circuit tubes)
 */
function evaluateHumanoidHead(
  azimuth: number,
  polar: number,
  normalOffset = 0,
  target = new THREE.Vector3()
): THREE.Vector3 {
  const sinP = Math.sin(polar);
  const cosP = Math.cos(polar);
  const sinA = Math.sin(azimuth);
  const cosA = Math.cos(azimuth);
  const absA = Math.abs(azimuth);

  // Base humanoid ovoid proportions: wider cranium, tapering cleanly into cheekbones & jaw
  const lowerT = THREE.MathUtils.smoothstep(polar, 1.15, 2.55);
  const jawPinch = 1.0 - 0.36 * Math.pow(lowerT, 1.45);
  const frontMask = THREE.MathUtils.smoothstep(cosA, -0.15, 0.45);

  let rx = 0.88 * jawPinch;
  let ry = 1.16;
  let rz = 0.99 * (1.0 - 0.18 * lowerT);

  // Slight temple narrowing & parietal cranial fullness
  rx += 0.04 * gauss(polar, 0.95, 0.38);
  rx -= 0.045 * gauss(polar, 1.32, 0.22) * gauss(absA, 0.85, 0.35);

  // Back of skull (occiput) rounds nicely inward toward the neck base
  const backLower = THREE.MathUtils.smoothstep(-cosA, 0.1, 0.85) * THREE.MathUtils.smoothstep(polar, 1.75, 2.65);
  rz *= 1.0 - 0.26 * backLower;
  rx *= 1.0 - 0.14 * backLower;

  let x = sinP * sinA * rx;
  let y = cosP * ry;
  let z = sinP * cosA * rz;

  // Elongate lower face & chin slightly for authentic humanoid silhouette
  y -= 0.12 * Math.pow(lowerT, 1.6) * (0.45 + 0.55 * frontMask);

  // --- Front Facial Anatomical Sculpting ---
  if (cosA > -0.2) {
    // 1. Brow ridge (superciliary arch)
    const brow = gauss(polar, 1.34, 0.11) * gauss(absA, 0.24, 0.34);
    z += 0.055 * brow;

    // 2. Deeply recessed orbital eye sockets beneath the brow ridge
    const eyeSocket = gauss(polar, 1.50, 0.115) * gauss(absA, 0.36, 0.165);
    z -= 0.135 * eyeSocket;

    // 3. Sculpted nose bridge, dorsum, and tip
    const noseBridge =
      gauss(absA, 0, 0.115) *
      THREE.MathUtils.smoothstep(polar, 1.36, 1.56) *
      (1.0 - THREE.MathUtils.smoothstep(polar, 1.82, 1.98));
    const noseTip = gauss(polar, 1.80, 0.085) * gauss(absA, 0, 0.125);
    const noseWings = gauss(polar, 1.83, 0.055) * gauss(absA, 0.14, 0.065);
    z += 0.135 * noseBridge + 0.115 * noseTip + 0.042 * noseWings;

    // Subtle glabella dip between eyebrows
    z -= 0.024 * gauss(polar, 1.43, 0.06) * gauss(absA, 0, 0.09);

    // 4. Zygomatic cheekbones (high sculptural contour)
    const cheekbone = gauss(polar, 1.71, 0.14) * gauss(absA, 0.62, 0.24);
    x += Math.sign(azimuth) * 0.058 * cheekbone;
    z += 0.048 * cheekbone;

    // 5. Sleek buccal cheek hollow below cheekbones
    const cheekHollow = gauss(polar, 2.02, 0.15) * gauss(absA, 0.48, 0.22);
    x -= Math.sign(azimuth) * 0.036 * cheekHollow;
    z -= 0.028 * cheekHollow;

    // 6. Sculpted lips (upper lip bow, center seam, lower lip, mentolabial crease)
    const mouthWidth = gauss(absA, 0, 0.26);
    const cupidDip = 1.0 - 0.25 * gauss(absA, 0, 0.055);
    const upperLip = gauss(polar, 2.03, 0.048) * mouthWidth * cupidDip;
    const lipCrease = gauss(polar, 2.10, 0.025) * gauss(absA, 0, 0.24);
    const lowerLip = gauss(polar, 2.16, 0.052) * gauss(absA, 0, 0.23);
    const underLipDip = gauss(polar, 2.25, 0.05) * gauss(absA, 0, 0.20);
    const chinPad = gauss(polar, 2.38, 0.12) * gauss(absA, 0, 0.24);

    z += 0.072 * upperLip - 0.032 * lipCrease + 0.068 * lowerLip - 0.044 * underLipDip + 0.075 * chinPad;

    // 7. Defined mandibular jawline angle
    const jawAngle = gauss(polar, 2.08, 0.16) * gauss(absA, 0.96, 0.22);
    x += Math.sign(azimuth) * 0.042 * jawAngle;
  }

  target.set(x, y, z);

  if (normalOffset !== 0) {
    const len = target.length();
    if (len > 0.0001) {
      target.multiplyScalar((len + normalOffset) / len);
    }
  }

  return target;
}

/**
 * Hairline polar boundary where the translucent upper cranial glass dome meets
 * the dark metallic obsidian faceplate (higher in front forehead, sweeping down
 * behind the temples like the reference image).
 */
function hairlinePolarAt(azimuth: number): number {
  const absA = Math.abs(azimuth);
  // Subtle forehead brow arch at front (~1.13 rad) sweeping lower along sides/temples (~1.42 rad)
  const templeDrop = THREE.MathUtils.smoothstep(absA, 0.45, 1.35) * 0.28;
  const centerArch = 0.045 * gauss(absA, 0, 0.25);
  return 1.12 + templeDrop + centerArch;
}

function createBrainGlowTexture(): THREE.CanvasTexture {
  const size = 64;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(
      size / 2,
      size / 2,
      0,
      size / 2,
      size / 2,
      size / 2
    );
    grad.addColorStop(0, 'rgba(255, 255, 255, 1.0)');
    grad.addColorStop(0.32, 'rgba(147, 152, 255, 0.92)');
    grad.addColorStop(0.68, 'rgba(99, 102, 241, 0.32)');
    grad.addColorStop(1, 'rgba(9, 9, 11, 0.0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

export function createSculptedRobotHead(
  isMobile: boolean,
  isSoftwareGl: boolean
): SculptedRobotHeadRig {
  const robotHeadGroup = new THREE.Group();
  const brainGroup = new THREE.Group();
  const eyesGroup = new THREE.Group();
  const circuitsGroup = new THREE.Group();
  const hardwareGroup = new THREE.Group();

  robotHeadGroup.add(brainGroup, hardwareGroup, eyesGroup, circuitsGroup);

  const disposableGeometries: THREE.BufferGeometry[] = [];
  const disposableMaterials: THREE.Material[] = [];
  const disposableTextures: THREE.Texture[] = [];

  const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
    disposableGeometries.push(g);
    return g;
  };
  const trackMat = <T extends THREE.Material>(m: T): T => {
    disposableMaterials.push(m);
    return m;
  };

  // Track materials for clean scroll/mobile master opacity fade
  const fadeTargets: Array<{
    material: THREE.Material;
    baseOpacity: number;
    alwaysTransparent: boolean;
  }> = [];
  const registerFade = <T extends THREE.Material>(
    mat: T,
    baseOpacity: number,
    alwaysTransparent = false
  ): T => {
    mat.transparent = alwaysTransparent || baseOpacity < 1;
    mat.opacity = baseOpacity;
    fadeTargets.push({ material: mat, baseOpacity, alwaysTransparent });
    return mat;
  };

  // =========================================================================
  // 1. MATERIALS: OBSIDIAN FACEPLATE (CUSTOM FRESNEL RIM), GLASS DOME, CYAN SEAMS
  // =========================================================================
  const fresnelUniforms = {
    uRimColor: { value: new THREE.Color('#06B6D4') },
    uRimPower: { value: 3.1 },
    uRimStrength: { value: 1.05 },
  };

  const obsidianFaceMat = registerFade(
    trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x0b0d13,
        metalness: 0.9,
        roughness: 0.22,
        envMapIntensity: 1.35,
        flatShading: false,
        side: THREE.DoubleSide,
      })
    ),
    1.0,
    false
  );

  // Inject custom GLSL Fresnel electric cyan rim highlight onto PBR obsidian faceplate
  obsidianFaceMat.customProgramCacheKey = () => 'obsidian-fresnel-rim-v1';
  obsidianFaceMat.onBeforeCompile = (shader) => {
    shader.uniforms.uRimColor = fresnelUniforms.uRimColor;
    shader.uniforms.uRimPower = fresnelUniforms.uRimPower;
    shader.uniforms.uRimStrength = fresnelUniforms.uRimStrength;

    shader.fragmentShader =
      `uniform vec3 uRimColor;\nuniform float uRimPower;\nuniform float uRimStrength;\n` +
      shader.fragmentShader.replace(
        '#include <dithering_fragment>',
        `
        vec3 rimViewDir = normalize(vViewPosition);
        float rimDot = clamp(1.0 - abs(dot(normalize(normal), rimViewDir)), 0.0, 1.0);
        float fresnelRim = pow(rimDot, uRimPower) * uRimStrength;
        gl_FragColor.rgb += uRimColor * fresnelRim;
        #include <dithering_fragment>
        `
      );
  };

  const hardwareDarkMat = registerFade(
    trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x121622,
        metalness: 0.78,
        roughness: 0.48,
        envMapIntensity: 1.0,
        flatShading: false,
      })
    ),
    1.0,
    false
  );

  const pistonChromeMat = registerFade(
    trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x263244,
        metalness: 0.94,
        roughness: 0.18,
        envMapIntensity: 1.5,
        flatShading: false,
      })
    ),
    1.0,
    false
  );

  const cyanCircuitMat = registerFade(
    trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x06b6d4,
        emissive: 0x06b6d4,
        emissiveIntensity: 2.5,
        roughness: 0.15,
        metalness: 0.2,
      })
    ),
    1.0,
    false
  );

  const opticCoreMat = registerFade(
    trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x22d3ee,
        emissive: 0x22d3ee,
        emissiveIntensity: 3.1,
        roughness: 0.08,
        metalness: 0.1,
      })
    ),
    1.0,
    false
  );

  // Translucent refractive cyan-tinted glass cranial dome
  const glassDomeMat = registerFade(
    trackMat(
      new THREE.MeshPhysicalMaterial({
        color: 0x06b6d4,
        emissive: 0x042a38,
        emissiveIntensity: 0.35,
        metalness: 0.08,
        roughness: 0.1,
        ior: 1.45,
        transmission: isSoftwareGl ? 0 : 0.75,
        thickness: 0.45,
        attenuationColor: new THREE.Color('#06B6D4'),
        attenuationDistance: 2.2,
        clearcoat: 1.0,
        clearcoatRoughness: 0.08,
        depthWrite: false,
        side: THREE.FrontSide,
      })
    ),
    0.35,
    true
  );

  // =========================================================================
  // 2. SCULPTED LOWER FACIAL MASK & JAWLINE (96x64 Smooth BufferGeometry)
  // =========================================================================
  const uSegs = 96;
  const vSegs = 64;
  const facePositions: number[] = [];
  const faceUvs: number[] = [];
  const faceIndices: number[] = [];
  const tmpP = new THREE.Vector3();

  for (let iv = 0; iv <= vSegs; iv++) {
    const vFrac = iv / vSegs;
    for (let iu = 0; iu <= uSegs; iu++) {
      const uFrac = iu / uSegs;
      const azimuth = -Math.PI + uFrac * Math.PI * 2;
      const startPolar = hairlinePolarAt(azimuth);
      // Stop smoothly under chin/jawline (~2.52 rad in front, ~2.18 rad in rear occiput)
      const backCut = THREE.MathUtils.smoothstep(Math.abs(azimuth), 1.45, 2.55) * 0.34;
      const endPolar = 2.54 - backCut;
      const polar = THREE.MathUtils.lerp(startPolar, endPolar, vFrac);

      evaluateHumanoidHead(azimuth, polar, 0, tmpP);
      facePositions.push(tmpP.x, tmpP.y, tmpP.z);
      faceUvs.push(uFrac, vFrac);
    }
  }

  for (let iv = 0; iv < vSegs; iv++) {
    for (let iu = 0; iu < uSegs; iu++) {
      const a = iv * (uSegs + 1) + iu;
      const b = a + 1;
      const c = a + (uSegs + 1);
      const d = c + 1;
      faceIndices.push(a, c, b, b, c, d);
    }
  }

  const faceGeometry = trackGeo(new THREE.BufferGeometry());
  faceGeometry.setAttribute('position', new THREE.Float32BufferAttribute(facePositions, 3));
  faceGeometry.setAttribute('uv', new THREE.Float32BufferAttribute(faceUvs, 2));
  faceGeometry.setIndex(faceIndices);
  faceGeometry.computeVertexNormals();

  const faceplateMesh = new THREE.Mesh(faceGeometry, obsidianFaceMat);
  faceplateMesh.renderOrder = 2;
  robotHeadGroup.add(faceplateMesh);

  // Inner cranial base cradle beneath the brain (visible dimly through the glass dome)
  const cradleGeo = trackGeo(new THREE.CylinderGeometry(0.76, 0.56, 0.24, 48));
  const cradleMesh = new THREE.Mesh(cradleGeo, hardwareDarkMat);
  cradleMesh.position.set(0, 0.14, -0.04);
  robotHeadGroup.add(cradleMesh);

  // =========================================================================
  // 3. UPPER TRANSLUCENT REFRACTIVE CRANIAL DOME (64x64 SphereGeometry)
  // =========================================================================
  const domeGeo = trackGeo(
    new THREE.SphereGeometry(1.0, 64, 64, 0, Math.PI * 2, 0, Math.PI * 0.55)
  );
  // Contour dome vertices gently to match humanoid cranium proportions (rx ~ 0.90, ry ~ 1.15, rz ~ 1.01)
  const domePosAttr = domeGeo.attributes.position;
  for (let i = 0; i < domePosAttr.count; i++) {
    const dx = domePosAttr.getX(i);
    const dy = domePosAttr.getY(i);
    const dz = domePosAttr.getZ(i);
    domePosAttr.setXYZ(i, dx * 0.915, dy * 1.17, dz * 1.015);
  }
  domeGeo.computeVertexNormals();

  const cranialDomeMesh = new THREE.Mesh(domeGeo, glassDomeMat);
  cranialDomeMesh.position.set(0, 0.01, -0.01);
  cranialDomeMesh.renderOrder = 6;
  robotHeadGroup.add(cranialDomeMesh);

  // Subtle Fresnel cyan glass rim shell over the dome so the dome outline glows cleanly
  const domeFresnelUniforms = {
    uOpacity: { value: 0.65 },
    uTime: { value: 0 },
  };
  const domeFresnelMat = trackMat(
    new THREE.ShaderMaterial({
      uniforms: domeFresnelUniforms,
      vertexShader: `
        varying vec3 vNormal;
        varying vec3 vViewPos;
        void main() {
          vNormal = normalize(normalMatrix * normal);
          vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
          vViewPos = mvPos.xyz;
          gl_Position = projectionMatrix * mvPos;
        }
      `,
      fragmentShader: `
        uniform float uOpacity;
        uniform float uTime;
        varying vec3 vNormal;
        varying vec3 vViewPos;
        void main() {
          vec3 vDir = normalize(-vViewPos);
          float rim = pow(1.0 - max(0.0, dot(vDir, normalize(vNormal))), 3.4);
          float sweep = 0.85 + 0.15 * sin(uTime * 1.8 + vNormal.y * 5.0);
          vec3 col = mix(vec3(0.024, 0.714, 0.831), vec3(0.388, 0.400, 0.945), 0.25);
          float alpha = rim * 0.72 * sweep * uOpacity;
          if (alpha < 0.005) discard;
          gl_FragColor = vec4(col, alpha);
        }
      `,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    })
  );
  const domeFresnelMesh = new THREE.Mesh(domeGeo, domeFresnelMat);
  domeFresnelMesh.position.copy(cranialDomeMesh.position);
  domeFresnelMesh.scale.setScalar(1.004);
  domeFresnelMesh.renderOrder = 7;
  robotHeadGroup.add(domeFresnelMesh);

  // =========================================================================
  // 4. GLOWING CYAN 3D CIRCUIT SEAMS & PANEL LINES (TubeGeometry on Surface)
  // =========================================================================
  const addSurfaceSeam = (
    coords: Array<[number, number]>,
    radius = 0.0085,
    closed = false,
    tubularSegs = 44
  ) => {
    const pts = coords.map(([az, pol]) => evaluateHumanoidHead(az, pol, 0.011));
    const curve = new THREE.CatmullRomCurve3(pts, closed, 'catmullrom', 0.4);
    const tubeGeo = trackGeo(new THREE.TubeGeometry(curve, tubularSegs, radius, 8, closed));
    const mesh = new THREE.Mesh(tubeGeo, cyanCircuitMat);
    mesh.renderOrder = 4;
    circuitsGroup.add(mesh);
  };

  // A. Hairline perimeter seam (separating glass dome from obsidian faceplate)
  const hairlinePts: Array<[number, number]> = [];
  for (let i = 0; i <= 36; i++) {
    const az = -Math.PI + (i / 36) * Math.PI * 2;
    hairlinePts.push([az, hairlinePolarAt(az)]);
  }
  addSurfaceSeam(hairlinePts, 0.012, true, 72);

  // B. Forehead central geometric circuit yoke (matches reference forehead panel)
  addSurfaceSeam(
    [
      [-0.42, 1.15],
      [-0.36, 1.27],
      [-0.14, 1.32],
      [0, 1.33],
      [0.14, 1.32],
      [0.36, 1.27],
      [0.42, 1.15],
    ],
    0.008,
    false,
    40
  );

  // C. Bilateral Ocular Circuit Loops, Cheek Traces, Nasal Seams & Jawline Panels
  [-1, 1].forEach((side) => {
    // Inner ocular contour loop around each recessed eye socket
    addSurfaceSeam(
      [
        [side * 0.17, 1.46],
        [side * 0.34, 1.38],
        [side * 0.56, 1.45],
        [side * 0.54, 1.59],
        [side * 0.34, 1.63],
        [side * 0.18, 1.57],
      ],
      0.008,
      true,
      36
    );

    // Outer goggle/temple circuit frame sweeping to the ear pod
    addSurfaceSeam(
      [
        [side * 0.12, 1.37],
        [side * 0.42, 1.32],
        [side * 0.78, 1.39],
        [side * 1.18, 1.48],
      ],
      0.0085,
      false,
      32
    );

    // Lower orbital / zygomatic cheek circuit line sweeping from nose side to ear pod
    addSurfaceSeam(
      [
        [side * 0.14, 1.63],
        [side * 0.36, 1.71],
        [side * 0.68, 1.68],
        [side * 1.02, 1.60],
        [side * 1.28, 1.54],
      ],
      0.0085,
      false,
      36
    );

    // Mid-cheek diagonal panel seam down to jaw
    addSurfaceSeam(
      [
        [side * 0.54, 1.70],
        [side * 0.44, 1.92],
        [side * 0.54, 2.14],
        [side * 0.88, 2.02],
        [side * 1.18, 1.78],
      ],
      0.008,
      false,
      36
    );

    // Nasal flank seam down to upper lip corner & chin edge
    addSurfaceSeam(
      [
        [side * 0.09, 1.44],
        [side * 0.11, 1.68],
        [side * 0.18, 1.84],
        [side * 0.32, 1.98],
        [side * 0.34, 2.22],
        [side * 0.22, 2.42],
      ],
      0.0072,
      false,
      36
    );

    // Lower mandibular jawline armor trim
    addSurfaceSeam(
      [
        [side * 0.08, 2.46],
        [side * 0.36, 2.38],
        [side * 0.72, 2.24],
        [side * 1.06, 2.02],
        [side * 1.32, 1.76],
      ],
      0.009,
      false,
      36
    );
  });

  // =========================================================================
  // 5. RECESSED DUAL GLOWING CYAN EYES (True 3D Cores + Torus Rings + 3D Glow)
  // =========================================================================
  const eyeBloomUniforms = {
    uOpacity: { value: 0.75 },
    uPulse: { value: 1.0 },
  };
  const eyeBloomMat = trackMat(
    new THREE.ShaderMaterial({
      uniforms: eyeBloomUniforms,
      vertexShader: `
        varying vec3 vNormal;
        varying vec3 vViewPos;
        void main() {
          vNormal = normalize(normalMatrix * normal);
          vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
          vViewPos = mvPos.xyz;
          gl_Position = projectionMatrix * mvPos;
        }
      `,
      fragmentShader: `
        uniform float uOpacity;
        uniform float uPulse;
        varying vec3 vNormal;
        varying vec3 vViewPos;
        void main() {
          vec3 vDir = normalize(-vViewPos);
          float facing = max(0.0, dot(normalize(vNormal), vDir));
          float glow = pow(facing, 2.2) * uPulse;
          vec3 col = mix(vec3(0.024, 0.714, 0.831), vec3(0.75, 0.98, 1.0), pow(facing, 4.0));
          gl_FragColor = vec4(col, glow * 0.75 * uOpacity);
        }
      `,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    })
  );

  const eyeReticles: THREE.Object3D[] = [];

  [-1, 1].forEach((side) => {
    const eyeSocketPos = evaluateHumanoidHead(side * 0.355, 1.50, 0.025);
    const eyeMount = new THREE.Group();
    eyeMount.position.copy(eyeSocketPos);
    eyeMount.lookAt(
      eyeSocketPos.x * 1.6,
      eyeSocketPos.y,
      eyeSocketPos.z + 2.4
    );

    // Recessed dark orbital socket cup
    const socketGeo = trackGeo(new THREE.SphereGeometry(0.145, 24, 24));
    const socketCup = new THREE.Mesh(socketGeo, hardwareDarkMat);
    socketCup.scale.set(1.18, 0.78, 0.55);
    socketCup.position.z = -0.04;
    eyeMount.add(socketCup);

    // Bright emissive cyan iris core sphere
    const coreGeo = trackGeo(new THREE.SphereGeometry(0.072, 32, 32));
    const coreMesh = new THREE.Mesh(coreGeo, opticCoreMat);
    coreMesh.scale.set(1.05, 0.92, 0.65);
    coreMesh.position.z = 0.012;
    eyeMount.add(coreMesh);

    // Concentric glowing cyan torus iris rings
    const innerTorusGeo = trackGeo(new THREE.TorusGeometry(0.112, 0.011, 16, 48));
    const innerTorus = new THREE.Mesh(innerTorusGeo, cyanCircuitMat);
    innerTorus.scale.set(1.14, 0.84, 1);
    innerTorus.position.z = 0.02;
    eyeMount.add(innerTorus);

    const outerTorusGeo = trackGeo(
      new THREE.TorusGeometry(0.154, 0.0075, 12, 48, Math.PI * 1.55)
    );
    const outerTorus = new THREE.Mesh(outerTorusGeo, cyanCircuitMat);
    outerTorus.scale.set(1.16, 0.82, 1);
    outerTorus.position.z = 0.024;
    eyeMount.add(outerTorus);
    eyeReticles.push(outerTorus);

    // Volumetric 3D cyan eye bloom sphere (smooth radial shader, no 2D sprite)
    const bloomGeo = trackGeo(new THREE.SphereGeometry(0.22, 24, 24));
    const bloomMesh = new THREE.Mesh(bloomGeo, eyeBloomMat);
    bloomMesh.scale.set(1.35, 0.75, 0.7);
    bloomMesh.position.z = 0.03;
    bloomMesh.renderOrder = 8;
    eyeMount.add(bloomMesh);

    eyesGroup.add(eyeMount);
  });

  // =========================================================================
  // 6. GLOWING INDIGO NEURAL PARTICLE BRAIN (~3,500 PARTICLES + SYNAPTIC LINES)
  // =========================================================================
  const brainCount = isMobile ? 1200 : 3500;
  const rand = mulberry32(84219);
  const brainPositions = new Float32Array(brainCount * 3);
  const brainColors = new Float32Array(brainCount * 3);

  const indigoDeep = new THREE.Color('#4F46E5');
  const indigoMid = new THREE.Color('#6366F1');
  const violetGlow = new THREE.Color('#A5B4FC');
  const cyanSpark = new THREE.Color('#22D3EE');
  const tmpColor = new THREE.Color();

  const synapseCandidates: THREE.Vector3[] = [];

  for (let i = 0; i < brainCount; i++) {
    const hemisphere = i % 2 === 0 ? -1 : 1;

    // Concentrate ~72% on the folded cortical mantle and ~28% in deeper sub-cortical matter
    const isCortex = rand() > 0.28;
    const u = rand();
    const v = rand();
    const theta = 2 * Math.PI * u;
    const phi = Math.acos(2 * v - 1);

    // Shell radius biased toward the brain cortex
    const radial = isCortex ? 0.76 + rand() * 0.24 : 0.22 + Math.pow(rand(), 0.65) * 0.56;

    // Base ellipsoidal hemisphere coordinates
    let lx = Math.sin(phi) * Math.cos(theta) * 0.36 * radial;
    let ly = Math.sin(phi) * Math.sin(theta) * 0.44 * radial;
    let lz = Math.cos(phi) * 0.68 * radial;

    // Flatten medial wall along the longitudinal fissure and offset hemisphere outward
    if (lx * hemisphere < 0) {
      lx *= 0.26;
    }
    lx += hemisphere * 0.27;

    // Slight frontal lobe taper & temporal lobe arch
    const frontBack = lz / 0.68;
    const lobeWidthScale = 1.0 - 0.18 * Math.max(0, frontBack) - 0.1 * Math.max(0, -frontBack);
    lx *= lobeWidthScale;

    // Organic gyri / sulci cortical wave folding displacement
    const gyrusWave =
      Math.sin(lx * 17.5 + lz * 9.0) * Math.cos(ly * 16.0 - lz * 11.5) * 0.052 +
      Math.sin((lx + ly + lz) * 24.0) * 0.022;
    const mag = Math.sqrt(lx * lx + ly * ly + lz * lz) || 1;
    lx += (lx / mag) * gyrusWave;
    ly += (ly / mag) * gyrusWave;
    lz += (lz / mag) * gyrusWave;

    // Position inside upper translucent cranium
    const px = lx;
    const py = 0.53 + ly * 0.96 - 0.05 * frontBack * frontBack;
    const pz = -0.04 + lz;

    brainPositions[i * 3] = px;
    brainPositions[i * 3 + 1] = py;
    brainPositions[i * 3 + 2] = pz;

    // Ridge crests glow brighter violet/indigo with occasional electric cyan firing nodes
    const crestBoost = THREE.MathUtils.clamp((gyrusWave + 0.05) / 0.1, 0, 1);
    const sparkRoll = rand();
    if (sparkRoll > 0.94) {
      tmpColor.copy(cyanSpark);
    } else if (crestBoost > 0.6) {
      tmpColor.copy(indigoMid).lerp(violetGlow, (crestBoost - 0.6) * 2.1);
    } else {
      tmpColor.copy(indigoDeep).lerp(indigoMid, crestBoost * 1.5);
    }

    brainColors[i * 3] = tmpColor.r;
    brainColors[i * 3 + 1] = tmpColor.g;
    brainColors[i * 3 + 2] = tmpColor.b;

    if (synapseCandidates.length < (isMobile ? 110 : 220) && isCortex && crestBoost > 0.48) {
      synapseCandidates.push(new THREE.Vector3(px, py, pz));
    }
  }

  const brainPointsGeo = trackGeo(new THREE.BufferGeometry());
  brainPointsGeo.setAttribute('position', new THREE.BufferAttribute(brainPositions, 3));
  brainPointsGeo.setAttribute('color', new THREE.BufferAttribute(brainColors, 3));

  const brainTex = createBrainGlowTexture();
  disposableTextures.push(brainTex);

  const brainPointsMat = registerFade(
    trackMat(
      new THREE.PointsMaterial({
        size: isMobile ? 0.042 : 0.036,
        map: brainTex,
        vertexColors: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        sizeAttenuation: true,
      })
    ),
    0.95,
    true
  );

  const brainPoints = new THREE.Points(brainPointsGeo, brainPointsMat);
  brainPoints.renderOrder = 3;
  brainGroup.add(brainPoints);

  // Thin glowing indigo synaptic LineSegments connecting cortical gyri nodes
  const synPositions: number[] = [];
  const synColors: number[] = [];
  const maxSynDistSq = 0.25 * 0.25;
  const maxSynEdges = isMobile ? 160 : 420;
  let synCount = 0;

  for (let a = 0; a < synapseCandidates.length && synCount < maxSynEdges; a++) {
    const va = synapseCandidates[a];
    for (let b = a + 1; b < synapseCandidates.length && synCount < maxSynEdges; b++) {
      const vb = synapseCandidates[b];
      const d2 = va.distanceToSquared(vb);
      if (d2 < maxSynDistSq && d2 > 0.004) {
        synPositions.push(va.x, va.y, va.z, vb.x, vb.y, vb.z);
        const isSpark = synCount % 7 === 0;
        const c = isSpark ? violetGlow : indigoMid;
        synColors.push(c.r, c.g, c.b, c.r, c.g, c.b);
        synCount++;
      }
    }
  }

  const synGeo = trackGeo(new THREE.BufferGeometry());
  synGeo.setAttribute('position', new THREE.Float32BufferAttribute(synPositions, 3));
  synGeo.setAttribute('color', new THREE.Float32BufferAttribute(synColors, 3));

  const synMat = registerFade(
    trackMat(
      new THREE.LineBasicMaterial({
        vertexColors: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      })
    ),
    0.58,
    true
  );

  const brainSynapses = new THREE.LineSegments(synGeo, synMat);
  brainSynapses.renderOrder = 3;
  brainGroup.add(brainSynapses);

  // Internal Indigo PointLight inside the neural brain cavity (intensity 2.5)
  const brainPointLight = new THREE.PointLight(0x6366f1, 2.5, 4.8, 2);
  brainPointLight.position.set(0, 0.56, 0.02);
  brainGroup.add(brainPointLight);

  // =========================================================================
  // 7. CYBERNETIC TEMPLE EAR PODS (Multi-Ringed Smooth Cylindrical Arrays)
  // =========================================================================
  [-1, 1].forEach((side) => {
    const podGroup = new THREE.Group();
    const earPos = evaluateHumanoidHead(side * 1.48, 1.56, 0.02);
    podGroup.position.set(earPos.x + side * 0.04, earPos.y - 0.02, earPos.z - 0.04);
    podGroup.rotation.z = side * -Math.PI / 2;
    podGroup.rotation.x = 0.08;

    // Outer smooth acoustic housing cylinder
    const outerGeo = trackGeo(new THREE.CylinderGeometry(0.28, 0.31, 0.16, 48));
    const outerMesh = new THREE.Mesh(outerGeo, obsidianFaceMat);
    podGroup.add(outerMesh);

    // Mid stepped recessed ring
    const midGeo = trackGeo(new THREE.CylinderGeometry(0.21, 0.23, 0.21, 48));
    const midMesh = new THREE.Mesh(midGeo, hardwareDarkMat);
    midMesh.position.y = 0.02;
    podGroup.add(midMesh);

    // Inner acoustic core cap
    const coreGeo = trackGeo(new THREE.CylinderGeometry(0.11, 0.125, 0.24, 32));
    const coreMesh = new THREE.Mesh(coreGeo, pistonChromeMat);
    coreMesh.position.y = 0.03;
    podGroup.add(coreMesh);

    // Concentric glowing cyan sensor rings
    const ringOuterGeo = trackGeo(new THREE.TorusGeometry(0.275, 0.012, 16, 48));
    const ringOuter = new THREE.Mesh(ringOuterGeo, cyanCircuitMat);
    ringOuter.rotation.x = Math.PI / 2;
    ringOuter.position.y = 0.085;
    podGroup.add(ringOuter);

    const ringInnerGeo = trackGeo(new THREE.TorusGeometry(0.175, 0.01, 14, 48));
    const ringInner = new THREE.Mesh(ringInnerGeo, cyanCircuitMat);
    ringInner.rotation.x = Math.PI / 2;
    ringInner.position.y = 0.125;
    podGroup.add(ringInner);

    hardwareGroup.add(podGroup);
  });

  // =========================================================================
  // 8. ARTICULATED CERVICAL NECK & HYDRAULIC PISTON RODS
  // =========================================================================
  const neckGroup = new THREE.Group();
  hardwareGroup.add(neckGroup);

  // Central segmented robotic cervical spine
  const spineGeo = trackGeo(new THREE.CylinderGeometry(0.26, 0.34, 0.88, 32));
  const spineMesh = new THREE.Mesh(spineGeo, hardwareDarkMat);
  spineMesh.position.set(0, -1.24, -0.22);
  spineMesh.rotation.x = 0.1;
  neckGroup.add(spineMesh);

  [-1.02, -1.24, -1.46].forEach((ringY, idx) => {
    const colGeo = trackGeo(new THREE.TorusGeometry(0.30 + idx * 0.035, 0.022, 14, 40));
    const colMesh = new THREE.Mesh(colGeo, idx === 1 ? cyanCircuitMat : obsidianFaceMat);
    colMesh.rotation.x = Math.PI / 2 + 0.1;
    colMesh.position.set(0, ringY, -0.21 - idx * 0.02);
    neckGroup.add(colMesh);
  });

  // 4 Angled mechanical hydraulic neck struts with piston sleeves & spherical ball joints
  const strutSpecs: Array<{
    top: THREE.Vector3;
    bottom: THREE.Vector3;
    radius: number;
  }> = [
    // Front-left & front-right sternocleidomastoid pistons
    {
      top: new THREE.Vector3(-0.36, -0.92, 0.08),
      bottom: new THREE.Vector3(-0.24, -1.72, 0.24),
      radius: 0.044,
    },
    {
      top: new THREE.Vector3(0.36, -0.92, 0.08),
      bottom: new THREE.Vector3(0.24, -1.72, 0.24),
      radius: 0.044,
    },
    // Rear-left & rear-right cranial stabilizer pistons
    {
      top: new THREE.Vector3(-0.54, -0.78, -0.26),
      bottom: new THREE.Vector3(-0.46, -1.68, -0.34),
      radius: 0.048,
    },
    {
      top: new THREE.Vector3(0.54, -0.78, -0.26),
      bottom: new THREE.Vector3(0.46, -1.68, -0.34),
      radius: 0.048,
    },
  ];

  const upVec = new THREE.Vector3(0, 1, 0);
  const strutDir = new THREE.Vector3();
  const strutMid = new THREE.Vector3();

  strutSpecs.forEach((spec) => {
    strutDir.subVectors(spec.bottom, spec.top);
    const totalLen = strutDir.length();
    strutMid.addVectors(spec.top, spec.bottom).multiplyScalar(0.5);

    const strutAssembly = new THREE.Group();
    strutAssembly.position.copy(strutMid);
    strutAssembly.quaternion.setFromUnitVectors(upVec, strutDir.clone().normalize());

    // Upper dark hydraulic cylinder sleeve
    const sleeveGeo = trackGeo(
      new THREE.CylinderGeometry(spec.radius, spec.radius * 1.06, totalLen * 0.56, 24)
    );
    const sleeve = new THREE.Mesh(sleeveGeo, obsidianFaceMat);
    sleeve.position.y = -totalLen * 0.16;
    strutAssembly.add(sleeve);

    // Lower chrome hydraulic piston rod
    const rodGeo = trackGeo(
      new THREE.CylinderGeometry(spec.radius * 0.56, spec.radius * 0.56, totalLen * 0.92, 20)
    );
    const rod = new THREE.Mesh(rodGeo, pistonChromeMat);
    strutAssembly.add(rod);

    // Cyan glowing hydraulic seal ring
    const sealGeo = trackGeo(new THREE.TorusGeometry(spec.radius * 1.12, 0.0085, 10, 28));
    const seal = new THREE.Mesh(sealGeo, cyanCircuitMat);
    seal.rotation.x = Math.PI / 2;
    seal.position.y = totalLen * 0.12;
    strutAssembly.add(seal);

    // Bottom spherical ball-joint actuator socket
    const jointGeo = trackGeo(new THREE.SphereGeometry(spec.radius * 1.48, 24, 24));
    const joint = new THREE.Mesh(jointGeo, hardwareDarkMat);
    joint.position.y = totalLen * 0.48;
    strutAssembly.add(joint);

    const jointRingGeo = trackGeo(new THREE.TorusGeometry(spec.radius * 1.52, 0.007, 10, 24));
    const jointRing = new THREE.Mesh(jointRingGeo, cyanCircuitMat);
    jointRing.rotation.x = Math.PI / 2;
    jointRing.position.y = totalLen * 0.48;
    strutAssembly.add(jointRing);

    neckGroup.add(strutAssembly);
  });

  // =========================================================================
  // 9. ANIMATION & OPACITY CONTROLS
  // =========================================================================
  let masterOpacity = 1;

  const setMasterOpacity = (alpha: number) => {
    masterOpacity = THREE.MathUtils.clamp(alpha, 0, 1);
    robotHeadGroup.visible = masterOpacity > 0.01;

    for (let i = 0; i < fadeTargets.length; i++) {
      const t = fadeTargets[i];
      const nextOpacity = t.baseOpacity * masterOpacity;
      const shouldBeTransparent = t.alwaysTransparent || nextOpacity < 0.99;
      if (t.material.transparent !== shouldBeTransparent) {
        t.material.transparent = shouldBeTransparent;
        t.material.needsUpdate = true;
      }
      t.material.opacity = nextOpacity;
    }

    domeFresnelUniforms.uOpacity.value = 0.65 * masterOpacity;
    eyeBloomUniforms.uOpacity.value = 0.75 * masterOpacity;
    brainPointLight.intensity = 2.5 * masterOpacity;
  };

  const update = (elapsedSeconds: number) => {
    const pulse = 0.5 + 0.5 * Math.sin(elapsedSeconds * 2.2);

    // Organic neural brain breathing & subtle internal light modulation
    brainPointLight.intensity = (2.15 + pulse * 0.95) * masterOpacity;
    synMat.opacity = (0.42 + pulse * 0.28) * masterOpacity;
    brainPointsMat.size = (isMobile ? 0.04 : 0.034) * (0.94 + pulse * 0.12);
    brainGroup.rotation.y = Math.sin(elapsedSeconds * 0.35) * 0.05;

    // Gentle eye optical energy & reticle counter-rotation
    opticCoreMat.emissiveIntensity = 2.7 + pulse * 0.7;
    eyeBloomUniforms.uPulse.value = 0.85 + pulse * 0.28;
    eyeReticles[0].rotation.z = elapsedSeconds * 0.55;
    eyeReticles[1].rotation.z = -elapsedSeconds * 0.55;

    // Subtle cyan dome rim shimmer
    domeFresnelUniforms.uTime.value = elapsedSeconds;
    cyanCircuitMat.emissiveIntensity = 2.25 + pulse * 0.45;
  };

  const dispose = () => {
    disposableGeometries.forEach((g) => g.dispose());
    disposableMaterials.forEach((m) => m.dispose());
    disposableTextures.forEach((t) => t.dispose());
  };

  return {
    group: robotHeadGroup,
    update,
    setMasterOpacity,
    dispose,
  };
}
