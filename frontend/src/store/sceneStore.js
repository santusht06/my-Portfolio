import { create } from "zustand";

/**
 * Global orchestration store for the Lenis-inspired 3D portfolio.
 * Scroll values and continuous animation values are deliberately kept outside
 * React state (or read via getState() inside Tempus/useFrame) so 60/120fps
 * scroll animations never trigger React tree re-renders.
 */
export const useSceneStore = create((set) => ({
  introDone: false,
  setIntroDone: (val) => set({ introDone: val }),

  theme: "dark", // "dark" | "light"
  setTheme: (theme) => set({ theme }),

  reducedMotion: false,
  setReducedMotion: (reducedMotion) => set({ reducedMotion }),

  isMenuOpen: false,
  setIsMenuOpen: (isMenuOpen) => set({ isMenuOpen }),

  lenis: null,
  setLenis: (lenis) => set({ lenis }),

  // Normalized scroll thresholds in pixels for the 9-keyframe 3D choreography
  thresholds: {
    top: 0,
    whyStart: 900,
    whyEnd: 3400,
    cardsStart: 4200,
    cardsEnd: 10800,
    redEnd: 11700,
    lightStart: 15200,
    features: 16200,
    inUse: 22000,
    end: 26000,
  },
  setThresholds: (partial) =>
    set((state) => ({
      thresholds: { ...state.thresholds, ...partial },
    })),

  // Live scroll metrics mutated in-place (read inside R3F useFrame without re-renders)
  scrollRef: {
    scroll: 0,
    progress: 0,
    velocity: 0,
  },
}));

export default useSceneStore;
