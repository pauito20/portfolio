import { motion, type Variants } from "framer-motion";
import type { ReactNode } from "react";
import { useSceneStore } from "@/store/useSceneStore";

/** Solo con el toggle manual del sitio: fundido sin desplazar. Las entradas de la UI se animan siempre
 *  (decisión de Pau, commit 488f2f0); los efectos pesados de la escena sí respetan prefers-reduced-motion. */
function useStill() {
  return useSceneStore((s) => s.reducedMotion);
}

/**
 * Curva expo-out: arranque rápido, frenada larga. Es la firma del scroll de
 * apple.com — mucho más "fluida" que un simple ease-out.
 */
export const EASE_REVEAL = [0.16, 1, 0.3, 1] as const;

export type RevealVariant = "up" | "fade" | "scale";

function buildVariants(variant: RevealVariant, distance: number): Variants {
  return {
    hidden: {
      opacity: 0,
      y: variant === "up" ? distance : 0,
      scale: variant === "scale" ? 0.96 : 1,
    },
    visible: { opacity: 1, y: 0, scale: 1 },
  };
}

/**
 * Animación de entrada al hacer scroll. Con el toggle manual se neutraliza el
 * desplazamiento/escala y el escalonado (queda el fade). Las entradas se animan
 * siempre aunque el sistema pida menos movimiento (decisión de Pau).
 *
 * Con `stagger`, los `<Reveal.Item>` hijos entran escalonados en vez de a la
 * vez — usar para listas (tarjetas de proyecto, skills).
 */
export function Reveal({
  children,
  delay = 0,
  className,
  variant = "up",
  distance = 32,
  duration = 0.8,
  amount = 0.25,
  stagger,
}: {
  children: ReactNode;
  delay?: number;
  className?: string;
  variant?: RevealVariant;
  distance?: number;
  duration?: number;
  amount?: number;
  stagger?: number;
}) {
  const still = useStill();
  return (
    <motion.div
      className={className}
      variants={buildVariants(still ? "fade" : variant, distance)}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount }}
      transition={{
        duration: still ? 0.3 : duration,
        delay,
        ease: EASE_REVEAL,
        ...(stagger && !still
          ? { staggerChildren: stagger, delayChildren: delay }
          : {}),
      }}
    >
      {children}
    </motion.div>
  );
}

/** Hijo de un `<Reveal stagger>`: hereda los estados hidden/visible del padre. */
function RevealItem({
  children,
  className,
  distance = 24,
}: {
  children: ReactNode;
  className?: string;
  distance?: number;
}) {
  const still = useStill();
  return (
    <motion.div
      className={className}
      variants={buildVariants(still ? "fade" : "up", distance)}
      transition={{ duration: still ? 0.3 : 0.7, ease: EASE_REVEAL }}
    >
      {children}
    </motion.div>
  );
}

Reveal.Item = RevealItem;
