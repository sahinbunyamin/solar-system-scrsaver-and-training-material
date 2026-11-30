import * as THREE from 'three';

/**
 * Shared GLSL 3D Simplex-like value noise and FBM chunk for real-time solar plasma
 * and deep-space nebula dust rendering.
 */
const GLSL_NOISE_3D = /* glsl */ `
float hash31(vec3 p) {
  p = fract(p * 0.1031);
  p += dot(p, p.yzx + 33.33);
  return fract((p.x + p.y) * p.z);
}

float vnoise3(vec3 x) {
  vec3 i = floor(x);
  vec3 f = fract(x);
  f = f * f * (3.0 - 2.0 * f);

  float n000 = hash31(i + vec3(0.0, 0.0, 0.0));
  float n100 = hash31(i + vec3(1.0, 0.0, 0.0));
  float n010 = hash31(i + vec3(0.0, 1.0, 0.0));
  float n110 = hash31(i + vec3(1.0, 1.0, 0.0));
  float n001 = hash31(i + vec3(0.0, 0.0, 1.0));
  float n101 = hash31(i + vec3(1.0, 0.0, 1.0));
  float n011 = hash31(i + vec3(0.0, 1.0, 1.0));
  float n111 = hash31(i + vec3(1.0, 1.0, 1.0));

  float nx00 = mix(n000, n100, f.x);
  float nx10 = mix(n010, n110, f.x);
  float nx01 = mix(n001, n101, f.x);
  float nx11 = mix(n011, n111, f.x);

  float nxy0 = mix(nx00, nx10, f.y);
  float nxy1 = mix(nx01, nx11, f.y);

  return mix(nxy0, nxy1, f.z);
}

float fbm3(vec3 p) {
  float value = 0.0;
  float amp = 0.5;
  for (int i = 0; i < 5; i++) {
    value += amp * vnoise3(p);
    p = p * 2.07 + vec3(13.1, 7.7, 19.3);
    amp *= 0.5;
  }
  return value;
}
`;

/**
 * Animated solar photosphere with lively boiling convection granules, swirling orange
 * magma filaments, sunspots, and adjustable brightness potentiometer (uBrightness).
 */
export function createSunPhotosphereMaterial(): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uBrightness: { value: 0.45 },
    },
    vertexShader: /* glsl */ `
      varying vec3 vNormalObj;
      varying vec3 vWorldPos;
      varying vec3 vWorldNormal;

      void main() {
        vNormalObj = normalize(position);
        vec4 worldPos = modelMatrix * vec4(position, 1.0);
        vWorldPos = worldPos.xyz;
        vWorldNormal = normalize(mat3(modelMatrix) * normal);
        gl_Position = projectionMatrix * viewMatrix * worldPos;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uTime;
      uniform float uBrightness;
      varying vec3 vNormalObj;
      varying vec3 vWorldPos;
      varying vec3 vWorldNormal;

      ${GLSL_NOISE_3D}

      void main() {
        vec3 p = vNormalObj * 4.6;
        // Lively, visibly simmering ("kımıl kımıl") solar convection currents
        float t = uTime * 0.16;

        // Counter-flowing domain-warped boiling cells
        float q = fbm3(p + vec3(t * 0.7, -t * 0.55, t * 0.45));
        float r = fbm3(p * 1.85 + vec3(q * 2.1 - t * 0.35, -q * 1.6 + t * 0.4, t * 0.65));
        float fineCells = fbm3(p * 5.8 + vec3(r * 1.4 + t * 0.55, -r * 1.1, -t * 0.48));
        float ridge = 1.0 - abs(fineCells * 2.0 - 1.0);

        // Dark convective sunspots & cooler magnetic lanes
        float spotField = fbm3(vNormalObj * 2.9 + vec3(t * 0.08, 0.0, -t * 0.07));
        float sunspots = smoothstep(0.26, 0.38, spotField);

        // Limb darkening so the Sun reads as a lush 3D turbulent sphere
        vec3 viewDir = normalize(cameraPosition - vWorldPos);
        float ndotv = max(dot(normalize(vWorldNormal), viewDir), 0.0);
        float limb = pow(ndotv, 0.58);

        float plasma = clamp(r * 0.58 + fineCells * 0.30 + ridge * 0.24, 0.0, 1.0);
        plasma *= mix(0.32, 1.0, sunspots);

        // Rich eye-friendly molten-orange palette (low/mid) -> hot white-gold at high potentiometer values
        vec3 deepCrimson = vec3(0.42, 0.07, 0.01);
        vec3 burntOrange = vec3(0.92, 0.27, 0.03);
        vec3 vibrantAmber = vec3(1.18, 0.56, 0.10);
        vec3 warmGold = vec3(1.42, 0.92, 0.34);
        vec3 whiteHot = vec3(2.05, 1.82, 1.35);

        vec3 col = mix(deepCrimson, burntOrange, smoothstep(0.14, 0.44, plasma));
        col = mix(col, vibrantAmber, smoothstep(0.40, 0.72, plasma));
        col = mix(col, warmGold, smoothstep(0.68, 0.94, plasma * (0.62 + 0.38 * limb)));

        // Only push into blinding white-hot when user cranks brightness high (> 0.65)
        float hotBlend = smoothstep(0.60, 1.35, uBrightness);
        col = mix(col, whiteHot, hotBlend * smoothstep(0.45, 0.95, plasma * limb) * 0.85);

        // Subtle animated fiery chromosphere rim
        float rimFlare = pow(1.0 - ndotv, 2.8) * (0.55 + 0.45 * q);
        float luminanceScale = mix(0.42, 1.55, clamp(uBrightness, 0.1, 1.5) / 1.5);
        col = col * (0.46 + 0.58 * limb) * luminanceScale + vec3(1.05, 0.34, 0.05) * rimFlare * (0.35 + uBrightness * 0.45);

        gl_FragColor = vec4(col, 1.0);
      }
    `,
  });
}

/**
 * Volumetric solar corona billboard with animated plasma streamers, soft optical
 * glow, and potentiometer-controlled intensity so nearby planets stay crisp and visible.
 */
export function createSolarCoronaBillboardMaterial(): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uBrightness: { value: 0.45 },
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
      uniform float uTime;
      uniform float uBrightness;
      varying vec2 vUv;

      float hash21(vec2 p) {
        p = fract(p * vec2(123.34, 456.21));
        p += dot(p, p + 45.32);
        return fract(p.x * p.y);
      }

      float noise2(vec2 p) {
        vec2 i = floor(p);
        vec2 f = fract(p);
        f = f * f * (3.0 - 2.0 * f);
        float a = hash21(i);
        float b = hash21(i + vec2(1.0, 0.0));
        float c = hash21(i + vec2(0.0, 1.0));
        float d = hash21(i + vec2(1.0, 1.0));
        return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
      }

      void main() {
        vec2 uv = (vUv - 0.5) * 2.0;
        float dist = length(uv);
        if (dist > 1.0) discard;

        float angle = atan(uv.y, uv.x);
        float t = uTime * 0.08;

        // Multi-scale lively radial solar corona streamers
        float rayA = noise2(vec2(cos(angle) * 4.2 + t, sin(angle) * 4.2 - t));
        float rayB = noise2(vec2(cos(angle) * 9.5 - t * 1.4, sin(angle) * 9.5 + t * 1.2));
        float rays = 0.62 + 0.38 * (rayA * 0.6 + rayB * 0.4);

        // Tighter, restrained optical falloff so Mercury & Venus are never washed out
        float innerGlow = exp(-dist * 7.2) * 0.95;
        float midCorona = pow(max(0.0, 1.0 - dist), 3.8) * 0.42 * rays;
        float outerScatter = pow(max(0.0, 1.0 - dist), 6.4) * 0.16;

        // Very subtle anamorphic streak that scales up only at higher brightness
        float streakY = exp(-abs(uv.y) * 52.0);
        float streakX = exp(-abs(uv.x) * 2.6) * (1.0 - smoothstep(0.7, 1.0, abs(uv.x)));
        float anamorphic = streakY * streakX * 0.18 * smoothstep(0.25, 1.2, uBrightness);

        float edgeMask = 1.0 - smoothstep(0.65, 1.0, dist);

        // Warm tangerine-amber corona at low/default brightness, brighter gold at high brightness
        float hotMix = smoothstep(0.55, 1.4, uBrightness);
        vec3 innerCol = mix(vec3(1.0, 0.54, 0.16), vec3(1.0, 0.90, 0.68), hotMix);
        vec3 midCol = mix(vec3(0.95, 0.36, 0.08), vec3(1.0, 0.58, 0.18), hotMix);
        vec3 outerCol = vec3(0.82, 0.28, 0.07);
        vec3 streakCol = mix(vec3(1.0, 0.60, 0.25), vec3(1.0, 0.85, 0.62), hotMix);

        float intensity = 0.22 + uBrightness * 0.82;
        vec3 color = (
          innerCol * innerGlow +
          midCol * midCorona +
          outerCol * outerScatter +
          streakCol * anamorphic
        ) * edgeMask * intensity;

        float alpha = clamp((innerGlow + midCorona + outerScatter + anamorphic) * edgeMask * intensity, 0.0, 1.0);
        gl_FragColor = vec4(color, alpha);
      }
    `,
  });
}

/**
 * Physically-inspired Rayleigh atmospheric limb scattering shell.
 * Illuminates ONLY the sun-facing hemisphere and grazing terminator so the
 * night hemisphere remains realistically dark in space shadow.
 */
export function createAtmosphereMaterial(
  colorHex: number,
  intensity = 0.9,
  power = 3.4,
): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: {
      uSunPosition: { value: new THREE.Vector3(0, 0, 0) },
      uColor: { value: new THREE.Color(colorHex) },
      uIntensity: { value: intensity },
      uPower: { value: power },
    },
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.FrontSide,
    vertexShader: /* glsl */ `
      varying vec3 vWorldNormal;
      varying vec3 vWorldPos;

      void main() {
        vec4 worldPos = modelMatrix * vec4(position, 1.0);
        vWorldPos = worldPos.xyz;
        vWorldNormal = normalize(mat3(modelMatrix) * normal);
        gl_Position = projectionMatrix * viewMatrix * worldPos;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform vec3 uSunPosition;
      uniform vec3 uColor;
      uniform float uIntensity;
      uniform float uPower;

      varying vec3 vWorldNormal;
      varying vec3 vWorldPos;

      void main() {
        vec3 normal = normalize(vWorldNormal);
        vec3 viewDir = normalize(cameraPosition - vWorldPos);
        vec3 sunDir = normalize(uSunPosition - vWorldPos);

        // Fresnel grazing limb thickness
        float fresnel = pow(1.0 - max(dot(normal, viewDir), 0.0), uPower);

        // Sunlit hemisphere mask with soft atmospheric twilight wrap around the terminator
        float sunFacing = smoothstep(-0.22, 0.55, dot(normal, sunDir));

        // Subtle warm sunset scattering right at the twilight terminator
        float terminator = smoothstep(-0.2, 0.08, dot(normal, sunDir)) *
                           (1.0 - smoothstep(0.08, 0.36, dot(normal, sunDir)));
        vec3 finalCol = mix(uColor, uColor * vec3(1.18, 0.85, 0.68), terminator * 0.45);

        float alpha = fresnel * sunFacing * uIntensity;
        gl_FragColor = vec4(finalCol * alpha, alpha);
      }
    `,
  });
}

/**
 * Earth night-side city lights shell: smoothly fades in ONLY on the dark hemisphere
 * facing away from the Sun, creating realistic orbital twilight illumination.
 */
export function createNightLightsMaterial(nightMap: THREE.Texture): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: {
      uNightMap: { value: nightMap },
      uSunPosition: { value: new THREE.Vector3(0, 0, 0) },
    },
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      varying vec3 vWorldNormal;
      varying vec3 vWorldPos;

      void main() {
        vUv = uv;
        vec4 worldPos = modelMatrix * vec4(position, 1.0);
        vWorldPos = worldPos.xyz;
        vWorldNormal = normalize(mat3(modelMatrix) * normal);
        gl_Position = projectionMatrix * viewMatrix * worldPos;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform sampler2D uNightMap;
      uniform vec3 uSunPosition;

      varying vec2 vUv;
      varying vec3 vWorldNormal;
      varying vec3 vWorldPos;

      void main() {
        vec3 normal = normalize(vWorldNormal);
        vec3 sunDir = normalize(uSunPosition - vWorldPos);

        // Only visible on night side (dot < 0.02)
        float nightMask = smoothstep(0.06, -0.22, dot(normal, sunDir));
        vec3 lights = texture2D(uNightMap, vUv).rgb * nightMask * 1.15;
        float alpha = max(lights.r, max(lights.g, lights.b));

        gl_FragColor = vec4(lights, alpha);
      }
    `,
  });
}

/**
 * Analytical planetary ring shader (Saturn & Uranus) with realistic concentric
 * Cassini/Encke gaps, ice-particle light scattering, and REAL-TIME analytical
 * ray-sphere shadow casting from the parent planet onto its own rings.
 */
export function createPlanetaryRingMaterial(options: {
  innerRadius: number;
  outerRadius: number;
  planetRadius: number;
  isUranus?: boolean;
}): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: {
      uSunPosition: { value: new THREE.Vector3(0, 0, 0) },
      uPlanetCenter: { value: new THREE.Vector3(0, 0, 0) },
      uPlanetRadius: { value: options.planetRadius },
      uInnerRadius: { value: options.innerRadius },
      uOuterRadius: { value: options.outerRadius },
      uIsUranus: { value: options.isUranus ? 1.0 : 0.0 },
    },
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    vertexShader: /* glsl */ `
      varying vec3 vLocalPos;
      varying vec3 vWorldPos;

      void main() {
        vLocalPos = position;
        vec4 worldPos = modelMatrix * vec4(position, 1.0);
        vWorldPos = worldPos.xyz;
        gl_Position = projectionMatrix * viewMatrix * worldPos;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform vec3 uSunPosition;
      uniform vec3 uPlanetCenter;
      uniform float uPlanetRadius;
      uniform float uInnerRadius;
      uniform float uOuterRadius;
      uniform float uIsUranus;

      varying vec3 vLocalPos;
      varying vec3 vWorldPos;

      void main() {
        float dist = length(vLocalPos.xy);
        float t = (dist - uInnerRadius) / (uOuterRadius - uInnerRadius);
        if (t < 0.0 || t > 1.0) discard;

        float density = 0.0;
        vec3 ringColor = vec3(0.86, 0.78, 0.64);

        if (uIsUranus > 0.5) {
          // Delicate, icy narrow rings of Uranus
          float r1 = exp(-pow((t - 0.25) * 18.0, 2.0)) * 0.28;
          float r2 = exp(-pow((t - 0.58) * 24.0, 2.0)) * 0.36;
          float r3 = exp(-pow((t - 0.85) * 32.0, 2.0)) * 0.52;
          density = (r1 + r2 + r3) * 0.45;
          ringColor = vec3(0.68, 0.86, 0.92);
        } else {
          // Saturn C, B, Cassini Division, A, Encke Gap, F rings
          float cRing = smoothstep(0.0, 0.05, t) * (1.0 - smoothstep(0.20, 0.23, t)) * 0.24;
          float bRing = smoothstep(0.21, 0.24, t) * (1.0 - smoothstep(0.57, 0.59, t)) * 0.92;
          float aRing = smoothstep(0.64, 0.66, t) * (1.0 - smoothstep(0.92, 0.94, t)) * 0.66;
          float fRing = exp(-pow((t - 0.975) * 95.0, 2.0)) * 0.38;

          // Encke gap inside A ring
          float enckeGap = 1.0 - exp(-pow((t - 0.855) * 95.0, 2.0)) * 0.88;
          aRing *= enckeGap;

          // High-frequency radial ringlet structure
          float ringlets =
            0.76 +
            0.14 * sin(t * 145.0) +
            0.07 * sin(t * 360.0 + 1.2) +
            0.05 * cos(t * 620.0);

          density = (cRing + bRing + aRing + fRing) * ringlets;

          vec3 cColor = vec3(0.58, 0.52, 0.46);
          vec3 bColor = vec3(0.95, 0.86, 0.70);
          vec3 aColor = vec3(0.79, 0.74, 0.64);

          ringColor = mix(cColor, bColor, smoothstep(0.18, 0.28, t));
          ringColor = mix(ringColor, aColor, smoothstep(0.58, 0.68, t));
          ringColor *= (0.9 + 0.14 * sin(t * 95.0));
        }

        // Analytical ray-sphere intersection: check if the planet casts a shadow on this ring point
        vec3 toSun = normalize(uSunPosition - vWorldPos);
        vec3 oc = vWorldPos - uPlanetCenter;
        float bProj = dot(oc, toSun);
        float shadow = 1.0;

        // If planet center lies in the direction of the Sun (bProj < 0)
        if (bProj < 0.0) {
          vec3 closest = oc - toSun * bProj;
          float perpDist = length(closest);
          // Soft penumbra edge across planet silhouette
          shadow = smoothstep(uPlanetRadius * 0.955, uPlanetRadius * 1.035, perpDist);
        }

        // Subtle phase scattering so backlit rings gently catch solar luminance
        vec3 viewDir = normalize(cameraPosition - vWorldPos);
        float phase = 0.72 + 0.35 * pow(max(dot(-toSun, viewDir), 0.0), 2.5);

        vec3 litColor = ringColor * phase * mix(0.055, 1.08, shadow);
        float alpha = clamp(density, 0.0, 0.94);

        gl_FragColor = vec4(litColor, alpha);
      }
    `,
  });
}

/**
 * Multi-temperature realistic starfield shader (Airy disc falloff + gentle scintillation).
 */
export function createStarfieldMaterial(): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uPixelRatio: { value: 1 },
    },
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    vertexShader: /* glsl */ `
      attribute float aSize;
      attribute float aPhase;
      attribute vec3 aColor;

      uniform float uTime;
      uniform float uPixelRatio;

      varying vec3 vColor;
      varying float vAlpha;

      void main() {
        vColor = aColor;
        // Very slow, subtle scintillation so the space feels alive yet serene
        float twinkle = 0.84 + 0.16 * sin(uTime * 0.65 + aPhase);
        vAlpha = twinkle;

        vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
        gl_PointSize = clamp(aSize * uPixelRatio * (340.0 / max(-mvPosition.z, 1.0)), 1.0, 5.2);
        gl_Position = projectionMatrix * mvPosition;
      }
    `,
    fragmentShader: /* glsl */ `
      varying vec3 vColor;
      varying float vAlpha;

      void main() {
        vec2 c = gl_PointCoord - 0.5;
        float d = length(c) * 2.0;
        if (d > 1.0) discard;

        // Sharp bright star core with delicate optical halo
        float core = exp(-d * d * 7.5);
        float halo = pow(1.0 - d, 2.8) * 0.32;
        float strength = (core + halo) * vAlpha;

        gl_FragColor = vec4(vColor * strength, strength);
      }
    `,
  });
}

/**
 * Ultra-subtle, deep-black space sky dome with a realistic dusty Milky Way
 * galactic band so the background stays pure deep black while having natural cosmic depth.
 */
export function createDeepSpaceDomeMaterial(): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    vertexShader: /* glsl */ `
      varying vec3 vDir;
      void main() {
        vDir = normalize(position);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      varying vec3 vDir;

      ${GLSL_NOISE_3D}

      void main() {
        // Tilt the galactic plane ~34° relative to the ecliptic
        vec3 d = normalize(vDir);
        float galLat = d.y * 0.82 - d.x * 0.42 + d.z * 0.38;

        // Narrow, very faint Milky Way star-cloud band
        float band = exp(-galLat * galLat * 18.0);
        float cloud = fbm3(d * 5.2 + vec3(1.7, -0.9, 2.3));
        float dustLane = smoothstep(0.38, 0.66, fbm3(d * 9.5 + vec3(4.1, 2.2, -3.5)));

        // Keep zenith/nadir pure obsidian black (#000002), galactic band very restrained
        vec3 baseBlack = vec3(0.001, 0.0015, 0.003);
        vec3 dustBlue = vec3(0.022, 0.030, 0.048);
        vec3 warmCore = vec3(0.042, 0.034, 0.026);

        float coreGlow = smoothstep(0.2, 0.95, d.z * 0.6 - d.x * 0.8) * band;
        vec3 milky = mix(dustBlue, warmCore, coreGlow * 0.75) * band * cloud * (1.0 - dustLane * 0.55);

        gl_FragColor = vec4(baseBlack + milky, 1.0);
      }
    `,
  });
}
