import { useEffect } from "react";
import { useSceneStore } from "@/store/useSceneStore";

/** Mantiene `systemReducedMotion` sincronizado con la preferencia del sistema. */
export function useSyncSystemReducedMotion() {
  const setSystemReducedMotion = useSceneStore((s) => s.setSystemReducedMotion);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setSystemReducedMotion(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, [setSystemReducedMotion]);
}
