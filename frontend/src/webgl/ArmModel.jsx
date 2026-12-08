import { useMemo } from "react";
import { useGLTF } from "@react-three/drei";

/**
 * lenis.dev's own arm sculptures (Cinema 4D exports), taken from the MIT-licensed
 * darkroomengineering/lenis repo (website/public/models, removed Nov 2024).
 *   arm.glb  — open reaching hand, used through the dark sections
 *   arm2.glb — pointing hand, used through the light sections
 * Both are used at their native scale so lenis.dev's keyframes apply verbatim.
 */
const ARM_URL = "/models/arm.glb";
const ARM2_URL = "/models/arm2.glb";

function useMeshGeometry(url) {
  const { scene } = useGLTF(url);
  return useMemo(() => {
    let mesh = null;
    scene.traverse((o) => {
      if (!mesh && o.isMesh) mesh = o;
    });
    if (!mesh) return null;
    // Bake the node transform so the geometry sits exactly as authored.
    mesh.updateWorldMatrix(true, false);
    const g = mesh.geometry.clone();
    g.applyMatrix4(mesh.matrixWorld);
    return g;
  }, [scene]);
}

export function ArmModels({ material, armRef, arm2Ref }) {
  const arm = useMeshGeometry(ARM_URL);
  const arm2 = useMeshGeometry(ARM2_URL);
  return (
    <>
      {arm && <mesh ref={armRef} geometry={arm} material={material} />}
      {arm2 && <mesh ref={arm2Ref} geometry={arm2} material={material} visible={false} />}
    </>
  );
}

useGLTF.preload(ARM_URL);
useGLTF.preload(ARM2_URL);
