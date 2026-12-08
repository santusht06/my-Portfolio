import { useEffect, useMemo } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { useSceneStore } from "@/store/sceneStore";

/*
 * Dust particles, ported from the open-source lenis.dev website
 * (MIT, darkroomengineering/lenis @ website/components/webgl/particles).
 * Tiny soft specks that drift on simplex noise and parallax with scroll depth.
 */
const VERTEX_SHADER = /* glsl */ `
  vec3 permute(vec3 x) { return mod(((x*34.0)+1.0)*x, 289.0); }

  float snoise(vec2 v){
    const vec4 C = vec4(0.211324865405187, 0.366025403784439,
             -0.577350269189626, 0.024390243902439);
    vec2 i  = floor(v + dot(v, C.yy) );
    vec2 x0 = v -   i + dot(i, C.xx);
    vec2 i1 = (x0.x > x0.y) ? vec2(1.0, 0.0) : vec2(0.0, 1.0);
    vec4 x12 = x0.xyxy + C.xxzz;
    x12.xy -= i1;
    i = mod(i, 289.0);
    vec3 p = permute( permute( i.y + vec3(0.0, i1.y, 1.0 )) + i.x + vec3(0.0, i1.x, 1.0 ));
    vec3 m = max(0.5 - vec3(dot(x0,x0), dot(x12.xy,x12.xy), dot(x12.zw,x12.zw)), 0.0);
    m = m*m; m = m*m;
    vec3 x = 2.0 * fract(p * C.www) - 1.0;
    vec3 h = abs(x) - 0.5;
    vec3 ox = floor(x + 0.5);
    vec3 a0 = x - ox;
    m *= 1.79284291400159 - 0.85373472095314 * ( a0*a0 + h*h );
    vec3 g;
    g.x  = a0.x  * x0.x  + h.x  * x0.y;
    g.yz = a0.yz * x12.xz + h.yz * x12.yw;
    return 130.0 * dot(m, g);
  }

  attribute float size;
  attribute float speed;
  attribute vec3 noise;
  attribute float scale;

  uniform float uTime;
  uniform float uScroll;
  uniform vec2 uResolution;
  uniform float uPixelRatio;

  void main() {
    vec4 modelPosition = modelMatrix * vec4(position, 1.0);

    modelPosition.x += snoise(vec2(noise.x, uTime * speed)) * scale;
    modelPosition.y += snoise(vec2(noise.y, uTime * speed)) * scale;
    modelPosition.z += snoise(vec2(noise.z, uTime * speed)) * scale;

    float depth = (1.0 / - (viewMatrix * modelPosition).z);

    modelPosition.y += uScroll * depth * 100.;
    modelPosition.y = mod(modelPosition.y, uResolution.y) - uResolution.y / 2.;

    vec4 viewPosition = viewMatrix * modelPosition;
    gl_Position = projectionMatrix * viewPosition;
    gl_PointSize = size * 100.;
    gl_PointSize *= (1.0 / - viewPosition.z);
  }
`;

const FRAGMENT_SHADER = /* glsl */ `
  uniform vec3 uColor;
  uniform float uOpacity;

  void main() {
    float distanceToCenter = distance(gl_PointCoord, vec2(0.5));
    float strength = 0.05 / distanceToCenter - 0.1;
    gl_FragColor = vec4(uColor, strength * uOpacity);
  }
`;

const rand = (n) => (Math.random() - 0.5) * n;

export default function ParticleField({ count = 100, depth = 500, scale = 500, size = 150 }) {
  const { viewport } = useThree();

  const { geometry, uniforms } = useMemo(() => {
    const geo = new THREE.BufferGeometry();
    const positions = new Float32Array(count * 3);
    const noise = new Float32Array(count * 3);
    const sizes = new Float32Array(count);
    const speeds = new Float32Array(count);
    const scales = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      // x/y are spread over a unit square, stretched to the viewport by the mesh scale
      positions[i * 3] = rand(1);
      positions[i * 3 + 1] = rand(1);
      positions[i * 3 + 2] = rand(depth);
      noise[i * 3] = Math.random() * 100;
      noise[i * 3 + 1] = Math.random() * 100;
      noise[i * 3 + 2] = Math.random() * 100;
      sizes[i] = Math.random() * size;
      speeds[i] = Math.random() * 0.2;
      scales[i] = Math.random() * (scale / 5);
    }
    geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    geo.setAttribute("noise", new THREE.BufferAttribute(noise, 3));
    geo.setAttribute("size", new THREE.BufferAttribute(sizes, 1));
    geo.setAttribute("speed", new THREE.BufferAttribute(speeds, 1));
    geo.setAttribute("scale", new THREE.BufferAttribute(scales, 1));

    return {
      geometry: geo,
      uniforms: {
        uTime: { value: 0 },
        uScroll: { value: 0 },
        uResolution: { value: new THREE.Vector2(1, 1) },
        uPixelRatio: { value: 1 },
        uColor: { value: new THREE.Color("rgb(255, 207, 206)") },
        uOpacity: { value: 1 },
      },
    };
  }, [count, depth, scale, size]);

  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: VERTEX_SHADER,
        fragmentShader: FRAGMENT_SHADER,
        uniforms,
        transparent: true,
        depthWrite: false,
      }),
    [uniforms]
  );

  useEffect(
    () => () => {
      geometry.dispose();
      material.dispose();
    },
    [geometry, material]
  );

  useFrame((state) => {
    const store = useSceneStore.getState();
    uniforms.uResolution.value.set(viewport.width, viewport.height);
    if (!store.reducedMotion) {
      uniforms.uTime.value = state.clock.elapsedTime;
      uniforms.uScroll.value = store.scrollRef.scroll;
    }
  });

  return (
    <points
      geometry={geometry}
      material={material}
      scale={[viewport.width, viewport.height, 1]}
      frustumCulled={false}
    />
  );
}
