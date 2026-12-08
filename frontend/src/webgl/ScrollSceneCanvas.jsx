import React, { Suspense, useEffect, useState } from "react";
import { Canvas } from "@react-three/fiber";
import ParticleField from "./ParticleField";
import SculptureRig from "./SculptureRig";
import { useSceneStore } from "@/store/sceneStore";

/**
 * Fixed full-viewport WebGL Canvas layer inspired by lenis.dev.
 * Uses orthographic projection matching viewport pixel units, stepped manually
 * via Tempus (`frameloop="never"`), and gracefully switches to single-frame
 * rendering when prefers-reduced-motion: reduce is active.
 */
export default function ScrollSceneCanvas({ isHome = true }) {
  const reducedMotion = useSceneStore((s) => s.reducedMotion);
  const theme = useSceneStore((s) => s.theme);
  const [webglSupported, setWebglSupported] = useState(true);

  useEffect(() => {
    try {
      const canvas = document.createElement("canvas");
      const ok = !!(
        window.WebGLRenderingContext &&
        (canvas.getContext("webgl2") || canvas.getContext("webgl"))
      );
      setWebglSupported(ok);
    } catch {
      setWebglSupported(false);
    }
  }, []);

  if (!webglSupported) return null;

  const isLight = isHome && theme === "light";

  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 h-[100svh] w-full pointer-events-none z-0 overflow-hidden"
      style={{
        backgroundColor: isLight ? "var(--color-white)" : "var(--color-black)",
      }}
    >
      <Canvas
        orthographic
        dpr={[1, 2]}
        frameloop={reducedMotion ? "demand" : "never"}
        camera={{ position: [0, 0, 1000], near: 0.01, far: 10000, zoom: 1 }}
        gl={{ alpha: true, antialias: true, powerPreference: "high-performance" }}
        style={{ width: "100%", height: "100%" }}
      >
        <Suspense fallback={null}>
          <ParticleField count={100} />
          <SculptureRig isHome={isHome} />
        </Suspense>
      </Canvas>

      {/* lenis.dev's glow: a 200vw x 100vw pink radial pushed half a screen down,
          painted ON TOP of the canvas at 50% so it tints the chrome arm too. */}
      <div className="pointer-events-none absolute top-0 left-1/2 h-[100vw] w-[200vw] -translate-x-1/2 translate-y-[50vh] opacity-50 bg-[radial-gradient(var(--color-pink),var(--color-pink-transparent)_70%)]" />
    </div>
  );
}
