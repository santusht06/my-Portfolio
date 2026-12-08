import { useEffect, useMemo } from "react";
import * as THREE from "three";

/**
 * Helper to build smooth tapered organic/mechanical limbs via TubeGeometry along a CatmullRomCurve3
 */
function buildTaperedLimb(points, radii, tubularSegments = 28, radialSegments = 16) {
  const curve = new THREE.CatmullRomCurve3(points);
  const frames = curve.computeFrenetFrames(tubularSegments, false);

  const positions = [];
  const normals = [];
  const uvs = [];
  const indices = [];

  for (let i = 0; i <= tubularSegments; i++) {
    const t = i / tubularSegments;
    const p = curve.getPointAt(t);
    const N = frames.normals[i];
    const B = frames.binormals[i];

    // Interpolate radius across key control radii
    const rIdx = t * (radii.length - 1);
    const i0 = Math.floor(rIdx);
    const i1 = Math.min(radii.length - 1, i0 + 1);
    const frac = rIdx - i0;
    const r = radii[i0] * (1 - frac) + radii[i1] * frac;

    for (let j = 0; j <= radialSegments; j++) {
      const v = (j / radialSegments) * Math.PI * 2;
      const sin = Math.sin(v);
      const cos = -Math.cos(v);

      const nx = cos * N.x + sin * B.x;
      const ny = cos * N.y + sin * B.y;
      const nz = cos * N.z + sin * B.z;

      positions.push(p.x + r * nx, p.y + r * ny, p.z + r * nz);
      normals.push(nx, ny, nz);
      uvs.push(j / radialSegments, t);
    }
  }

  for (let i = 0; i < tubularSegments; i++) {
    for (let j = 0; j < radialSegments; j++) {
      const a = i * (radialSegments + 1) + j;
      const b = (i + 1) * (radialSegments + 1) + j;
      const c = (i + 1) * (radialSegments + 1) + (j + 1);
      const d = i * (radialSegments + 1) + (j + 1);
      indices.push(a, b, d);
      indices.push(b, c, d);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute("normal", new THREE.Float32BufferAttribute(normals, 3));
  geo.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  return geo;
}

/**
 * Sculpture 1 (Dark Phase): Articulated Cybernetic Arm & Open Sculpted Hand.
 * Normalized in local space to ~13 units tall so viewport.height * s matches Lenis keyframes.
 */
export function CyberArmSculpture({ material }) {
  const parts = useMemo(() => {
    // 1. Sculpted anatomical/cybernetic forearm LatheGeometry
    const forearmProfile = [
      new THREE.Vector2(0.01, -6.4),
      new THREE.Vector2(1.45, -6.2),
      new THREE.Vector2(1.52, -5.0),
      new THREE.Vector2(1.38, -3.5),
      new THREE.Vector2(1.12, -1.8),
      new THREE.Vector2(0.95, -0.8),
      new THREE.Vector2(1.05, -0.3),
      new THREE.Vector2(0.01, -0.2),
    ];
    const forearmGeo = new THREE.LatheGeometry(forearmProfile, 36);

    // 2. Machined wrist servo rings & forearm armor collars
    const ringThickGeo = new THREE.TorusGeometry(1.12, 0.11, 16, 48);
    const ringMidGeo = new THREE.TorusGeometry(1.36, 0.08, 14, 48);
    const ringBaseGeo = new THREE.TorusGeometry(1.54, 0.09, 14, 48);

    // 3. Sculpted beveled palm core
    const palmShape = new THREE.Shape();
    palmShape.moveTo(-1.15, -0.2);
    palmShape.quadraticCurveTo(-1.42, 1.1, -1.22, 2.35);
    palmShape.quadraticCurveTo(0, 2.75, 1.24, 2.25);
    palmShape.quadraticCurveTo(1.42, 1.0, 1.05, -0.2);
    palmShape.closePath();

    const palmGeo = new THREE.ExtrudeGeometry(palmShape, {
      depth: 0.72,
      bevelEnabled: true,
      bevelSegments: 5,
      steps: 2,
      bevelSize: 0.24,
      bevelThickness: 0.26,
    });
    palmGeo.translate(0, 0, -0.36);

    // 4. Five articulated fingers with organic curvature & joint spheres
    const indexGeo = buildTaperedLimb(
      [
        new THREE.Vector3(-0.92, 2.2, 0.0),
        new THREE.Vector3(-1.02, 3.6, 0.16),
        new THREE.Vector3(-1.06, 4.9, 0.28),
        new THREE.Vector3(-1.02, 5.95, 0.22),
      ],
      [0.34, 0.3, 0.26, 0.18]
    );

    const middleGeo = buildTaperedLimb(
      [
        new THREE.Vector3(-0.3, 2.4, 0.02),
        new THREE.Vector3(-0.32, 3.95, 0.14),
        new THREE.Vector3(-0.3, 5.35, 0.22),
        new THREE.Vector3(-0.26, 6.45, 0.12),
      ],
      [0.35, 0.31, 0.27, 0.18]
    );

    const ringFingerGeo = buildTaperedLimb(
      [
        new THREE.Vector3(0.35, 2.32, 0.0),
        new THREE.Vector3(0.42, 3.75, 0.2),
        new THREE.Vector3(0.46, 5.05, 0.35),
        new THREE.Vector3(0.45, 6.0, 0.28),
      ],
      [0.33, 0.29, 0.25, 0.17]
    );

    const pinkyGeo = buildTaperedLimb(
      [
        new THREE.Vector3(0.95, 2.05, -0.04),
        new THREE.Vector3(1.12, 3.2, 0.22),
        new THREE.Vector3(1.22, 4.18, 0.42),
        new THREE.Vector3(1.22, 4.95, 0.44),
      ],
      [0.29, 0.25, 0.21, 0.15]
    );

    const thumbGeo = buildTaperedLimb(
      [
        new THREE.Vector3(-1.12, 0.45, 0.22),
        new THREE.Vector3(-1.82, 1.35, 0.56),
        new THREE.Vector3(-2.12, 2.38, 0.78),
        new THREE.Vector3(-2.05, 3.15, 0.76),
      ],
      [0.44, 0.36, 0.3, 0.2]
    );

    const jointGeo = new THREE.SphereGeometry(0.28, 18, 18);
    const spineGeo = new THREE.CylinderGeometry(0.14, 0.22, 4.8, 16);

    return {
      forearmGeo,
      ringThickGeo,
      ringMidGeo,
      ringBaseGeo,
      palmGeo,
      indexGeo,
      middleGeo,
      ringFingerGeo,
      pinkyGeo,
      thumbGeo,
      jointGeo,
      spineGeo,
    };
  }, []);

  useEffect(() => {
    return () => {
      Object.values(parts).forEach((g) => g.dispose());
    };
  }, [parts]);

  return (
    <group>
      <mesh geometry={parts.forearmGeo} material={material} />
      <mesh geometry={parts.ringThickGeo} material={material} position={[0, -0.6, 0]} rotation={[Math.PI / 2, 0, 0]} />
      <mesh geometry={parts.ringMidGeo} material={material} position={[0, -2.9, 0]} rotation={[Math.PI / 2, 0, 0]} />
      <mesh geometry={parts.ringBaseGeo} material={material} position={[0, -4.9, 0]} rotation={[Math.PI / 2, 0, 0]} />
      <mesh geometry={parts.spineGeo} material={material} position={[0, -3.1, -0.78]} />

      <mesh geometry={parts.palmGeo} material={material} />
      <mesh geometry={parts.indexGeo} material={material} />
      <mesh geometry={parts.middleGeo} material={material} />
      <mesh geometry={parts.ringFingerGeo} material={material} />
      <mesh geometry={parts.pinkyGeo} material={material} />
      <mesh geometry={parts.thumbGeo} material={material} />

      {/* Mechanical knuckle spheres */}
      <mesh geometry={parts.jointGeo} material={material} position={[-0.94, 2.25, 0.02]} />
      <mesh geometry={parts.jointGeo} material={material} position={[-0.31, 2.42, 0.04]} />
      <mesh geometry={parts.jointGeo} material={material} position={[0.36, 2.34, 0.02]} />
      <mesh geometry={parts.jointGeo} material={material} position={[0.96, 2.08, -0.02]} scale={0.88} />
      <mesh geometry={parts.jointGeo} material={material} position={[-1.15, 0.55, 0.26]} scale={1.1} />
    </group>
  );
}

/**
 * Sculpture 2 (Light Phase): Pointing Index Cybernetic Hand + Orbital Precision Gimbal.
 * Mirrors Lenis's arm2.glb upward-pointing index finger pose behind Manifesto & Diagonal Cards.
 */
export function PointingArmSculpture({ material }) {
  const parts = useMemo(() => {
    const forearmProfile = [
      new THREE.Vector2(0.01, -6.5),
      new THREE.Vector2(1.48, -6.2),
      new THREE.Vector2(1.5, -4.6),
      new THREE.Vector2(1.26, -2.5),
      new THREE.Vector2(0.96, -0.7),
      new THREE.Vector2(1.04, -0.25),
      new THREE.Vector2(0.01, -0.15),
    ];
    const forearmGeo = new THREE.LatheGeometry(forearmProfile, 36);

    const palmShape = new THREE.Shape();
    palmShape.moveTo(-1.1, -0.2);
    palmShape.quadraticCurveTo(-1.35, 1.0, -1.12, 2.18);
    palmShape.quadraticCurveTo(0, 2.48, 1.15, 2.05);
    palmShape.quadraticCurveTo(1.32, 0.9, 1.0, -0.2);
    palmShape.closePath();

    const palmGeo = new THREE.ExtrudeGeometry(palmShape, {
      depth: 0.78,
      bevelEnabled: true,
      bevelSegments: 5,
      steps: 2,
      bevelSize: 0.25,
      bevelThickness: 0.28,
    });
    palmGeo.translate(0, 0, -0.39);

    // Tall straight pointing index finger
    const indexGeo = buildTaperedLimb(
      [
        new THREE.Vector3(-0.76, 2.12, 0.0),
        new THREE.Vector3(-0.74, 3.8, 0.04),
        new THREE.Vector3(-0.7, 5.4, 0.05),
        new THREE.Vector3(-0.68, 6.75, 0.02),
      ],
      [0.35, 0.31, 0.26, 0.17]
    );

    // Curled closed fingers (middle, ring, pinky) & tucked thumb
    const middleCurledGeo = buildTaperedLimb(
      [
        new THREE.Vector3(-0.18, 2.15, 0.05),
        new THREE.Vector3(-0.15, 2.95, 0.85),
        new THREE.Vector3(-0.14, 2.15, 1.25),
        new THREE.Vector3(-0.14, 1.35, 0.85),
      ],
      [0.34, 0.3, 0.25, 0.2]
    );

    const ringCurledGeo = buildTaperedLimb(
      [
        new THREE.Vector3(0.42, 2.08, 0.02),
        new THREE.Vector3(0.44, 2.8, 0.82),
        new THREE.Vector3(0.44, 2.02, 1.18),
        new THREE.Vector3(0.42, 1.25, 0.8),
      ],
      [0.32, 0.28, 0.24, 0.19]
    );

    const pinkyCurledGeo = buildTaperedLimb(
      [
        new THREE.Vector3(0.95, 1.88, -0.04),
        new THREE.Vector3(0.98, 2.52, 0.72),
        new THREE.Vector3(0.96, 1.82, 1.05),
        new THREE.Vector3(0.92, 1.18, 0.72),
      ],
      [0.28, 0.24, 0.2, 0.16]
    );

    const thumbTuckedGeo = buildTaperedLimb(
      [
        new THREE.Vector3(-1.12, 0.55, 0.28),
        new THREE.Vector3(-1.35, 1.45, 0.92),
        new THREE.Vector3(-0.62, 1.95, 1.22),
        new THREE.Vector3(0.05, 1.82, 1.08),
      ],
      [0.42, 0.34, 0.28, 0.21]
    );

    const wristRingGeo = new THREE.TorusGeometry(1.16, 0.1, 16, 48);
    const orbitRingGeo = new THREE.TorusGeometry(2.15, 0.055, 12, 64);

    return {
      forearmGeo,
      palmGeo,
      indexGeo,
      middleCurledGeo,
      ringCurledGeo,
      pinkyCurledGeo,
      thumbTuckedGeo,
      wristRingGeo,
      orbitRingGeo,
    };
  }, []);

  useEffect(() => {
    return () => {
      Object.values(parts).forEach((g) => g.dispose());
    };
  }, [parts]);

  return (
    <group>
      <mesh geometry={parts.forearmGeo} material={material} />
      <mesh geometry={parts.palmGeo} material={material} />
      <mesh geometry={parts.indexGeo} material={material} />
      <mesh geometry={parts.middleCurledGeo} material={material} />
      <mesh geometry={parts.ringCurledGeo} material={material} />
      <mesh geometry={parts.pinkyCurledGeo} material={material} />
      <mesh geometry={parts.thumbTuckedGeo} material={material} />
      <mesh geometry={parts.wristRingGeo} material={material} position={[0, -0.65, 0]} rotation={[Math.PI / 2, 0, 0]} />
      <mesh geometry={parts.orbitRingGeo} material={material} position={[0, -1.85, 0]} rotation={[Math.PI * 0.42, 0.2, 0]} />
    </group>
  );
}
