import { useEffect, useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { Float } from "@react-three/drei";
import * as THREE from "three";
import { ArmModels } from "./ArmModel";
import { useSceneStore } from "@/store/sceneStore";

const deg = THREE.MathUtils.degToRad;
const lerp = (a, b, t) => a + (b - a) * t;
const clamp01 = (v) => Math.max(0, Math.min(1, v));

/**
 * lenis.dev's arm keyframes, verbatim (MIT, darkroomengineering/lenis @
 * website/components/webgl). One step per threshold, in KEYS order.
 *   position — fraction of viewport width / height from centre
 *   scale    — fraction of viewport height per model unit
 *   type     — 1 = arm.glb (dark sections), 2 = arm2.glb (light sections)
 */
const STEPS = [
  { position: [-0.1, -1.75, 0], scale: 0.045, rotation: [0, Math.PI * 0.5, 0], type: 1 },
  { position: [0.15, -0.4, 0], scale: 0.02, rotation: [deg(-45), deg(-135), deg(-45)], type: 1 },
  { position: [0.15, -0.4, 0], scale: 0.02, rotation: [deg(45), deg(-315), deg(-45)], type: 1 },
  { position: [-0.2, -0.35, 0], scale: 0.02, rotation: [deg(-90), deg(-405), deg(-45)], type: 1 },
  { position: [-1.2, -0.6, 0], scale: 0.05, rotation: [deg(-90), deg(-405), deg(-45)], type: 1 },
  { position: [-1.6, -0.6, 0], scale: 0.05, rotation: [deg(-90), deg(-405), deg(-45)], type: 1 },
  { position: [0.16, -1.38, 0], scale: 0.05, rotation: [0, deg(200), deg(-16)], type: 2 },
  { position: [0, -0.68, 0], scale: 0.04, rotation: [0, deg(-14), deg(-16)], type: 2 },
  { position: [-0.22, -0.61, 0], scale: 0.03, rotation: [0, deg(-(157 + 360)), deg(-16)], type: 2 },
  { position: [0.2, -0.46, 0], scale: 0.03, rotation: [0, deg(-(340 + 360)), deg(-16)], type: 2 },
];

const KEYS = [
  "top",
  "whyStart",
  "whyEnd",
  "cardsStart",
  "cardsEnd",
  "redEnd",
  "lightStart",
  "features",
  "inUse",
  "end",
];

// lenis.dev lighting presets, exactly as the live site sets them (no env map:
// the chrome look is ambient + two directional lights on a metallic surface).
const DARK = {
  ambient: new THREE.Color("#ff98a2"),
  lights: new THREE.Color("#ff98a2"),
  l1: 0.35,
  l2: 0.15,
  mat: new THREE.Color("#b0b0b0"),
  metal: 1,
};
const LIGHT = {
  ambient: new THREE.Color("#b0b0b0"),
  lights: new THREE.Color("#efefef"),
  l1: 1,
  l2: 1,
  mat: new THREE.Color("#efefef"),
  metal: 0.6,
};

export default function SculptureRig({ isHome = true }) {
  const { viewport } = useThree();
  const groupRef = useRef(null);
  const armRef = useRef(null);
  const arm2Ref = useRef(null);
  const ambientRef = useRef(null);
  const light1Ref = useRef(null);
  const light2Ref = useRef(null);
  const reducedMotion = useSceneStore((s) => s.reducedMotion);

  const material = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        color: DARK.mat.clone(),
        metalness: 1,
        roughness: 0.4,
        side: THREE.DoubleSide,
      }),
    []
  );

  useEffect(() => () => material.dispose(), [material]);

  useFrame(() => {
    const { thresholds, scrollRef } = useSceneStore.getState();
    const group = groupRef.current;
    if (!group) return;
    if (!isHome) {
      group.visible = false;
      return;
    }

    const scroll = reducedMotion ? 0 : scrollRef.scroll;
    const ts = KEYS.map((k) => thresholds[k] ?? 0);

    let i = 0;
    for (let n = 0; n < ts.length - 1; n++) if (scroll >= ts[n]) i = n;
    const from = STEPS[i];
    const to = STEPS[Math.min(i + 1, STEPS.length - 1)];
    const span = ts[i + 1] - ts[i];
    const t = to === from || !(span > 0) ? 0 : clamp01((scroll - ts[i]) / span);

    // lenis.dev: hidden while switching models, and lit per model type.
    group.visible = from.type === to.type;
    if (armRef.current) armRef.current.visible = to.type === 1;
    if (arm2Ref.current) arm2Ref.current.visible = to.type === 2;

    const p = to.type === 2 ? LIGHT : DARK;
    const k = 1;
    if (ambientRef.current && light1Ref.current && light2Ref.current) {
      ambientRef.current.color.lerp(p.ambient, k);
      light1Ref.current.color.lerp(p.lights, k);
      light2Ref.current.color.lerp(p.lights, k);
      light1Ref.current.intensity = lerp(light1Ref.current.intensity, p.l1, k);
      light2Ref.current.intensity = lerp(light2Ref.current.intensity, p.l2, k);
      material.color.lerp(p.mat, k);
      material.metalness = lerp(material.metalness, p.metal, k);
    }

    group.position.set(
      viewport.width * lerp(from.position[0], to.position[0], t),
      viewport.height * lerp(from.position[1], to.position[1], t),
      0
    );
    group.scale.setScalar(viewport.height * lerp(from.scale, to.scale, t));
    group.rotation.set(
      lerp(from.rotation[0], to.rotation[0], t),
      lerp(from.rotation[1], to.rotation[1], t),
      lerp(from.rotation[2], to.rotation[2], t)
    );
  });

  const arms = (
    <group ref={groupRef}>
      <ArmModels material={material} armRef={armRef} arm2Ref={arm2Ref} />
    </group>
  );

  return (
    <>
      <ambientLight ref={ambientRef} color="#ff98a2" intensity={1} />
      <directionalLight ref={light1Ref} position={[-200, 150, 50]} color="#ff98a2" intensity={DARK.l1} />
      <directionalLight ref={light2Ref} position={[300, -100, 150]} color="#ff98a2" intensity={DARK.l2} />
      {reducedMotion ? (
        arms
      ) : (
        <Float floatIntensity={1} rotationIntensity={1}>
          {arms}
        </Float>
      )}
    </>
  );
}
