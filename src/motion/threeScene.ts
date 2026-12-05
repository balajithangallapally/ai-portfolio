import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { createSculptedRobotHead } from './robotHead';

gsap.registerPlugin(ScrollTrigger);

const _targetCameraPos = new THREE.Vector3();
const _lookAtTarget = new THREE.Vector3();

export interface ThreeLatentSpaceController {
  renderFrame: (deltaSeconds: number, elapsedSeconds: number) => void;
  destroy: () => void;
}

function detectSoftwareGl(): boolean {
  try {
    const probeCanvas = document.createElement('canvas');
    const gl = probeCanvas.getContext('webgl2');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param));
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

function createGlowParticleTexture(): THREE.CanvasTexture {
  const size = 64;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    const gradient = ctx.createRadialGradient(
      size / 2,
      size / 2,
      0,
      size / 2,
      size / 2,
      size / 2
    );
    gradient.addColorStop(0, 'rgba(255, 255, 255, 1)');
    gradient.addColorStop(0.28, 'rgba(220, 248, 255, 0.85)');
    gradient.addColorStop(0.65, 'rgba(100, 200, 255, 0.22)');
    gradient.addColorStop(1, 'rgba(9, 9, 11, 0)');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, size, size);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;
  return texture;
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

export function initThreeLatentSpace(canvas: HTMLCanvasElement): ThreeLatentSpaceController {
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isTouchDevice =
    window.matchMedia('(pointer: coarse)').matches || navigator.maxTouchPoints > 0;
  let isMobile = window.innerWidth < 768;
  const isSoftwareGl = detectSoftwareGl();

  const particleCount = isMobile ? 400 : 1800;

  let renderer: THREE.WebGLRenderer;
  try {
    renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: !isSoftwareGl,
      alpha: true,
      powerPreference: 'high-performance',
    });
  } catch {
    return {
      renderFrame: () => {},
      destroy: () => {},
    };
  }

  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.12;
  renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
  renderer.setSize(window.innerWidth, window.innerHeight, false);
  renderer.setClearColor(0x09090b, 0);

  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0x09090b, 0.025);

  // Studio PMREM reflection environment so metallic obsidian bevels & glass dome gleam cleanly
  const pmremGenerator = new THREE.PMREMGenerator(renderer);
  const envTarget = pmremGenerator.fromScene(new RoomEnvironment(), 0.04);
  scene.environment = envTarget.texture;
  pmremGenerator.dispose();

  // Dedicated Dual Cyan Rim Lights + Soft Indigo Back-Fill & Hemisphere Fill
  const cyanRimLightRight = new THREE.DirectionalLight(0x06b6d4, 3.0);
  cyanRimLightRight.position.set(6, 4.5, 5);
  scene.add(cyanRimLightRight);

  const cyanRimLightLeft = new THREE.DirectionalLight(0x06b6d4, 2.2);
  cyanRimLightLeft.position.set(-5.5, 2.5, 3.5);
  scene.add(cyanRimLightLeft);

  const indigoBackRim = new THREE.DirectionalLight(0x6366f1, 2.4);
  indigoBackRim.position.set(-3, 5, -6);
  scene.add(indigoBackRim);

  const hemiFill = new THREE.HemisphereLight(0x9be9ff, 0x09090b, 0.72);
  scene.add(hemiFill);

  const BASE_CAMERA_Z = 7.2;
  const camera = new THREE.PerspectiveCamera(
    46,
    window.innerWidth / window.innerHeight,
    0.1,
    120
  );
  camera.position.set(0, 0.2, BASE_CAMERA_Z);

  // =========================================================================
  // 1. TRUE 3D SCULPTED HUMANOID AI ROBOT HEAD ASSEMBLY
  // =========================================================================
  const robotRig = createSculptedRobotHead(isMobile, isSoftwareGl);
  const robotAnchor = new THREE.Group();
  robotAnchor.add(robotRig.group);
  scene.add(robotAnchor);

  // GSAP ScrollTrigger choreography state (orbits 35° to the side + shifts back in Z)
  const ORBIT_35_RAD = THREE.MathUtils.degToRad(35);
  const headChoreo = {
    xOffset: 0,
    yOffset: 0,
    zOffset: 0,
    rotY: 0,
    rotX: 0,
    opacityFactor: 1,
  };

  const applyResponsiveRobotTransform = () => {
    const baseScale = isMobile ? 0.66 : 1.12;
    const baseX = isMobile ? 0 : 2.15;
    const baseY = isMobile ? 0.15 : 0.25;
    const baseOpacity = isMobile ? 0.42 : 1.0;

    robotRig.group.scale.setScalar(baseScale);
    robotRig.group.position.set(
      baseX + headChoreo.xOffset * (isMobile ? 0.35 : 1),
      baseY + headChoreo.yOffset,
      headChoreo.zOffset
    );
    robotRig.setMasterOpacity(baseOpacity * headChoreo.opacityFactor);
  };

  applyResponsiveRobotTransform();

  // =========================================================================
  // 2. SURROUNDING LATENT SPACE PARTICLE CLOUD (THREE.Points + THREE.LineSegments)
  // =========================================================================
  const latentGroup = new THREE.Group();
  scene.add(latentGroup);

  const rand = mulberry32(42109);
  const clusterCenters = [
    { x: 2.6, y: 0.9, z: 1.4, radius: 4.8, isCyan: true },
    { x: -4.2, y: -1.4, z: -4.0, radius: 5.5, isCyan: false },
    { x: 2.8, y: -2.0, z: -10.5, radius: 5.8, isCyan: true },
    { x: -3.6, y: 2.4, z: -17.0, radius: 5.5, isCyan: false },
    { x: 0.4, y: 0.2, z: -24.5, radius: 6.4, isCyan: true },
  ];

  const cyanColor = new THREE.Color('#06B6D4');
  const indigoColor = new THREE.Color('#6366F1');
  const paleCyan = new THREE.Color('#ACEDFF');
  const tempColor = new THREE.Color();

  const positions = new Float32Array(particleCount * 3);
  const colors = new Float32Array(particleCount * 3);
  const hubIndices: number[] = [];

  for (let i = 0; i < particleCount; i++) {
    const cluster = clusterCenters[i % clusterCenters.length];

    const u = rand();
    const v = rand();
    const theta = 2 * Math.PI * u;
    const phi = Math.acos(2 * v - 1);
    const radialSpread = Math.pow(rand(), 0.58) * cluster.radius * (i % 7 === 0 ? 1.8 : 1.0);

    const x = cluster.x + radialSpread * Math.sin(phi) * Math.cos(theta);
    const y = cluster.y + radialSpread * Math.sin(phi) * Math.sin(theta) * 0.72;
    const z = cluster.z + radialSpread * Math.cos(phi);

    positions[i * 3] = x;
    positions[i * 3 + 1] = y;
    positions[i * 3 + 2] = z;

    const mixFactor = rand();
    if (cluster.isCyan) {
      tempColor.copy(cyanColor).lerp(mixFactor > 0.8 ? paleCyan : indigoColor, mixFactor * 0.38);
    } else {
      tempColor.copy(indigoColor).lerp(cyanColor, mixFactor * 0.42);
    }

    colors[i * 3] = tempColor.r;
    colors[i * 3 + 1] = tempColor.g;
    colors[i * 3 + 2] = tempColor.b;

    if (i < (isMobile ? 90 : 210)) {
      hubIndices.push(i);
    }
  }

  const pointsGeometry = new THREE.BufferGeometry();
  pointsGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  pointsGeometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));

  const particleTexture = createGlowParticleTexture();
  const pointsMaterial = new THREE.PointsMaterial({
    size: isMobile ? 0.22 : 0.20,
    map: particleTexture,
    vertexColors: true,
    transparent: true,
    opacity: 0.78,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    sizeAttenuation: true,
  });

  const particleCloud = new THREE.Points(pointsGeometry, pointsMaterial);
  latentGroup.add(particleCloud);

  // Cosine similarity edges between cluster hub nodes
  const linePositions: number[] = [];
  const lineColors: number[] = [];
  const maxEdgeDistSq = 4.6 * 4.6;
  const maxEdges = isMobile ? 120 : 380;
  let edgeCount = 0;

  for (let a = 0; a < hubIndices.length && edgeCount < maxEdges; a++) {
    const idxA = hubIndices[a];
    const ax = positions[idxA * 3];
    const ay = positions[idxA * 3 + 1];
    const az = positions[idxA * 3 + 2];

    for (let b = a + 1; b < hubIndices.length && edgeCount < maxEdges; b++) {
      const idxB = hubIndices[b];
      const dx = ax - positions[idxB * 3];
      const dy = ay - positions[idxB * 3 + 1];
      const dz = az - positions[idxB * 3 + 2];
      const distSq = dx * dx + dy * dy + dz * dz;

      if (distSq < maxEdgeDistSq && distSq > 0.35) {
        linePositions.push(
          ax,
          ay,
          az,
          positions[idxB * 3],
          positions[idxB * 3 + 1],
          positions[idxB * 3 + 2]
        );
        lineColors.push(
          colors[idxA * 3],
          colors[idxA * 3 + 1],
          colors[idxA * 3 + 2],
          colors[idxB * 3],
          colors[idxB * 3 + 1],
          colors[idxB * 3 + 2]
        );
        edgeCount++;
      }
    }
  }

  const linesGeometry = new THREE.BufferGeometry();
  linesGeometry.setAttribute('position', new THREE.Float32BufferAttribute(linePositions, 3));
  linesGeometry.setAttribute('color', new THREE.Float32BufferAttribute(lineColors, 3));

  const linesMaterial = new THREE.LineBasicMaterial({
    vertexColors: true,
    transparent: true,
    opacity: 0.22,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });

  const similarityEdges = new THREE.LineSegments(linesGeometry, linesMaterial);
  latentGroup.add(similarityEdges);

  if (!isSoftwareGl) {
    renderer.compile(scene, camera);
  }

  // =========================================================================
  // 3. CURSOR ROTATION & SCROLL-DRIVEN 35° SIDE ORBIT + Z-DEPTH SHIFT
  // =========================================================================
  const mouse = { targetX: 0, targetY: 0, x: 0, y: 0 };

  const handlePointerMove = (e: PointerEvent) => {
    mouse.targetX = (e.clientX / window.innerWidth) * 2 - 1;
    mouse.targetY = -((e.clientY / window.innerHeight) * 2 - 1);
  };

  if (!prefersReducedMotion && !isTouchDevice) {
    window.addEventListener('pointermove', handlePointerMove, { passive: true });
  }

  const scrollState = { progress: 0 };
  let pageScrollTrigger: ScrollTrigger | null = null;
  let headTimeline: gsap.core.Timeline | null = null;

  if (!prefersReducedMotion) {
    pageScrollTrigger = ScrollTrigger.create({
      trigger: document.documentElement,
      start: 'top top',
      end: 'bottom bottom',
      scrub: true,
      onUpdate: (self) => {
        scrollState.progress = self.progress;
      },
    });

    // Smoothly orbit 35° to the side and shift back along Z-axis while staying embedded in the particle cloud
    headTimeline = gsap.timeline({
      scrollTrigger: {
        trigger: '#top',
        start: 'top top',
        end: '65% top',
        scrub: 0.85,
      },
    });

    headTimeline
      .to(
        headChoreo,
        {
          xOffset: -0.55,
          yOffset: -0.2,
          zOffset: -1.8,
          rotY: ORBIT_35_RAD,
          rotX: 0.1,
          opacityFactor: 0.82,
          duration: 0.55,
          ease: 'power2.inOut',
        },
        0
      )
      .to(
        headChoreo,
        {
          xOffset: -0.95,
          yOffset: -0.45,
          zOffset: -3.2,
          rotY: ORBIT_35_RAD * 1.18,
          rotX: 0.14,
          opacityFactor: 0.18,
          duration: 0.45,
          ease: 'power2.out',
        },
        0.55
      );
  }

  // Debounced resize handler
  let resizeTimer: number | undefined;
  const handleResize = () => {
    window.clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(() => {
      const width = window.innerWidth;
      const height = window.innerHeight;
      isMobile = width < 768;
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
      renderer.setSize(width, height, false);
      applyResponsiveRobotTransform();
      ScrollTrigger.refresh();
      if (prefersReducedMotion) {
        renderer.render(scene, camera);
      }
    }, 150);
  };

  window.addEventListener('resize', handleResize);

  // Sculpted 3/4 hero gaze toward the Hero headline
  const BASE_HERO_YAW = isMobile ? 0 : -0.34;
  robotRig.group.rotation.set(0.05, BASE_HERO_YAW, 0);
  robotRig.update(0);
  renderer.render(scene, camera);

  // Software WebGL pacing guard
  let disposed = false;
  let swRenderBusy = false;
  let swTimerId: number | undefined;

  const scheduleSoftwareCooldown = () => {
    const gl = renderer.getContext() as WebGL2RenderingContext;
    if (!gl || typeof gl.fenceSync !== 'function') {
      swTimerId = window.setTimeout(() => {
        swRenderBusy = false;
      }, 80);
      return;
    }
    const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    gl.flush();
    const poll = () => {
      if (disposed) {
        if (sync) gl.deleteSync(sync);
        return;
      }
      const status = sync ? gl.getSyncParameter(sync, gl.SYNC_STATUS) : gl.SIGNALED;
      if (status === gl.UNSIGNALED) {
        swTimerId = window.setTimeout(poll, 5);
      } else {
        if (sync) gl.deleteSync(sync);
        swTimerId = window.setTimeout(() => {
          swRenderBusy = false;
        }, 80);
      }
    };
    swTimerId = window.setTimeout(poll, 5);
  };

  const renderFrame = (deltaSeconds: number, elapsedSeconds: number) => {
    if (disposed || prefersReducedMotion) return;
    if (isSoftwareGl && swRenderBusy) return;

    const delta = Math.min(Math.max(deltaSeconds, 0.001), 0.05);
    const p = scrollState.progress;

    // Smoothly damp normalized cursor coordinates
    mouse.x = THREE.MathUtils.damp(mouse.x, mouse.targetX, 4.5, delta);
    mouse.y = THREE.MathUtils.damp(mouse.y, mouse.targetY, 4.5, delta);

    // Camera travels forward along Z-axis through the deep latent particle cloud
    const targetZ = BASE_CAMERA_Z - p * 22;
    const targetX = mouse.x * 0.72 + Math.sin(p * Math.PI * 1.4) * 0.9;
    const targetY = 0.2 + mouse.y * 0.42 - p * 1.2;

    _targetCameraPos.set(targetX, targetY, targetZ);
    camera.position.x = THREE.MathUtils.damp(camera.position.x, _targetCameraPos.x, 5, delta);
    camera.position.y = THREE.MathUtils.damp(camera.position.y, _targetCameraPos.y, 5, delta);
    camera.position.z = THREE.MathUtils.damp(camera.position.z, _targetCameraPos.z, 5.5, delta);

    _lookAtTarget.set(
      mouse.x * 0.25,
      mouse.y * 0.2 - p * 0.9,
      camera.position.z - BASE_CAMERA_Z
    );
    camera.lookAt(_lookAtTarget);

    // Keep 3D sculpted head anchored in camera corridor while ScrollTrigger shifts Z & orbits 35°
    robotAnchor.position.set(
      camera.position.x * 0.16,
      camera.position.y - 0.2 + Math.sin(elapsedSeconds * 1.2) * 0.055,
      camera.position.z - BASE_CAMERA_Z
    );

    applyResponsiveRobotTransform();

    // True 3D cursor inspection rotation in Y and X + 35° scroll orbit
    const baseYaw = isMobile ? 0 : -0.34;
    const cursorYaw = THREE.MathUtils.clamp(mouse.x * 0.42, -0.42, 0.42);
    const cursorPitch = THREE.MathUtils.clamp(-mouse.y * 0.22, -0.22, 0.22);

    robotRig.group.rotation.y = THREE.MathUtils.damp(
      robotRig.group.rotation.y,
      baseYaw + cursorYaw + headChoreo.rotY,
      5.2,
      delta
    );
    robotRig.group.rotation.x = THREE.MathUtils.damp(
      robotRig.group.rotation.x,
      0.04 + cursorPitch + headChoreo.rotX,
      5.2,
      delta
    );

    // Update pulsing neural brain, optical eyes & glowing circuit seams
    robotRig.update(elapsedSeconds);

    // Ambient drift + scroll-linked cloud rotation
    latentGroup.rotation.y = elapsedSeconds * 0.028 + p * Math.PI * 0.55;
    latentGroup.rotation.x = Math.sin(elapsedSeconds * 0.14) * 0.04 + p * 0.18;

    renderer.render(scene, camera);

    if (isSoftwareGl) {
      swRenderBusy = true;
      scheduleSoftwareCooldown();
    }
  };

  return {
    renderFrame,
    destroy: () => {
      disposed = true;
      window.clearTimeout(swTimerId);
      window.clearTimeout(resizeTimer);
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('resize', handleResize);
      pageScrollTrigger?.kill();
      headTimeline?.kill();
      robotRig.dispose();
      envTarget.dispose();
      pointsGeometry.dispose();
      pointsMaterial.dispose();
      linesGeometry.dispose();
      linesMaterial.dispose();
      particleTexture.dispose();
      renderer.dispose();
    },
  };
}
