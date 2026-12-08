import { useEffect, useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { Float } from "@react-three/drei";
import * as THREE from "three";
import { CyberArmSculpture, PointingArmSculpture } from "./SculptureModels";
import { useSceneStore } from "@/store/sceneStore";

const DEG = Math.PI / 180;

function mapRange(inMin, inMax, value, outMin, outMax) {
  if (inMax === inMin) return outMin;
  return outMin + ((value - inMin) * (outMax - outMin)) / (inMax - inMin);
}

function clamp(min, val, max) {
  return Math.max(min, Math.min(val, max));
}

/**
 * 9-keyframe scroll choreography mirroring lenis.dev's WebGL arm orchestration.
 * Reads scroll position & thresholds directly inside useFrame with zero React re-renders.
 */
export default function SculptureRig({ isHome = true }) {
  const { viewport, scene } = useThree();
  const groupRef = useRef(null);
  const model1Ref = useRef(null);
  const model2Ref = useRef(null);
  const light1Ref = useRef(null);
  const light2Ref = useRef(null);
  const ambientRef = useRef(null);

  const reducedMotion = useSceneStore((s) => s.reducedMotion);

  // Single shared metallic MeshPhysicalMaterial interpolated smoothly between dark & light phases
  const material = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        color: new THREE.Color("#b0b0b0"),
        roughness: 0.36,
        metalness: 0.92,
        clearcoat: 0.35,
        clearcoatRoughness: 0.25,
        side: THREE.DoubleSide,
      }),
    []
  );

  // Procedural dark-studio environment cube texture so high-metalness chrome facets catch natural reflections
  useEffect(() => {
    const size = 64;
    const data = new Uint8Array(size * size * 4);
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const idx = (y * size + x) * 4;
        const v = y / size;
        const rim = Math.pow(Math.sin((x / size) * Math.PI), 2);
        const pinkGlow = v > 0.55 ? 255 * (v - 0.55) * 1.4 : 18;
        data[idx] = Math.min(255, Math.floor(32 + pinkGlow * rim));
        data[idx + 1] = Math.min(255, Math.floor(24 + pinkGlow * 0.55 * rim));
        data[idx + 2] = Math.min(255, Math.floor(28 + pinkGlow * 0.62 * rim));
        data[idx + 3] = 255;
      }
    }
    const tex = new THREE.DataTexture(data, size, size, THREE.RGBAFormat);
    tex.mapping = THREE.EquirectangularReflectionMapping;
    tex.needsUpdate = true;
    scene.environment = tex;

    return () => {
      scene.environment = null;
      tex.dispose();
      material.dispose();
    };
  }, [scene, material]);

  const colorPink = useMemo(() => new THREE.Color("#ff98a2"), []);
  const colorWhite = useMemo(() => new THREE.Color("#efefef"), []);
  const colorGrey = useMemo(() => new THREE.Color("#b0b0b0"), []);

  useFrame(() => {
    const store = useSceneStore.getState();
    const { thresholds, scrollRef, theme } = store;
    const scroll = scrollRef.scroll;

    // Color & lighting target based on active dark/light phase
    const isLight = theme === "light" && isHome;
    const lerpAlpha = store.reducedMotion ? 1.0 : 0.08;

    if (ambientRef.current && light1Ref.current && light2Ref.current) {
      const targetAmbient = isLight ? colorGrey : colorPink;
      const targetLight = isLight ? colorWhite : colorPink;
      const targetMatColor = isLight ? colorWhite : colorGrey;

      ambientRef.current.color.lerp(targetAmbient, lerpAlpha);
      ambientRef.current.intensity += ((isLight ? 0.95 : 0.4) - ambientRef.current.intensity) * lerpAlpha;

      light1Ref.current.color.lerp(targetLight, lerpAlpha);
      light1Ref.current.intensity += ((isLight ? 1.15 : 1.55) - light1Ref.current.intensity) * lerpAlpha;

      light2Ref.current.color.lerp(targetLight, lerpAlpha);
      light2Ref.current.intensity += ((isLight ? 1.0 : 0.85) - light2Ref.current.intensity) * lerpAlpha;

      material.color.lerp(targetMatColor, lerpAlpha);
      material.metalness += ((isLight ? 0.58 : 0.92) - material.metalness) * lerpAlpha;
    }

    if (!groupRef.current || !model1Ref.current || !model2Ref.current) return;

    // On subpages, keep sculpture subtle off-corner or hidden so text stays unobstructed
    if (!isHome) {
      model1Ref.current.visible = false;
      model2Ref.current.visible = false;
      return;
    }

    // 9 exact keyframes matching lenis.dev choreography
    const keyframes = [
      { t: thresholds.top, pos: [0.02, -0.24, 0], scale: 0.062, rot: [0, 90 * DEG, 0], type: 1 },
      { t: thresholds.whyStart, pos: [0.16, -0.08, 0], scale: 0.028, rot: [-45 * DEG, -135 * DEG, -45 * DEG], type: 1 },
      { t: thresholds.whyEnd, pos: [0.16, -0.08, 0], scale: 0.028, rot: [45 * DEG, -315 * DEG, -45 * DEG], type: 1 },
      { t: thresholds.cardsStart, pos: [-0.22, -0.05, 0], scale: 0.03, rot: [-90 * DEG, -405 * DEG, -45 * DEG], type: 1 },
      { t: thresholds.cardsEnd, pos: [-0.88, -0.18, 0], scale: 0.048, rot: [-90 * DEG, -405 * DEG, -45 * DEG], type: 1 },
      { t: thresholds.portalEnd, pos: [-1.45, -0.22, 0], scale: 0.048, rot: [-90 * DEG, -405 * DEG, -45 * DEG], type: 1 },
      { t: thresholds.lightStart, pos: [0.14, -0.58, 0], scale: 0.054, rot: [0, 200 * DEG, -16 * DEG], type: 2 },
      { t: thresholds.manifesto, pos: [0.04, -0.12, 0], scale: 0.046, rot: [0, -14 * DEG, -16 * DEG], type: 2 },
      { t: thresholds.end, pos: [0.22, -0.06, 0], scale: 0.042, rot: [0, -700 * DEG, -16 * DEG], type: 2 },
    ];

    // Reduced-motion stays calmly locked on keyframe 0 (top hero pose)
    const activeScroll = reducedMotion ? 0 : scroll;

    let idx = 0;
    for (let i = 0; i < keyframes.length - 1; i++) {
      if (activeScroll >= keyframes[i].t) {
        idx = i;
      }
    }

    const curr = keyframes[idx];
    const next = keyframes[Math.min(keyframes.length - 1, idx + 1)];
    const progress =
      curr === next || next.t <= curr.t
        ? 0
        : clamp(0, mapRange(curr.t, next.t, activeScroll, 0, 1), 1);

    // Hide during the portal wipe transition between Model 1 and Model 2
    const isTransitioningModel = curr.type !== next.type;

    model1Ref.current.visible = !isTransitioningModel && curr.type === 1;
    model2Ref.current.visible = !isTransitioningModel && curr.type === 2;

    const px = curr.pos[0] + (next.pos[0] - curr.pos[0]) * progress;
    const py = curr.pos[1] + (next.pos[1] - curr.pos[1]) * progress;
    const pz = curr.pos[2] + (next.pos[2] - curr.pos[2]) * progress;

    const sc = curr.scale + (next.scale - curr.scale) * progress;

    const rx = curr.rot[0] + (next.rot[0] - curr.rot[0]) * progress;
    const ry = curr.rot[1] + (next.rot[1] - curr.rot[1]) * progress;
    const rz = curr.rot[2] + (next.rot[2] - curr.rot[2]) * progress;

    const mobileFactor = viewport.width < 800 ? 0.72 : 1;

    groupRef.current.position.set(
      viewport.width * px * mobileFactor,
      viewport.height * py,
      pz
    );
    groupRef.current.scale.setScalar(viewport.height * sc);
    groupRef.current.rotation.set(rx, ry, rz);
  });

  const content = (
    <group ref={groupRef}>
      <group ref={model1Ref}>
        <CyberArmSculpture material={material} />
      </group>
      <group ref={model2Ref} visible={false}>
        <PointingArmSculpture material={material} />
      </group>
    </group>
  );

  return (
    <>
      <ambientLight ref={ambientRef} color="#ff98a2" intensity={0.4} />
      <directionalLight ref={light1Ref} position={[-200, 150, 80]} color="#ff98a2" intensity={1.55} />
      <directionalLight ref={light2Ref} position={[300, -100, 150]} color="#ff98a2" intensity={0.85} />
      <directionalLight position={[0, 120, 400]} color="#ffffff" intensity={0.28} />

      {reducedMotion ? (
        content
      ) : (
        <Float speed={1.4} rotationIntensity={0.35} floatIntensity={0.45}>
          {content}
        </Float>
      )}
    </>
  );
}
