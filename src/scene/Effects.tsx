import { EffectComposer, Bloom, Vignette } from "@react-three/postprocessing";
import { useSceneStore } from "@/store/useSceneStore";

/**
 * Postproceso solo en tier "high" — cada pase adicional es un coste fijo por frame.
 * En gama baja/media no se monta (y PerformanceMonitor puede bajar el tier en
 * caliente, lo que lo desmonta).
 */
export function Effects() {
  const tier = useSceneStore((s) => s.tier);
  if (tier !== "high") return null;

  return (
    // multisampling=4: con esferas lisas el aliasing del contorno curvo se
    // nota mucho más que en los poliedros facetados de antes.
    <EffectComposer multisampling={4}>
      {/* Umbral alto + suavizado amplio: solo florecen lo que de verdad
          brilla (pulsos, aristas y nodos iluminados por hover, rim cian),
          no las caras difusas de las esferas ni las estrellas del fondo. */}
      <Bloom
        mipmapBlur
        intensity={0.85}
        luminanceThreshold={0.32}
        luminanceSmoothing={0.28}
        radius={0.72}
        levels={6}
      />
      <Vignette eskil={false} offset={0.18} darkness={0.65} />
    </EffectComposer>
  );
}
