import { motion, type Variants } from "framer-motion";
import { EASE_REVEAL } from "./Reveal";
import { useSceneStore } from "@/store/useSceneStore";

/**
 * Encabezado de sección con jerarquía en tres niveles: índice + filete de
 * acento (decorativos), titular y subtítulo. Entran escalonados; con
 * `prefers-reduced-motion` (o el toggle manual) solo hay fundido, sin
 * desplazamientos ni el filete que se dibuja.
 *
 * Ritmo vertical en la rejilla de 8 pt: 16 px índice→titular, 16 px
 * titular→subtítulo.
 */
export function SectionHeading({
  index,
  title,
  subtitle,
  align = "start",
}: {
  /** Número de la sección ("01"…). Decorativo: oculto a lectores de pantalla. */
  index: string;
  title: string;
  subtitle?: string;
  align?: "start" | "center";
}) {
  const still = useSceneStore((s) => s.systemReducedMotion || s.reducedMotion);
  const centered = align === "center";

  const container: Variants = {
    hidden: {},
    visible: { transition: { staggerChildren: still ? 0 : 0.09 } },
  };
  const item: Variants = {
    hidden: { opacity: 0, y: still ? 0 : 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: still ? 0.3 : 0.8, ease: EASE_REVEAL },
    },
  };
  const rule: Variants = {
    hidden: { scaleX: still ? 1 : 0, opacity: still ? 0 : 1 },
    visible: {
      scaleX: 1,
      opacity: 1,
      transition: { duration: still ? 0.3 : 1, ease: EASE_REVEAL },
    },
  };

  return (
    <motion.header
      variants={container}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 0.6 }}
      className={centered ? "text-center" : undefined}
    >
      <motion.div
        aria-hidden
        variants={item}
        className={`flex items-center gap-4 ${centered ? "justify-center" : ""}`}
      >
        <span className="font-mono text-eyebrow font-semibold tracking-widest text-glow">
          {index}
        </span>
        <motion.span
          variants={rule}
          className={`h-px w-16 bg-gradient-to-r from-glow via-erp-soft to-transparent ${
            centered ? "origin-center" : "origin-left"
          }`}
        />
      </motion.div>
      <motion.h2
        variants={item}
        className="mt-4 text-display font-semibold tracking-tighter text-balance text-ink"
      >
        {title}
      </motion.h2>
      {subtitle && (
        <motion.p
          variants={item}
          className={`mt-4 max-w-2xl text-lead text-ink-dim ${centered ? "mx-auto" : ""}`}
        >
          {subtitle}
        </motion.p>
      )}
    </motion.header>
  );
}
