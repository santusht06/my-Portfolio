import { useEffect, useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { useSceneStore } from "@/store/sceneStore";

const VERTEX_SHADER = /* glsl */ `
  uniform float uTime;
  uniform float uScroll;
  uniform vec2 uResolution;
  uniform float uPixelRatio;

  attribute float aSize;
  attribute float aSpeed;
  attribute vec3 aRandom;

  varying float vAlpha;

  // Classic 2D Simplex Noise
  vec3 mod289(vec3 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
  vec2 mod289(vec2 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
  vec3 permute(vec3 x) { return mod289(((x * 34.0) + 1.0) * x); }

  float snoise(vec2 v) {
    const vec4 C = vec4(
      0.211324865405187,
      0.366025403784439,
      -0.577350269189626,
      0.024390243902439
    );
    vec2 i  = floor(v + dot(v, C.yy));
    vec2 x0 = v - i + dot(i, C.xx);
    vec2 i1 = (x0.x > x0.y) ? vec2(1.0, 0.0) : vec2(0.0, 1.0);
    vec4 x12 = x0.xyxy + C.xxzz;
    x12.xy -= i1;
    i = mod289(i);
    vec3 p = permute(permute(i.y + vec3(0.0, i1.y, 1.0)) + i.x + vec3(0.0, i1.x, 1.0));
    vec3 m = max(0.5 - vec3(dot(x0, x0), dot(x12.xy, x12.xy), dot(x12.zw, x12.zw)), 0.0);
    m = m * m;
    m = m * m;
    vec3 x = 2.0 * fract(p * C.www) - 1.0;
    vec3 h = abs(x) - 0.5;
    vec3 ox = floor(x + 0.5);
    vec3 a0 = x - ox;
    m *= 1.79284291400159 - 0.85373472095314 * (a0 * a0 + h * h);
    vec3 g;
    g.x  = a0.x * x0.x + h.x * x0.y;
    g.yz = a0.yz * x12.xz + h.yz * x12.yw;
    return 130.0 * dot(m, g);
  }

  void main() {
    vec3 pos = position;

    float noiseX = snoise(vec2(aRandom.x * 10.0, uTime * aSpeed * 0.25));
    float noiseY = snoise(vec2(aRandom.y * 10.0, uTime * aSpeed * 0.22));
    pos.x += noiseX * 42.0;
    pos.y += noiseY * 32.0;

    // Scroll depth parallax wrapping vertically across viewport height
    float depth = clamp((pos.z + 250.0) / 500.0, 0.15, 1.0);
    float halfH = max(uResolution.y * 0.55, 200.0);
    float spanH = halfH * 2.0;
    pos.y = mod(pos.y + halfH + uScroll * depth * 0.65, spanH) - halfH;

    vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
    gl_Position = projectionMatrix * mvPosition;
    gl_PointSize = aSize * uPixelRatio * (0.65 + depth * 0.65);

    vAlpha = 0.28 + depth * 0.52;
  }
`;

const FRAGMENT_SHADER = /* glsl */ `
  uniform vec3 uColor;
  uniform float uOpacity;
  varying float vAlpha;

  void main() {
    float dist = distance(gl_PointCoord, vec2(0.5));
    if (dist > 0.5) discard;
    float glow = clamp(0.055 / max(dist, 0.01) - 0.11, 0.0, 1.0);
    gl_FragColor = vec4(uColor, glow * vAlpha * uOpacity);
  }
`;

/**
 * Ambient 100-particle Simplex-noise GLSL field synced to scroll depth.
 */
export default function ParticleField({ count = 100 }) {
  const { viewport, gl } = useThree();
  const pointsRef = useRef(null);
  const materialRef = useRef(null);

  const { geometry, uniforms } = useMemo(() => {
    const geo = new THREE.BufferGeometry();
    const positions = new Float32Array(count * 3);
    const sizes = new Float32Array(count);
    const speeds = new Float32Array(count);
    const randoms = new Float32Array(count * 3);

    for (let i = 0; i < count; i++) {
      // Normalized -0.5..0.5, scaled by viewport inside shader / resize
      positions[i * 3] = (Math.random() - 0.5) * 1800;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 1100;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 500;

      sizes[i] = 18 + Math.random() * 26;
      speeds[i] = 0.4 + Math.random() * 0.9;

      randoms[i * 3] = Math.random();
      randoms[i * 3 + 1] = Math.random();
      randoms[i * 3 + 2] = Math.random();
    }

    geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    geo.setAttribute("aSize", new THREE.BufferAttribute(sizes, 1));
    geo.setAttribute("aSpeed", new THREE.BufferAttribute(speeds, 1));
    geo.setAttribute("aRandom", new THREE.BufferAttribute(randoms, 3));

    const uni = {
      uTime: { value: 0 },
      uScroll: { value: 0 },
      uResolution: { value: new THREE.Vector2(1440, 816) },
      uPixelRatio: { value: Math.min(window.devicePixelRatio || 1, 2) },
      uColor: { value: new THREE.Color("#ffcfce") },
      uOpacity: { value: 1.0 },
    };

    return { geometry: geo, uniforms: uni };
  }, [count]);

  useEffect(() => {
    const mat = materialRef.current;
    return () => {
      geometry.dispose();
      mat?.dispose();
    };
  }, [geometry]);

  useFrame((state) => {
    if (!materialRef.current) return;
    const store = useSceneStore.getState();
    const isReduced = store.reducedMotion;
    const isLight = store.theme === "light";

    uniforms.uResolution.value.set(viewport.width, viewport.height);
    uniforms.uPixelRatio.value = gl.getPixelRatio();

    if (!isReduced) {
      uniforms.uTime.value = state.clock.elapsedTime;
      uniforms.uScroll.value = store.scrollRef.scroll;
    }

    // Soften opacity slightly in light phase so #000 typography stays crisp
    const targetOpacity = isLight ? 0.35 : 0.95;
    uniforms.uOpacity.value += (targetOpacity - uniforms.uOpacity.value) * 0.08;
  });

  return (
    <points ref={pointsRef} geometry={geometry} frustumCulled={false}>
      <shaderMaterial
        ref={materialRef}
        vertexShader={VERTEX_SHADER}
        fragmentShader={FRAGMENT_SHADER}
        uniforms={uniforms}
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
}
