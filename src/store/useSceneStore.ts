import { create } from "zustand";
import type { SectionId } from "@/types/content";

export type DeviceTier = "low" | "mid" | "high";

interface SceneState {
  activeSection: SectionId;
  hoveredNodeId: string | null;
  focusedNodeId: string | null;
  tier: DeviceTier;
  reducedMotion: boolean;
  /** `prefers-reduced-motion: reduce` del sistema. Solo apaga los efectos
   * "extra" (galaxia con paralaje, estelas, inclinación de tarjetas…); el
   * grafo base sigue la decisión de `reducedMotion` (ver abajo). */
  systemReducedMotion: boolean;
  canvasVisible: boolean;

  setActiveSection: (id: SectionId) => void;
  setHoveredNodeId: (id: string | null) => void;
  setFocusedNodeId: (id: string | null) => void;
  setTier: (tier: DeviceTier) => void;
  setReducedMotion: (value: boolean) => void;
  setSystemReducedMotion: (value: boolean) => void;
  setCanvasVisible: (value: boolean) => void;
}

export const useSceneStore = create<SceneState>((set, get) => ({
  activeSection: "hero",
  hoveredNodeId: null,
  focusedNodeId: null,
  tier: "high",
  // Animado por defecto en cualquier dispositivo, incluido móvil — no se
  // hereda de `prefers-reduced-motion` del sistema. Solo el toggle manual
  // (MotionToggle) o `setReducedMotion` lo desactivan. Decisión explícita del
  // propietario del sitio, no la recomendación general de accesibilidad.
  reducedMotion: false,
  systemReducedMotion:
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches,
  canvasVisible: true,

  setActiveSection: (id) => {
    if (get().activeSection === id) return;
    set({ activeSection: id });
  },
  setHoveredNodeId: (id) => {
    if (get().hoveredNodeId === id) return;
    set({ hoveredNodeId: id });
  },
  setFocusedNodeId: (id) => set({ focusedNodeId: id }),
  setTier: (tier) => {
    if (get().tier === tier) return;
    set({ tier });
  },
  setReducedMotion: (value) => set({ reducedMotion: value }),
  setSystemReducedMotion: (value) => set({ systemReducedMotion: value }),
  setCanvasVisible: (value) => set({ canvasVisible: value }),
}));

/**
 * ¿Se permiten los efectos enriquecidos (paralaje, estelas, inclinación…)?
 * No en gama baja, ni con `prefers-reduced-motion`, ni con el toggle manual.
 */
export function selectRichEffects(s: SceneState): boolean {
  return s.tier !== "low" && !s.reducedMotion && !s.systemReducedMotion;
}

export function useRichEffects(): boolean {
  return useSceneStore(selectRichEffects);
}
