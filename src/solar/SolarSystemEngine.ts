import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { createSeededRandom } from './noise';
import {
  createEarthTextures,
  createGalileanMoonTexture,
  createJupiterTextures,
  createMarsTextures,
  createMercuryTextures,
  createMoonTextures,
  createNeptuneTextures,
  createSaturnTextures,
  createUranusTextures,
  createVenusTextures,
} from './textures';
import {
  createAtmosphereMaterial,
  createDeepSpaceDomeMaterial,
  createNightLightsMaterial,
  createPlanetaryRingMaterial,
  createSolarCoronaBillboardMaterial,
  createStarfieldMaterial,
  createSunPhotosphereMaterial,
} from './shaders';
import type { CelestialObjectId } from './celestialData';

export type PlanetId =
  | 'mercury'
  | 'venus'
  | 'earth'
  | 'mars'
  | 'jupiter'
  | 'saturn'
  | 'uranus'
  | 'neptune';

export type CameraPresetId = 'wide' | 'no-sun' | 'ecliptic' | PlanetId;

export interface HoverPayload {
  id: CelestialObjectId;
  x: number;
  y: number;
}

export interface SolarEngineCallbacks {
  onReady?: () => void;
  onContextLost?: () => void;
  onContextRestored?: () => void;
  onObjectHover?: (hover: HoverPayload | null) => void;
  onObjectClick?: (id: CelestialObjectId) => void;
}

interface MoonEntry {
  id: CelestialObjectId;
  mesh: THREE.Mesh;
  orbitRadius: number;
  angle: number;
  speed: number;
  inclination: number;
}

interface PlanetEntry {
  id: PlanetId;
  pivot: THREE.Group;
  bodyGroup: THREE.Group;
  surfaceMesh: THREE.Mesh;
  cloudMesh?: THREE.Mesh;
  ringMaterial?: THREE.ShaderMaterial;
  atmosphereMaterial?: THREE.ShaderMaterial;
  nightMaterial?: THREE.ShaderMaterial;
  orbitA: number;
  orbitB: number;
  inclination: number;
  angle: number;
  orbitSpeed: number;
  spinSpeed: number;
  moons: MoonEntry[];
}

interface CameraPresetConfig {
  position: THREE.Vector3;
  target: THREE.Vector3;
  driftAmpX: number;
  driftAmpY: number;
  driftAmpZ: number;
  targetDriftX: number;
  targetDriftY: number;
}

const OVERVIEW_PRESETS: Record<'wide' | 'ecliptic', CameraPresetConfig> = {
  // Factory default: Grand cinematic overview showing Sun, inner planets, asteroid belt, Jupiter, Saturn & outer giants
  wide: {
    position: new THREE.Vector3(16, 33, 88),
    target: new THREE.Vector3(3, -1.5, 0),
    driftAmpX: 11.5,
    driftAmpY: 4.5,
    driftAmpZ: 6.5,
    targetDriftX: 5.2,
    targetDriftY: 2.0,
  },
  // Dramatic low-angle oblique glide just above the ecliptic plane
  ecliptic: {
    position: new THREE.Vector3(-42, 11.5, 76),
    target: new THREE.Vector3(6, -1.0, 0),
    driftAmpX: 14.0,
    driftAmpY: 3.4,
    driftAmpZ: 8.0,
    targetDriftX: 6.0,
    targetDriftY: 1.6,
  },
};

// Calibrated close-up inspection distances & vertical elevation ratios per planet
const PLANET_FOCUS_CONFIG: Record<
  PlanetId,
  { distance: number; elevation: number; minZoom: number }
> = {
  mercury: { distance: 2.8, elevation: 0.24, minZoom: 1.4 },
  venus: { distance: 4.5, elevation: 0.22, minZoom: 2.2 },
  earth: { distance: 5.4, elevation: 0.25, minZoom: 2.4 },
  mars: { distance: 3.8, elevation: 0.24, minZoom: 1.8 },
  jupiter: { distance: 14.5, elevation: 0.22, minZoom: 6.2 },
  saturn: { distance: 19.5, elevation: 0.34, minZoom: 8.5 },
  uranus: { distance: 8.8, elevation: 0.26, minZoom: 4.2 },
  neptune: { distance: 7.6, elevation: 0.24, minZoom: 3.8 },
};

const PLANET_ID_SET = new Set<string>(Object.keys(PLANET_FOCUS_CONFIG));
const WORLD_UP = new THREE.Vector3(0, 1, 0);

function detectSoftwareWebGL(): boolean {
  try {
    const probeCanvas = document.createElement('canvas');
    const gl = probeCanvas.getContext('webgl2') || probeCanvas.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) || '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

export class SolarSystemEngine {
  private container: HTMLElement;
  private renderer: THREE.WebGLRenderer;
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private controls: OrbitControls;
  private composer: EffectComposer | null = null;
  private bloomPass: UnrealBloomPass | null = null;
  private isSoftwareGl: boolean;

  private systemGroup: THREE.Group;
  private sunGroup: THREE.Group;
  private sunCoronaMesh!: THREE.Mesh;
  private sunOuterGlowMesh!: THREE.Mesh;
  private sunPhotosphereMat!: THREE.ShaderMaterial;
  private sunChromoMat!: THREE.ShaderMaterial;
  private sunCoronaMat!: THREE.ShaderMaterial;
  private sunOuterGlowMat!: THREE.ShaderMaterial;
  private solarMainLight!: THREE.PointLight;
  private solarInnerWarm!: THREE.PointLight;
  private starfieldMat!: THREE.ShaderMaterial;
  private orbitLinesGroup: THREE.Group;
  private asteroidBeltMesh!: THREE.InstancedMesh;

  private planets: PlanetEntry[] = [];
  private disposableTextures: THREE.Texture[] = [];
  private disposableGeometries: THREE.BufferGeometry[] = [];
  private disposableMaterials: THREE.Material[] = [];

  private frameId = 0;
  private disposed = false;
  private lastTimestamp = 0;
  private simTime = 0;
  private visualTime = 0;

  private paused = false;
  private speedMultiplier = 1.0;
  private sunBrightness = 0.45;
  private educationMode = false;
  private currentPreset: CameraPresetId = 'wide';
  private manualCameraMode = false;
  private transitionActive = false;
  private hasPrevTrackedPos = false;

  // Lightweight raycasting helpers for Education Mode
  private readonly raycaster = new THREE.Raycaster();
  private readonly _pointerNdc = new THREE.Vector2();
  private pickTargets: THREE.Object3D[] = [];
  private lastRaycastMs = 0;
  private lastHoveredId: CelestialObjectId | null = null;
  private pointerDownPos = { x: 0, y: 0 };

  // Pre-allocated math helpers to keep the render loop 100% GC-free
  private readonly _sunWorldPos = new THREE.Vector3();
  private readonly _planetWorldPos = new THREE.Vector3();
  private readonly _prevTrackedPos = new THREE.Vector3();
  private readonly _planetDelta = new THREE.Vector3();
  private readonly _desiredCamPos = new THREE.Vector3();
  private readonly _desiredTarget = new THREE.Vector3();
  private readonly _toSunDir = new THREE.Vector3();
  private readonly _sideDir = new THREE.Vector3();
  private readonly _outwardDir = new THREE.Vector3();

  private resizeObserver: ResizeObserver;
  private callbacks: SolarEngineCallbacks;
  private handleContextLost: (e: Event) => void;
  private handleContextRestored: () => void;
  private handlePointerMove: (e: PointerEvent) => void;
  private handlePointerDown: (e: PointerEvent) => void;
  private handlePointerUp: (e: PointerEvent) => void;
  private handlePointerLeave: () => void;

  constructor(container: HTMLElement, callbacks: SolarEngineCallbacks = {}) {
    this.container = container;
    this.callbacks = callbacks;
    this.isSoftwareGl = detectSoftwareWebGL();

    const width = Math.max(container.clientWidth, 1);
    const height = Math.max(container.clientHeight, 1);

    // Renderer configured for realistic HDR-like dynamic range & ACES Filmic tone mapping
    this.renderer = new THREE.WebGLRenderer({
      antialias: !this.isSoftwareGl,
      powerPreference: 'high-performance',
      alpha: false,
      preserveDrawingBuffer: false,
    });
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.08;
    this.renderer.setPixelRatio(
      this.isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2),
    );
    this.renderer.setSize(width, height);
    this.renderer.setClearColor(0x000002, 1);
    this.renderer.shadowMap.enabled = false; // Analytical shader shadows for rings + directional terminators

    this.renderer.domElement.style.display = 'block';
    this.renderer.domElement.style.width = '100%';
    this.renderer.domElement.style.height = '100%';
    container.appendChild(this.renderer.domElement);

    // WebGL context loss/restore handlers
    this.handleContextLost = (e: Event) => {
      e.preventDefault();
      this.stopLoop();
      this.callbacks.onContextLost?.();
    };
    this.handleContextRestored = () => {
      this.callbacks.onContextRestored?.();
      this.startLoop();
    };
    this.renderer.domElement.addEventListener('webglcontextlost', this.handleContextLost);
    this.renderer.domElement.addEventListener('webglcontextrestored', this.handleContextRestored);

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x000002);

    // Subtle RoomEnvironment PMREM so ocean specular & smooth surfaces reflect realistically
    const pmrem = new THREE.PMREMGenerator(this.renderer);
    const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    this.scene.environment = envTex;
    this.scene.environmentIntensity = 0.07;
    this.disposableTextures.push(envTex);
    pmrem.dispose();

    // Cinematic 40-degree perspective camera
    this.camera = new THREE.PerspectiveCamera(40, width / height, 0.2, 1600);
    const initialPreset = OVERVIEW_PRESETS.wide;
    this.camera.position.copy(initialPreset.position);

    // OrbitControls for optional gentle user exploration
    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.target.copy(initialPreset.target);
    this.controls.enableDamping = !this.isSoftwareGl;
    this.controls.dampingFactor = 0.045;
    this.controls.enablePan = true;
    this.controls.minDistance = 10;
    this.controls.maxDistance = 240;
    this.controls.rotateSpeed = 0.45;
    this.controls.zoomSpeed = 0.7;

    this.controls.addEventListener('start', () => {
      this.manualCameraMode = true;
      this.transitionActive = false;
    });

    // Root groups
    this.systemGroup = new THREE.Group();
    this.scene.add(this.systemGroup);

    this.sunGroup = new THREE.Group();
    this.systemGroup.add(this.sunGroup);

    this.orbitLinesGroup = new THREE.Group();
    this.orbitLinesGroup.visible = false; // Pure photorealistic screensaver by default
    this.systemGroup.add(this.orbitLinesGroup);

    // Build cosmic environment, Sun, lighting rig, planets, asteroid belt, and education hit proxies
    this.buildDeepSpaceBackdrop();
    this.buildStarfield();
    this.buildSunAndLighting();
    this.buildSolarSystemPlanets();
    this.buildAsteroidBelt();
    this.buildInteractionProxies();

    // Pointer listeners for interactive Education Mode hover tooltips & click fact sheets
    this.handlePointerMove = (e: PointerEvent) => this.onPointerMove(e);
    this.handlePointerDown = (e: PointerEvent) => {
      this.pointerDownPos.x = e.clientX;
      this.pointerDownPos.y = e.clientY;
    };
    this.handlePointerUp = (e: PointerEvent) => this.onPointerUp(e);
    this.handlePointerLeave = () => {
      if (this.lastHoveredId !== null) {
        this.lastHoveredId = null;
        this.renderer.domElement.style.cursor = '';
        this.callbacks.onObjectHover?.(null);
      }
    };
    const dom = this.renderer.domElement;
    dom.addEventListener('pointermove', this.handlePointerMove, { passive: true });
    dom.addEventListener('pointerdown', this.handlePointerDown, { passive: true });
    dom.addEventListener('pointerup', this.handlePointerUp, { passive: true });
    dom.addEventListener('pointerleave', this.handlePointerLeave, { passive: true });

    // GPU Post-Processing: selective high-threshold Bloom strictly for solar corona & specular highlights
    if (!this.isSoftwareGl) {
      this.composer = new EffectComposer(this.renderer);
      this.composer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      this.composer.setSize(width, height);

      const renderPass = new RenderPass(this.scene, this.camera);
      this.composer.addPass(renderPass);

      this.bloomPass = new UnrealBloomPass(
        new THREE.Vector2(width, height),
        0.26, // calm, eye-friendly bloom strength synced with sunBrightness
        0.52,
        0.84, // high threshold so nearby planets never wash out
      );
      this.composer.addPass(this.bloomPass);

      const outputPass = new OutputPass();
      this.composer.addPass(outputPass);
    }

    // Apply initial comfortable orange Sun brightness
    this.setSunBrightness(this.sunBrightness);

    // Initialize world matrices & shader uniforms for frame 0
    this.updatePlanetaryPositions(0);
    this.controls.update();

    if (!this.isSoftwareGl) {
      this.renderer.compile(this.scene, this.camera);
    }

    // Responsive container observer
    this.resizeObserver = new ResizeObserver(() => this.handleResize());
    this.resizeObserver.observe(container);

    this.callbacks.onReady?.();
    this.startLoop();
  }

  public getCanvas(): HTMLCanvasElement {
    return this.renderer.domElement;
  }

  public setPaused(paused: boolean): void {
    this.paused = paused;
  }

  public setSpeed(multiplier: number): void {
    this.speedMultiplier = multiplier;
  }

  public setShowOrbits(visible: boolean): void {
    this.orbitLinesGroup.visible = visible;
  }

  public setEducationMode(enabled: boolean): void {
    this.educationMode = enabled;
    if (!enabled) {
      this.lastHoveredId = null;
      this.renderer.domElement.style.cursor = '';
      this.callbacks.onObjectHover?.(null);
    }
  }

  public setSunBrightness(value: number): void {
    const b = THREE.MathUtils.clamp(value, 0.1, 1.5);
    this.sunBrightness = b;

    if (this.sunPhotosphereMat) {
      this.sunPhotosphereMat.uniforms.uBrightness.value = b;
    }
    if (this.sunChromoMat) {
      this.sunChromoMat.uniforms.uBrightness.value = b;
    }
    if (this.sunCoronaMat) {
      this.sunCoronaMat.uniforms.uBrightness.value = b;
    }
    if (this.sunOuterGlowMat) {
      this.sunOuterGlowMat.uniforms.uBrightness.value = b;
    }
    if (this.sunCoronaMesh) {
      // Shrink glare footprint at lower settings so Mercury & Venus stay crisp and unobscured
      const coronaScale = 0.58 + b * 0.42;
      this.sunCoronaMesh.scale.setScalar(coronaScale);
    }
    if (this.sunOuterGlowMesh) {
      const outerScale = 0.45 + b * 0.55;
      this.sunOuterGlowMesh.scale.setScalar(outerScale);
    }
    if (this.solarMainLight) {
      // Keep planets clearly lit even when Sun visual glare is turned way down
      this.solarMainLight.intensity = 3.2 + b * 1.15;
    }
    if (this.solarInnerWarm) {
      this.solarInnerWarm.intensity = 0.8 + b * 1.6;
    }
    if (this.bloomPass) {
      this.bloomPass.strength = 0.08 + b * 0.36;
      this.bloomPass.threshold = THREE.MathUtils.lerp(0.95, 0.72, (b - 0.1) / 1.4);
    }
  }

  public setCameraPreset(preset: CameraPresetId): void {
    this.currentPreset = preset;
    this.manualCameraMode = false;
    this.transitionActive = true;
    this.hasPrevTrackedPos = false;
    this.camera.up.set(0, 1, 0);

    if (PLANET_ID_SET.has(preset)) {
      this.controls.minDistance = PLANET_FOCUS_CONFIG[preset as PlanetId].minZoom;
    } else {
      this.controls.minDistance = 10;
    }
  }

  public resetToDefaultView(): void {
    this.currentPreset = 'wide';
    this.manualCameraMode = false;
    this.transitionActive = true;
    this.hasPrevTrackedPos = false;
    this.camera.up.set(0, 1, 0);
    this.controls.minDistance = 10;
    this.controls.update();
  }

  private buildDeepSpaceBackdrop(): void {
    const domeGeo = new THREE.SphereGeometry(750, 48, 32);
    const domeMat = createDeepSpaceDomeMaterial();
    const dome = new THREE.Mesh(domeGeo, domeMat);
    dome.renderOrder = -10;
    this.scene.add(dome);
    this.disposableGeometries.push(domeGeo);
    this.disposableMaterials.push(domeMat);
  }

  private buildStarfield(): void {
    const starCount = 4600;
    const rand = createSeededRandom(2026);

    const positions = new Float32Array(starCount * 3);
    const colors = new Float32Array(starCount * 3);
    const sizes = new Float32Array(starCount);
    const phases = new Float32Array(starCount);

    // Authentic blackbody stellar spectral tints (O/B blue-white, A/F white, G pale yellow, K/M soft orange)
    const spectralPalette = [
      new THREE.Color(0xcad8ff), // B-type blue-white
      new THREE.Color(0xe6eeff), // A-type crisp white-blue
      new THREE.Color(0xffffff), // F-type pure white
      new THREE.Color(0xfff4de), // G-type warm solar white
      new THREE.Color(0xffdcb8), // K-type subtle amber
      new THREE.Color(0xffc292), // M-type soft orange
    ];

    for (let i = 0; i < starCount; i++) {
      // Distribute 72% uniformly on sphere, 28% gently concentrated along the Milky Way plane
      const inBand = i < starCount * 0.28;
      let x = 0;
      let y = 0;
      let z = 0;

      if (inBand) {
        const lon = rand() * Math.PI * 2;
        const spread = (rand() - 0.5) * 0.34 + (rand() - 0.5) * 0.16;
        const bx = Math.cos(lon) * Math.cos(spread);
        const by = Math.sin(spread);
        const bz = Math.sin(lon) * Math.cos(spread);
        // Tilt galactic plane ~34°
        const tilt = 0.58;
        const cosT = Math.cos(tilt);
        const sinT = Math.sin(tilt);
        x = bx;
        y = by * cosT - bz * sinT;
        z = by * sinT + bz * cosT;
      } else {
        const u = rand() * 2 - 1;
        const theta = rand() * Math.PI * 2;
        const s = Math.sqrt(1 - u * u);
        x = s * Math.cos(theta);
        y = u;
        z = s * Math.sin(theta);
      }

      const radius = 340 + rand() * 340;
      positions[i * 3] = x * radius;
      positions[i * 3 + 1] = y * radius;
      positions[i * 3 + 2] = z * radius;

      // Realistic magnitude power-law: many tiny faint stars, rare bright navigational stars
      const mag = Math.pow(rand(), 4.8);
      sizes[i] = 0.85 + mag * 3.8;
      phases[i] = rand() * Math.PI * 2;

      const baseCol = spectralPalette[Math.floor(rand() * spectralPalette.length)];
      const brightness = 0.34 + mag * 0.66;
      colors[i * 3] = baseCol.r * brightness;
      colors[i * 3 + 1] = baseCol.g * brightness;
      colors[i * 3 + 2] = baseCol.b * brightness;
    }

    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    starGeo.setAttribute('aColor', new THREE.BufferAttribute(colors, 3));
    starGeo.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1));
    starGeo.setAttribute('aPhase', new THREE.BufferAttribute(phases, 1));

    this.starfieldMat = createStarfieldMaterial();
    this.starfieldMat.uniforms.uPixelRatio.value = this.renderer.getPixelRatio();

    const stars = new THREE.Points(starGeo, this.starfieldMat);
    stars.frustumCulled = false;
    this.scene.add(stars);

    this.disposableGeometries.push(starGeo);
    this.disposableMaterials.push(this.starfieldMat);
  }

  private buildSunAndLighting(): void {
    // 1. Solar Photosphere (animated boiling plasma + limb darkening)
    const sunGeo = new THREE.SphereGeometry(5.4, 72, 72);
    this.sunPhotosphereMat = createSunPhotosphereMaterial();
    const sunCore = new THREE.Mesh(sunGeo, this.sunPhotosphereMat);
    this.sunGroup.add(sunCore);

    // 2. Chromosphere Fresnel rim shell (multi-part composite Sun)
    const chromoGeo = new THREE.SphereGeometry(5.82, 48, 48);
    this.sunChromoMat = new THREE.ShaderMaterial({
      uniforms: {
        uBrightness: { value: this.sunBrightness },
      },
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      side: THREE.BackSide,
      vertexShader: /* glsl */ `
        varying vec3 vNormal;
        varying vec3 vViewPos;
        void main() {
          vNormal = normalize(normalMatrix * normal);
          vec4 mv = modelViewMatrix * vec4(position, 1.0);
          vViewPos = -mv.xyz;
          gl_Position = projectionMatrix * mv;
        }
      `,
      fragmentShader: /* glsl */ `
        uniform float uBrightness;
        varying vec3 vNormal;
        varying vec3 vViewPos;
        void main() {
          float fresnel = pow(max(0.0, dot(normalize(vNormal), normalize(vViewPos))), 2.8);
          float gain = 0.25 + uBrightness * 0.65;
          vec3 col = vec3(1.05, 0.36, 0.05) * fresnel * gain;
          gl_FragColor = vec4(col, fresnel * gain);
        }
      `,
    });
    const chromoShell = new THREE.Mesh(chromoGeo, this.sunChromoMat);
    this.sunGroup.add(chromoShell);

    // 3. Volumetric Corona & Anamorphic Solar Flare Billboard
    const coronaGeo = new THREE.PlaneGeometry(36, 36);
    this.sunCoronaMat = createSolarCoronaBillboardMaterial();
    this.sunCoronaMesh = new THREE.Mesh(coronaGeo, this.sunCoronaMat);
    this.sunCoronaMesh.renderOrder = 3;
    this.sunGroup.add(this.sunCoronaMesh);

    // 4. Wide Ultra-Soft Outer Solar Halo (restrained warm orange scattering)
    const outerGlowGeo = new THREE.PlaneGeometry(68, 68);
    this.sunOuterGlowMat = new THREE.ShaderMaterial({
      uniforms: {
        uBrightness: { value: this.sunBrightness },
      },
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
      vertexShader: /* glsl */ `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: /* glsl */ `
        uniform float uBrightness;
        varying vec2 vUv;
        void main() {
          vec2 uv = (vUv - 0.5) * 2.0;
          float d = length(uv);
          if (d > 1.0) discard;
          float glow = pow(1.0 - d, 4.6) * (0.04 + uBrightness * 0.14);
          vec3 col = mix(vec3(0.95, 0.36, 0.08), vec3(1.0, 0.78, 0.48), exp(-d * 4.5));
          gl_FragColor = vec4(col * glow, glow);
        }
      `,
    });
    this.sunOuterGlowMesh = new THREE.Mesh(outerGlowGeo, this.sunOuterGlowMat);
    this.sunOuterGlowMesh.renderOrder = 2;
    this.sunGroup.add(this.sunOuterGlowMesh);

    // 5. Realistic Space Lighting Rig centered at the Sun
    // Primary solar omnidirectional radiance (decay=0 preserves realistic crisp day/night terminators across outer giants)
    this.solarMainLight = new THREE.PointLight(0xfff4e2, 3.7, 0, 0);
    this.sunGroup.add(this.solarMainLight);

    // Warm inner-system proximity boost (gives Mercury/Venus/Earth warm sunlit contrast)
    this.solarInnerWarm = new THREE.PointLight(0xffb86c, 1.5, 44, 1.45);
    this.sunGroup.add(this.solarInnerWarm);

    // Ultra-subtle cool deep-space starlight hemisphere fill so night sides stay mysterious dark, not crushed flat
    const starlightFill = new THREE.HemisphereLight(0x283a5c, 0x0a0d16, 0.2);
    this.scene.add(starlightFill);

    this.disposableGeometries.push(sunGeo, chromoGeo, coronaGeo, outerGlowGeo);
    this.disposableMaterials.push(
      this.sunPhotosphereMat,
      this.sunChromoMat,
      this.sunCoronaMat,
      this.sunOuterGlowMat,
    );
  }

  private addOrbitGuide(orbitA: number, orbitB: number, inclination: number): void {
    const segments = 160;
    const pts: THREE.Vector3[] = [];
    for (let i = 0; i <= segments; i++) {
      const t = (i / segments) * Math.PI * 2;
      const x = Math.cos(t) * orbitA;
      const z = Math.sin(t) * orbitB;
      const y = Math.sin(t) * Math.sin(inclination) * orbitA;
      pts.push(new THREE.Vector3(x, y, z));
    }
    const geo = new THREE.BufferGeometry().setFromPoints(pts);
    const mat = new THREE.LineBasicMaterial({
      color: 0x6b7c99,
      transparent: true,
      opacity: 0.16,
      depthWrite: false,
    });
    const line = new THREE.Line(geo, mat);
    this.orbitLinesGroup.add(line);
    this.disposableGeometries.push(geo);
    this.disposableMaterials.push(mat);
  }

  private buildSolarSystemPlanets(): void {
    const maxAniso = this.renderer.capabilities.getMaxAnisotropy();

    const sphereHigh = new THREE.SphereGeometry(1, 64, 64);
    const sphereMed = new THREE.SphereGeometry(1, 48, 48);
    const sphereMoon = new THREE.SphereGeometry(1, 28, 28);
    this.disposableGeometries.push(sphereHigh, sphereMed, sphereMoon);

    const registerTextures = (bundle: {
      map: THREE.CanvasTexture;
      bumpMap?: THREE.CanvasTexture;
      roughnessMap?: THREE.CanvasTexture;
      cloudsMap?: THREE.CanvasTexture;
      nightMap?: THREE.CanvasTexture;
    }) => {
      this.disposableTextures.push(bundle.map);
      if (bundle.bumpMap) this.disposableTextures.push(bundle.bumpMap);
      if (bundle.roughnessMap) this.disposableTextures.push(bundle.roughnessMap);
      if (bundle.cloudsMap) this.disposableTextures.push(bundle.cloudsMap);
      if (bundle.nightMap) this.disposableTextures.push(bundle.nightMap);
    };

    // --- 1. MERCURY ---
    {
      const tex = createMercuryTextures(maxAniso);
      registerTextures(tex);
      const pivot = new THREE.Group();
      const bodyGroup = new THREE.Group();
      pivot.add(bodyGroup);

      const mat = new THREE.MeshStandardMaterial({
        map: tex.map,
        bumpMap: tex.bumpMap,
        bumpScale: 0.035,
        roughness: 0.94,
        metalness: 0.04,
      });
      const mesh = new THREE.Mesh(sphereMed, mat);
      mesh.scale.setScalar(0.62);
      bodyGroup.add(mesh);

      this.systemGroup.add(pivot);
      this.disposableMaterials.push(mat);
      this.addOrbitGuide(10.6, 10.1, THREE.MathUtils.degToRad(4.2));

      this.planets.push({
        id: 'mercury',
        pivot,
        bodyGroup,
        surfaceMesh: mesh,
        orbitA: 10.6,
        orbitB: 10.1,
        inclination: THREE.MathUtils.degToRad(4.2),
        angle: 0.48,
        orbitSpeed: 0.034,
        spinSpeed: 0.04,
        moons: [],
      });
    }

    // --- 2. VENUS ---
    {
      const tex = createVenusTextures(maxAniso);
      registerTextures(tex);
      const pivot = new THREE.Group();
      const bodyGroup = new THREE.Group();
      pivot.add(bodyGroup);

      const mat = new THREE.MeshStandardMaterial({
        map: tex.map,
        roughness: 0.78,
        metalness: 0.0,
      });
      const mesh = new THREE.Mesh(sphereMed, mat);
      mesh.scale.setScalar(1.08);
      bodyGroup.add(mesh);

      // Thick golden-cream sulfuric atmosphere scattering shell
      const atmoMat = createAtmosphereMaterial(0xffd28a, 0.72, 3.0);
      const atmoMesh = new THREE.Mesh(sphereMed, atmoMat);
      atmoMesh.scale.setScalar(1.16);
      bodyGroup.add(atmoMesh);

      this.systemGroup.add(pivot);
      this.disposableMaterials.push(mat, atmoMat);
      this.addOrbitGuide(15.2, 15.0, THREE.MathUtils.degToRad(2.1));

      this.planets.push({
        id: 'venus',
        pivot,
        bodyGroup,
        surfaceMesh: mesh,
        atmosphereMaterial: atmoMat,
        orbitA: 15.2,
        orbitB: 15.0,
        inclination: THREE.MathUtils.degToRad(2.1),
        angle: 2.38,
        orbitSpeed: 0.023,
        spinSpeed: -0.025, // Authentic retrograde rotation
        moons: [],
      });
    }

    // --- 3. EARTH + CLOUDS + NIGHT LIGHTS + ATMOSPHERE + MOON ---
    {
      const tex = createEarthTextures(maxAniso);
      registerTextures(tex);
      const moonTex = createMoonTextures(maxAniso);
      registerTextures(moonTex);

      const pivot = new THREE.Group();
      const bodyGroup = new THREE.Group();
      bodyGroup.rotation.z = THREE.MathUtils.degToRad(23.4);
      pivot.add(bodyGroup);

      const surfaceMat = new THREE.MeshStandardMaterial({
        map: tex.map,
        roughnessMap: tex.roughnessMap,
        bumpMap: tex.bumpMap,
        bumpScale: 0.03,
        roughness: 0.92,
        metalness: 0.06,
      });
      const surfaceMesh = new THREE.Mesh(sphereHigh, surfaceMat);
      surfaceMesh.scale.setScalar(1.28);
      bodyGroup.add(surfaceMesh);

      // Night-side city lights shell
      const nightMat = createNightLightsMaterial(tex.nightMap!);
      const nightMesh = new THREE.Mesh(sphereHigh, nightMat);
      nightMesh.scale.setScalar(1.286);
      surfaceMesh.add(nightMesh);

      // Rotating translucent weather cloud deck
      const cloudMat = new THREE.MeshStandardMaterial({
        map: tex.cloudsMap,
        transparent: true,
        opacity: 0.88,
        depthWrite: false,
        roughness: 0.9,
        metalness: 0.0,
      });
      const cloudMesh = new THREE.Mesh(sphereHigh, cloudMat);
      cloudMesh.scale.setScalar(1.308);
      bodyGroup.add(cloudMesh);

      // Rayleigh blue atmospheric scattering halo
      const atmoMat = createAtmosphereMaterial(0x5ea8ff, 1.05, 3.2);
      const atmoMesh = new THREE.Mesh(sphereMed, atmoMat);
      atmoMesh.scale.setScalar(1.39);
      bodyGroup.add(atmoMesh);

      // Orbiting Moon
      const moonMat = new THREE.MeshStandardMaterial({
        map: moonTex.map,
        bumpMap: moonTex.bumpMap,
        bumpScale: 0.035,
        roughness: 0.95,
        metalness: 0.0,
      });
      const moonMesh = new THREE.Mesh(sphereMoon, moonMat);
      moonMesh.scale.setScalar(0.32);
      pivot.add(moonMesh);

      this.systemGroup.add(pivot);
      this.disposableMaterials.push(surfaceMat, nightMat, cloudMat, atmoMat, moonMat);
      this.addOrbitGuide(21.2, 20.8, 0);

      this.planets.push({
        id: 'earth',
        pivot,
        bodyGroup,
        surfaceMesh,
        cloudMesh,
        atmosphereMaterial: atmoMat,
        nightMaterial: nightMat,
        orbitA: 21.2,
        orbitB: 20.8,
        inclination: 0,
        angle: -0.62,
        orbitSpeed: 0.017,
        spinSpeed: 0.14,
        moons: [
          {
            id: 'moon',
            mesh: moonMesh,
            orbitRadius: 2.55,
            angle: 0.9,
            speed: 0.19,
            inclination: 0.09,
          },
        ],
      });
    }

    // --- 4. MARS ---
    {
      const tex = createMarsTextures(maxAniso);
      registerTextures(tex);
      const pivot = new THREE.Group();
      const bodyGroup = new THREE.Group();
      bodyGroup.rotation.z = THREE.MathUtils.degToRad(25.2);
      pivot.add(bodyGroup);

      const mat = new THREE.MeshStandardMaterial({
        map: tex.map,
        bumpMap: tex.bumpMap,
        bumpScale: 0.035,
        roughness: 0.92,
        metalness: 0.02,
      });
      const mesh = new THREE.Mesh(sphereMed, mat);
      mesh.scale.setScalar(0.88);
      bodyGroup.add(mesh);

      const atmoMat = createAtmosphereMaterial(0xe88b5a, 0.55, 3.6);
      const atmoMesh = new THREE.Mesh(sphereMed, atmoMat);
      atmoMesh.scale.setScalar(0.95);
      bodyGroup.add(atmoMesh);

      this.systemGroup.add(pivot);
      this.disposableMaterials.push(mat, atmoMat);
      this.addOrbitGuide(27.4, 26.5, THREE.MathUtils.degToRad(1.85));

      this.planets.push({
        id: 'mars',
        pivot,
        bodyGroup,
        surfaceMesh: mesh,
        atmosphereMaterial: atmoMat,
        orbitA: 27.4,
        orbitB: 26.5,
        inclination: THREE.MathUtils.degToRad(1.85),
        angle: 1.24,
        orbitSpeed: 0.0125,
        spinSpeed: 0.13,
        moons: [],
      });
    }

    // --- 5. JUPITER + 3 GALILEAN MOONS ---
    {
      const tex = createJupiterTextures(maxAniso);
      registerTextures(tex);
      const pivot = new THREE.Group();
      const bodyGroup = new THREE.Group();
      bodyGroup.rotation.z = THREE.MathUtils.degToRad(3.1);
      pivot.add(bodyGroup);

      const mat = new THREE.MeshStandardMaterial({
        map: tex.map,
        roughness: 0.84,
        metalness: 0.0,
      });
      const mesh = new THREE.Mesh(sphereHigh, mat);
      // Realistic gas-giant oblate spheroid flattening
      mesh.scale.set(3.55, 3.34, 3.55);
      bodyGroup.add(mesh);

      const atmoMat = createAtmosphereMaterial(0xf5cfa0, 0.45, 3.8);
      const atmoMesh = new THREE.Mesh(sphereMed, atmoMat);
      atmoMesh.scale.set(3.74, 3.52, 3.74);
      bodyGroup.add(atmoMesh);

      // Io, Europa, Ganymede
      const ioTex = createGalileanMoonTexture([224, 198, 92], [176, 98, 42], 701, maxAniso);
      const europaTex = createGalileanMoonTexture([220, 214, 202], [166, 138, 114], 702, maxAniso);
      const ganymedeTex = createGalileanMoonTexture([148, 140, 132], [198, 192, 184], 703, maxAniso);
      this.disposableTextures.push(ioTex, europaTex, ganymedeTex);

      const moonSpecs: {
        id: CelestialObjectId;
        tex: THREE.CanvasTexture;
        scale: number;
        orbit: number;
        angle: number;
        speed: number;
        inc: number;
      }[] = [
        { id: 'io', tex: ioTex, scale: 0.25, orbit: 5.0, angle: 0.4, speed: 0.22, inc: 0.04 },
        { id: 'europa', tex: europaTex, scale: 0.22, orbit: 6.1, angle: 2.6, speed: 0.15, inc: -0.05 },
        { id: 'ganymede', tex: ganymedeTex, scale: 0.31, orbit: 7.4, angle: 4.5, speed: 0.1, inc: 0.03 },
      ];

      const moons: MoonEntry[] = moonSpecs.map((spec) => {
        const mMat = new THREE.MeshStandardMaterial({
          map: spec.tex,
          roughness: 0.9,
          metalness: 0.0,
        });
        this.disposableMaterials.push(mMat);
        const mMesh = new THREE.Mesh(sphereMoon, mMat);
        mMesh.scale.setScalar(spec.scale);
        pivot.add(mMesh);
        return {
          id: spec.id,
          mesh: mMesh,
          orbitRadius: spec.orbit,
          angle: spec.angle,
          speed: spec.speed,
          inclination: spec.inc,
        };
      });

      this.systemGroup.add(pivot);
      this.disposableMaterials.push(mat, atmoMat);
      this.addOrbitGuide(44.5, 43.4, THREE.MathUtils.degToRad(1.3));

      this.planets.push({
        id: 'jupiter',
        pivot,
        bodyGroup,
        surfaceMesh: mesh,
        atmosphereMaterial: atmoMat,
        orbitA: 44.5,
        orbitB: 43.4,
        inclination: THREE.MathUtils.degToRad(1.3),
        angle: -1.42,
        orbitSpeed: 0.0068,
        spinSpeed: 0.24,
        moons,
      });
    }

    // --- 6. SATURN + MULTI-BAND ANALYTICAL-SHADOW RINGS + TITAN ---
    {
      const tex = createSaturnTextures(maxAniso);
      registerTextures(tex);
      const pivot = new THREE.Group();
      const bodyGroup = new THREE.Group();
      bodyGroup.rotation.z = THREE.MathUtils.degToRad(26.7);
      bodyGroup.rotation.x = THREE.MathUtils.degToRad(8.0);
      pivot.add(bodyGroup);

      const saturnRadius = 2.95;
      const mat = new THREE.MeshStandardMaterial({
        map: tex.map,
        roughness: 0.85,
        metalness: 0.0,
      });
      const mesh = new THREE.Mesh(sphereHigh, mat);
      mesh.scale.set(saturnRadius, saturnRadius * 0.91, saturnRadius);
      bodyGroup.add(mesh);

      const atmoMat = createAtmosphereMaterial(0xf2d9a2, 0.42, 3.9);
      const atmoMesh = new THREE.Mesh(sphereMed, atmoMat);
      atmoMesh.scale.set(saturnRadius * 1.055, saturnRadius * 0.96, saturnRadius * 1.055);
      bodyGroup.add(atmoMesh);

      // Analytical multi-band ring geometry with planet-shadow shader
      const innerR = 3.85;
      const outerR = 7.35;
      const ringGeo = new THREE.RingGeometry(innerR, outerR, 128, 1);
      const ringMat = createPlanetaryRingMaterial({
        innerRadius: innerR,
        outerRadius: outerR,
        planetRadius: saturnRadius,
      });
      const ringMesh = new THREE.Mesh(ringGeo, ringMat);
      ringMesh.rotation.x = -Math.PI / 2;
      bodyGroup.add(ringMesh);

      // Titan moon orbiting beyond Saturn's rings
      const titanTex = createGalileanMoonTexture([218, 174, 98], [186, 134, 62], 709, maxAniso);
      this.disposableTextures.push(titanTex);
      const titanMat = new THREE.MeshStandardMaterial({
        map: titanTex,
        roughness: 0.88,
        metalness: 0.0,
      });
      const titanMesh = new THREE.Mesh(sphereMoon, titanMat);
      titanMesh.scale.setScalar(0.32);
      pivot.add(titanMesh);

      this.systemGroup.add(pivot);
      this.disposableGeometries.push(ringGeo);
      this.disposableMaterials.push(mat, atmoMat, ringMat, titanMat);
      this.addOrbitGuide(61.5, 59.8, THREE.MathUtils.degToRad(2.48));

      this.planets.push({
        id: 'saturn',
        pivot,
        bodyGroup,
        surfaceMesh: mesh,
        atmosphereMaterial: atmoMat,
        ringMaterial: ringMat,
        orbitA: 61.5,
        orbitB: 59.8,
        inclination: THREE.MathUtils.degToRad(2.48),
        angle: 0.42,
        orbitSpeed: 0.0044,
        spinSpeed: 0.21,
        moons: [
          {
            id: 'titan',
            mesh: titanMesh,
            orbitRadius: 9.1,
            angle: 1.6,
            speed: 0.09,
            inclination: 0.14,
          },
        ],
      });
    }

    // --- 7. URANUS + DELICATE TILTED RINGS ---
    {
      const tex = createUranusTextures(maxAniso);
      registerTextures(tex);
      const pivot = new THREE.Group();
      const bodyGroup = new THREE.Group();
      // Authentic ~97.8° sideways axial tilt
      bodyGroup.rotation.z = THREE.MathUtils.degToRad(97.8);
      pivot.add(bodyGroup);

      const uranusRadius = 1.9;
      const mat = new THREE.MeshStandardMaterial({
        map: tex.map,
        roughness: 0.82,
        metalness: 0.0,
      });
      const mesh = new THREE.Mesh(sphereMed, mat);
      mesh.scale.setScalar(uranusRadius);
      bodyGroup.add(mesh);

      const atmoMat = createAtmosphereMaterial(0x9ae8f5, 0.62, 3.4);
      const atmoMesh = new THREE.Mesh(sphereMed, atmoMat);
      atmoMesh.scale.setScalar(uranusRadius * 1.07);
      bodyGroup.add(atmoMesh);

      const uInner = 2.65;
      const uOuter = 3.75;
      const ringGeo = new THREE.RingGeometry(uInner, uOuter, 96, 1);
      const ringMat = createPlanetaryRingMaterial({
        innerRadius: uInner,
        outerRadius: uOuter,
        planetRadius: uranusRadius,
        isUranus: true,
      });
      const ringMesh = new THREE.Mesh(ringGeo, ringMat);
      ringMesh.rotation.x = -Math.PI / 2;
      bodyGroup.add(ringMesh);

      this.systemGroup.add(pivot);
      this.disposableGeometries.push(ringGeo);
      this.disposableMaterials.push(mat, atmoMat, ringMat);
      this.addOrbitGuide(78.5, 77.2, THREE.MathUtils.degToRad(0.77));

      this.planets.push({
        id: 'uranus',
        pivot,
        bodyGroup,
        surfaceMesh: mesh,
        atmosphereMaterial: atmoMat,
        ringMaterial: ringMat,
        orbitA: 78.5,
        orbitB: 77.2,
        inclination: THREE.MathUtils.degToRad(0.77),
        angle: 2.62,
        orbitSpeed: 0.0028,
        spinSpeed: -0.15,
        moons: [],
      });
    }

    // --- 8. NEPTUNE ---
    {
      const tex = createNeptuneTextures(maxAniso);
      registerTextures(tex);
      const pivot = new THREE.Group();
      const bodyGroup = new THREE.Group();
      bodyGroup.rotation.z = THREE.MathUtils.degToRad(28.3);
      pivot.add(bodyGroup);

      const neptuneRadius = 1.84;
      const mat = new THREE.MeshStandardMaterial({
        map: tex.map,
        roughness: 0.8,
        metalness: 0.0,
      });
      const mesh = new THREE.Mesh(sphereMed, mat);
      mesh.scale.setScalar(neptuneRadius);
      bodyGroup.add(mesh);

      const atmoMat = createAtmosphereMaterial(0x4b8bff, 0.78, 3.1);
      const atmoMesh = new THREE.Mesh(sphereMed, atmoMat);
      atmoMesh.scale.setScalar(neptuneRadius * 1.075);
      bodyGroup.add(atmoMesh);

      this.systemGroup.add(pivot);
      this.disposableMaterials.push(mat, atmoMat);
      this.addOrbitGuide(94.0, 93.0, THREE.MathUtils.degToRad(1.77));

      this.planets.push({
        id: 'neptune',
        pivot,
        bodyGroup,
        surfaceMesh: mesh,
        atmosphereMaterial: atmoMat,
        orbitA: 94.0,
        orbitB: 93.0,
        inclination: THREE.MathUtils.degToRad(1.77),
        angle: -2.28,
        orbitSpeed: 0.002,
        spinSpeed: 0.16,
        moons: [],
      });
    }
  }

  private buildAsteroidBelt(): void {
    const count = 1100;
    const rand = createSeededRandom(8842);
    const rockGeo = new THREE.DodecahedronGeometry(0.12, 0);
    const rockMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.94,
      metalness: 0.08,
    });

    this.asteroidBeltMesh = new THREE.InstancedMesh(rockGeo, rockMat, count);
    this.asteroidBeltMesh.frustumCulled = false;

    const dummy = new THREE.Object3D();
    const color = new THREE.Color();

    for (let i = 0; i < count; i++) {
      const theta = rand() * Math.PI * 2;
      // Clustered belt between Mars (27) and Jupiter (44)
      const r = 32.0 + (rand() + rand()) * 2.6;
      const y = (rand() - 0.5) * 1.85;

      dummy.position.set(Math.cos(theta) * r, y, Math.sin(theta) * r);
      dummy.rotation.set(rand() * Math.PI, rand() * Math.PI, rand() * Math.PI);

      const baseScale = 0.45 + Math.pow(rand(), 2.2) * 1.65;
      dummy.scale.set(
        baseScale * (0.7 + rand() * 0.6),
        baseScale * (0.7 + rand() * 0.6),
        baseScale * (0.7 + rand() * 0.6),
      );
      dummy.updateMatrix();
      this.asteroidBeltMesh.setMatrixAt(i, dummy.matrix);

      // Silicate and carbonaceous chondrite subtle mineral variation
      const tone = 0.36 + rand() * 0.36;
      color.setRGB(tone * 1.06, tone * 0.98, tone * 0.88);
      this.asteroidBeltMesh.setColorAt(i, color);
    }

    this.asteroidBeltMesh.instanceMatrix.needsUpdate = true;
    if (this.asteroidBeltMesh.instanceColor) {
      this.asteroidBeltMesh.instanceColor.needsUpdate = true;
    }
    this.asteroidBeltMesh.computeBoundingSphere();

    this.systemGroup.add(this.asteroidBeltMesh);
    this.disposableGeometries.push(rockGeo);
    this.disposableMaterials.push(rockMat);
  }

  private buildInteractionProxies(): void {
    const proxySphereGeo = new THREE.SphereGeometry(1, 14, 10);
    const invisibleMat = new THREE.MeshBasicMaterial({ visible: false });
    this.disposableGeometries.push(proxySphereGeo);
    this.disposableMaterials.push(invisibleMat);

    // 1. Sun hit proxy
    const sunProxy = new THREE.Mesh(proxySphereGeo, invisibleMat);
    sunProxy.scale.setScalar(5.85);
    sunProxy.userData.celestialId = 'sun' satisfies CelestialObjectId;
    this.sunGroup.add(sunProxy);
    this.pickTargets.push(sunProxy);

    // 2. Generously padded planet & moon hit proxies so even small moving bodies are effortless to pick
    const planetProxyScale: Record<PlanetId, number> = {
      mercury: 1.35,
      venus: 1.75,
      earth: 1.95,
      mars: 1.55,
      jupiter: 4.1,
      saturn: 3.6,
      uranus: 2.8,
      neptune: 2.6,
    };

    for (const p of this.planets) {
      const pProxy = new THREE.Mesh(proxySphereGeo, invisibleMat);
      pProxy.scale.setScalar(planetProxyScale[p.id]);
      pProxy.userData.celestialId = p.id satisfies CelestialObjectId;
      p.pivot.add(pProxy);
      this.pickTargets.push(pProxy);

      // Extra ring disc proxy for Saturn so hovering/clicking its rings also selects Saturn
      if (p.id === 'saturn') {
        const saturnRingProxyGeo = new THREE.RingGeometry(3.6, 7.6, 36, 1);
        const saturnRingProxy = new THREE.Mesh(saturnRingProxyGeo, invisibleMat);
        saturnRingProxy.rotation.x = -Math.PI / 2;
        saturnRingProxy.userData.celestialId = 'saturn' satisfies CelestialObjectId;
        p.bodyGroup.add(saturnRingProxy);
        this.disposableGeometries.push(saturnRingProxyGeo);
        this.pickTargets.push(saturnRingProxy);
      }

      // Moon hit proxies attached directly to each moon mesh (padded for easy targeting)
      for (const m of p.moons) {
        const mProxy = new THREE.Mesh(proxySphereGeo, invisibleMat);
        mProxy.scale.setScalar(2.6);
        mProxy.userData.celestialId = m.id;
        m.mesh.add(mProxy);
        this.pickTargets.push(mProxy);
      }
    }

    // 3. Asteroid belt ring proxy
    const beltProxyGeo = new THREE.TorusGeometry(34.6, 2.2, 8, 48);
    const beltProxy = new THREE.Mesh(beltProxyGeo, invisibleMat);
    beltProxy.rotation.x = Math.PI / 2;
    beltProxy.userData.celestialId = 'asteroid-belt' satisfies CelestialObjectId;
    this.systemGroup.add(beltProxy);
    this.disposableGeometries.push(beltProxyGeo);
    this.pickTargets.push(beltProxy);
  }

  private pickCelestialObject(clientX: number, clientY: number): CelestialObjectId | null {
    const rect = this.renderer.domElement.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return null;

    this._pointerNdc.x = ((clientX - rect.left) / rect.width) * 2 - 1;
    this._pointerNdc.y = -((clientY - rect.top) / rect.height) * 2 + 1;

    this.raycaster.setFromCamera(this._pointerNdc, this.camera);
    const hits = this.raycaster.intersectObjects(this.pickTargets, false);
    if (hits.length === 0) return null;

    // Prefer planets/moons/Sun over the wide background Asteroid Belt ring if ray passes through both
    const specificHit = hits.find(
      (h) => h.object.userData.celestialId && h.object.userData.celestialId !== 'asteroid-belt',
    );
    const chosen = specificHit ?? hits[0];
    return (chosen.object.userData.celestialId as CelestialObjectId) ?? null;
  }

  private onPointerMove(e: PointerEvent): void {
    if (!this.educationMode || this.disposed) return;

    const now = performance.now();
    if (now - this.lastRaycastMs < 40) return;
    this.lastRaycastMs = now;

    const hitId = this.pickCelestialObject(e.clientX, e.clientY);
    if (hitId) {
      this.lastHoveredId = hitId;
      this.renderer.domElement.style.cursor = 'pointer';
      this.callbacks.onObjectHover?.({ id: hitId, x: e.clientX, y: e.clientY });
    } else if (this.lastHoveredId !== null) {
      this.lastHoveredId = null;
      this.renderer.domElement.style.cursor = '';
      this.callbacks.onObjectHover?.(null);
    }
  }

  private onPointerUp(e: PointerEvent): void {
    if (!this.educationMode || this.disposed) return;
    const dx = e.clientX - this.pointerDownPos.x;
    const dy = e.clientY - this.pointerDownPos.y;
    // Ignore OrbitControls drags; only trigger on crisp clicks/taps
    if (dx * dx + dy * dy > 36) return;

    const hitId = this.pickCelestialObject(e.clientX, e.clientY);
    if (hitId) {
      this.callbacks.onObjectClick?.(hitId);
    }
  }

  private updatePlanetaryPositions(dtSim: number): void {
    // Gentle cosmic drift of the entire solar system so even the Sun glides gracefully in frame
    const driftT = this.simTime * 0.045;
    this.systemGroup.position.set(
      Math.sin(driftT) * 3.8,
      Math.sin(driftT * 0.72) * 1.4,
      Math.cos(driftT * 0.63) * 2.6,
    );

    // Subtle rotation of the Sun itself
    this.sunGroup.rotation.y += dtSim * 0.018;
    this.sunGroup.getWorldPosition(this._sunWorldPos);

    // Rotate asteroid belt slowly
    this.asteroidBeltMesh.rotation.y += dtSim * 0.0085;

    // Update each planet's elliptical orbit, axial spin, moons, and real-time light shaders
    for (let i = 0; i < this.planets.length; i++) {
      const p = this.planets[i];
      p.angle += p.orbitSpeed * dtSim;

      const x = Math.cos(p.angle) * p.orbitA;
      const z = Math.sin(p.angle) * p.orbitB;
      const y = Math.sin(p.angle) * Math.sin(p.inclination) * p.orbitA;
      p.pivot.position.set(x, y, z);

      p.surfaceMesh.rotation.y += p.spinSpeed * dtSim;
      if (p.cloudMesh) {
        p.cloudMesh.rotation.y += p.spinSpeed * 1.18 * dtSim;
      }

      // Orbit moons
      for (let m = 0; m < p.moons.length; m++) {
        const moon = p.moons[m];
        moon.angle += moon.speed * dtSim;
        moon.mesh.position.set(
          Math.cos(moon.angle) * moon.orbitRadius,
          Math.sin(moon.angle) * moon.orbitRadius * moon.inclination,
          Math.sin(moon.angle) * moon.orbitRadius,
        );
        moon.mesh.rotation.y += dtSim * 0.1;
      }
    }

    // Update world matrices once before feeding world coordinates into atmospheric & shadow shaders
    this.systemGroup.updateMatrixWorld(true);
    this.sunGroup.getWorldPosition(this._sunWorldPos);

    for (let i = 0; i < this.planets.length; i++) {
      const p = this.planets[i];
      if (p.atmosphereMaterial) {
        p.atmosphereMaterial.uniforms.uSunPosition.value.copy(this._sunWorldPos);
      }
      if (p.nightMaterial) {
        p.nightMaterial.uniforms.uSunPosition.value.copy(this._sunWorldPos);
      }
      if (p.ringMaterial) {
        p.pivot.getWorldPosition(this._planetWorldPos);
        p.ringMaterial.uniforms.uSunPosition.value.copy(this._sunWorldPos);
        p.ringMaterial.uniforms.uPlanetCenter.value.copy(this._planetWorldPos);
      }
    }
  }

  private updateCameraChoreography(dtReal: number): void {
    const isPlanetPreset = PLANET_ID_SET.has(this.currentPreset);
    const trackedPlanet = isPlanetPreset
      ? this.planets.find((p) => p.id === this.currentPreset)
      : undefined;

    if (this.manualCameraMode) {
      // If user manually inspects a focused planet, carry the camera along its orbital drift
      if (trackedPlanet) {
        trackedPlanet.pivot.getWorldPosition(this._planetWorldPos);
        if (this.hasPrevTrackedPos) {
          this._planetDelta.subVectors(this._planetWorldPos, this._prevTrackedPos);
          this.camera.position.add(this._planetDelta);
          this.controls.target.add(this._planetDelta);
        }
        this._prevTrackedPos.copy(this._planetWorldPos);
        this.hasPrevTrackedPos = true;
      }
      this.controls.update();
      return;
    }

    const t = this.simTime;

    if (trackedPlanet) {
      // Close-up sunlit three-quarter portrait tracking for any of the 8 planets
      trackedPlanet.pivot.getWorldPosition(this._planetWorldPos);
      this._prevTrackedPos.copy(this._planetWorldPos);
      this.hasPrevTrackedPos = true;

      const focus = PLANET_FOCUS_CONFIG[trackedPlanet.id];
      this._toSunDir.subVectors(this._sunWorldPos, this._planetWorldPos).normalize();
      this._sideDir.crossVectors(WORLD_UP, this._toSunDir).normalize();

      // Gentle slow orbiting sway around the planet's sunlit three-quarter hemisphere
      const sway = Math.sin(t * 0.065) * 0.24;
      const cosS = Math.cos(sway);
      const sinS = Math.sin(sway);

      const sunWeight = 0.64 * cosS - 0.74 * sinS;
      const sideWeight = 0.74 * cosS + 0.64 * sinS;
      const elevWeight = focus.elevation + Math.sin(t * 0.048) * 0.06;

      this._desiredCamPos
        .copy(this._planetWorldPos)
        .addScaledVector(this._toSunDir, focus.distance * sunWeight)
        .addScaledVector(this._sideDir, focus.distance * sideWeight)
        .addScaledVector(WORLD_UP, focus.distance * elevWeight);

      this._desiredTarget.copy(this._planetWorldPos);
    } else if (this.currentPreset === 'no-sun') {
      // Outward panoramic angle keeping the Sun strictly behind the camera (>130° out of frame)
      // while viewing the sunlit sweeping outer planets and asteroid belt against deep black space
      const saturn = this.planets.find((p) => p.id === 'saturn');
      if (saturn) {
        saturn.pivot.getWorldPosition(this._planetWorldPos);
        this._outwardDir.subVectors(this._planetWorldPos, this._sunWorldPos);
        this._outwardDir.y = 0;
        if (this._outwardDir.lengthSq() < 0.001) {
          this._outwardDir.set(1, 0, 0.4);
        }
        this._outwardDir.normalize();
      } else {
        this._outwardDir.set(0.9, 0, 0.43).normalize();
      }

      this._sideDir.crossVectors(WORLD_UP, this._outwardDir).normalize();

      // Camera positioned outside inner orbit looking straight outward so Sun stays completely behind camera
      const swaySide = Math.sin(t * 0.032) * 8.5;
      const swayUp = Math.sin(t * 0.025) * 2.8;

      this._desiredCamPos
        .copy(this._sunWorldPos)
        .addScaledVector(this._outwardDir, 15.5)
        .addScaledVector(this._sideDir, swaySide)
        .addScaledVector(WORLD_UP, 15.0 + swayUp);

      this._desiredTarget
        .copy(this._sunWorldPos)
        .addScaledVector(this._outwardDir, 68.0)
        .addScaledVector(this._sideDir, swaySide * 0.35)
        .addScaledVector(WORLD_UP, -1.5);
    } else {
      const cfg =
        this.currentPreset === 'ecliptic'
          ? OVERVIEW_PRESETS.ecliptic
          : OVERVIEW_PRESETS.wide;

      // Very slow, hypnotic weightless Lissajous glide across the solar system
      this._desiredCamPos.set(
        cfg.position.x + Math.sin(t * 0.031) * cfg.driftAmpX,
        cfg.position.y + Math.sin(t * 0.023 + 0.7) * cfg.driftAmpY,
        cfg.position.z + Math.cos(t * 0.027) * cfg.driftAmpZ,
      );
      this._desiredTarget.set(
        cfg.target.x + Math.sin(t * 0.022 + 1.2) * cfg.targetDriftX,
        cfg.target.y + Math.cos(t * 0.019) * cfg.targetDriftY,
        cfg.target.z,
      );
    }

    // Tighter damping when locked onto a fast-moving inner planet (e.g. Mercury at 8x speed)
    const dampLambda = this.transitionActive
      ? 3.2
      : trackedPlanet
        ? Math.max(4.5, this.speedMultiplier * 2.2)
        : 1.45;

    this.camera.position.x = THREE.MathUtils.damp(
      this.camera.position.x,
      this._desiredCamPos.x,
      dampLambda,
      dtReal,
    );
    this.camera.position.y = THREE.MathUtils.damp(
      this.camera.position.y,
      this._desiredCamPos.y,
      dampLambda,
      dtReal,
    );
    this.camera.position.z = THREE.MathUtils.damp(
      this.camera.position.z,
      this._desiredCamPos.z,
      dampLambda,
      dtReal,
    );

    this.controls.target.x = THREE.MathUtils.damp(
      this.controls.target.x,
      this._desiredTarget.x,
      dampLambda,
      dtReal,
    );
    this.controls.target.y = THREE.MathUtils.damp(
      this.controls.target.y,
      this._desiredTarget.y,
      dampLambda,
      dtReal,
    );
    this.controls.target.z = THREE.MathUtils.damp(
      this.controls.target.z,
      this._desiredTarget.z,
      dampLambda,
      dtReal,
    );

    if (
      this.transitionActive &&
      this.camera.position.distanceTo(this._desiredCamPos) < 0.4
    ) {
      this.transitionActive = false;
    }

    this.controls.update();
  }

  private renderFrame(): void {
    // Keep solar corona & optical glow billboards squarely facing the camera
    this.sunCoronaMesh.quaternion.copy(this.camera.quaternion);
    this.sunOuterGlowMesh.quaternion.copy(this.camera.quaternion);

    if (this.isSoftwareGl || !this.composer) {
      this.renderer.render(this.scene, this.camera);
    } else {
      this.composer.render();
    }
  }

  private afterDraw(cb: () => void): void {
    const gl = this.renderer.getContext() as WebGL2RenderingContext;
    if (typeof gl.fenceSync === 'function') {
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (this.disposed) {
          if (sync) gl.deleteSync(sync);
          return;
        }
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          this.frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          this.frameId = window.setTimeout(cb, 80);
        }
      };
      this.frameId = window.setTimeout(poll, 5);
    } else {
      this.frameId = window.setTimeout(cb, 80);
    }
  }

  private tick = (now: number): void => {
    if (this.disposed) return;

    const dtRaw = this.lastTimestamp ? (now - this.lastTimestamp) / 1000 : 1 / 60;
    this.lastTimestamp = now;
    const dtReal = Math.min(Math.max(dtRaw, 0.001), 0.1);

    // Solar plasma and distant star scintillation continue subtly even if orbits are paused
    this.visualTime += dtReal * (this.paused ? 0.2 : 1.0);
    this.sunPhotosphereMat.uniforms.uTime.value = this.visualTime;
    this.sunCoronaMat.uniforms.uTime.value = this.visualTime;
    this.starfieldMat.uniforms.uTime.value = this.visualTime;

    const dtSim = this.paused ? 0 : dtReal * this.speedMultiplier;
    this.simTime += dtSim;

    this.updatePlanetaryPositions(dtSim);
    this.updateCameraChoreography(dtReal);
    this.renderFrame();

    if (this.isSoftwareGl) {
      this.afterDraw(() => this.tick(performance.now()));
    } else {
      this.frameId = requestAnimationFrame(this.tick);
    }
  };

  private startLoop(): void {
    this.stopLoop();
    this.lastTimestamp = performance.now();
    if (this.isSoftwareGl) {
      this.tick(performance.now());
    } else {
      this.frameId = requestAnimationFrame(this.tick);
    }
  }

  private stopLoop(): void {
    if (this.frameId) {
      cancelAnimationFrame(this.frameId);
      clearTimeout(this.frameId);
      this.frameId = 0;
    }
  }

  private handleResize(): void {
    if (this.disposed) return;
    const width = Math.max(this.container.clientWidth, 1);
    const height = Math.max(this.container.clientHeight, 1);
    const pixelRatio = this.isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2);

    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();

    this.renderer.setPixelRatio(pixelRatio);
    this.renderer.setSize(width, height);
    this.starfieldMat.uniforms.uPixelRatio.value = pixelRatio;

    if (this.composer) {
      this.composer.setPixelRatio(pixelRatio);
      this.composer.setSize(width, height);
    }
    if (this.bloomPass) {
      this.bloomPass.resolution.set(width, height);
    }
  }

  public dispose(): void {
    this.disposed = true;
    this.stopLoop();
    this.resizeObserver.disconnect();
    this.controls.dispose();

    const dom = this.renderer.domElement;
    dom.removeEventListener('webglcontextlost', this.handleContextLost);
    dom.removeEventListener('webglcontextrestored', this.handleContextRestored);
    dom.removeEventListener('pointermove', this.handlePointerMove);
    dom.removeEventListener('pointerdown', this.handlePointerDown);
    dom.removeEventListener('pointerup', this.handlePointerUp);
    dom.removeEventListener('pointerleave', this.handlePointerLeave);

    this.disposableGeometries.forEach((g) => g.dispose());
    this.disposableMaterials.forEach((m) => m.dispose());
    this.disposableTextures.forEach((t) => t.dispose());
    this.composer?.dispose();
    this.renderer.dispose();

    if (dom.parentNode === this.container) {
      this.container.removeChild(dom);
    }
  }
}
