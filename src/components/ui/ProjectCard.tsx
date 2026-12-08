import type { PointerEvent as ReactPointerEvent } from "react";
import {
  motion,
  useMotionTemplate,
  useMotionValue,
  useSpring,
} from "framer-motion";
import type { Project } from "@/types/content";
import { useLocale } from "@/i18n/useLocale";
import { Tag } from "./Tag";
import { useSceneStore, useRichEffects } from "@/store/useSceneStore";

const MAX_TILT_DEG = 5;
const SPRING = { stiffness: 260, damping: 26, mass: 0.6 };

/**
 * Tarjeta de proyecto con microinteracciones: inclinación 3D suave que sigue
 * al puntero, elevación y un reflejo de luz radial bajo el cursor. Todo ello
 * solo con efectos ricos (no en gama baja, ni con prefers-reduced-motion, ni
 * con el toggle manual) y con puntero fino; si no, queda un realce de borde
 * estático. El foco de teclado (focus-within) se marca con un anillo visible.
 */
export function ProjectCard({ project }: { project: Project }) {
  const { tl, t } = useLocale();
  const setHoveredNodeId = useSceneStore((s) => s.setHoveredNodeId);
  const rich = useRichEffects();

  // Posición normalizada del puntero dentro de la tarjeta (0..1).
  const px = useMotionValue(0.5);
  const py = useMotionValue(0.5);
  const rotateX = useSpring(0, SPRING);
  const rotateY = useSpring(0, SPRING);
  const lift = useSpring(0, SPRING);
  const sheen = useMotionTemplate`radial-gradient(420px circle at calc(${px} * 100%) calc(${py} * 100%),color-mix(in srgb, var(--color-glow) 12%, transparent), transparent 60%)`;

  function handlePointerMove(e: ReactPointerEvent<HTMLElement>) {
    if (!rich || e.pointerType !== "mouse") return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width;
    const y = (e.clientY - rect.top) / rect.height;
    px.set(x);
    py.set(y);
    rotateY.set((x - 0.5) * 2 * MAX_TILT_DEG);
    rotateX.set(-(y - 0.5) * 2 * MAX_TILT_DEG);
  }

  function handlePointerEnter(e: ReactPointerEvent<HTMLElement>) {
    if (project.nodeId) setHoveredNodeId(project.nodeId);
    if (rich && e.pointerType === "mouse") lift.set(-4);
  }

  function handlePointerLeave() {
    if (project.nodeId) setHoveredNodeId(null);
    rotateX.set(0);
    rotateY.set(0);
    lift.set(0);
  }

  return (
    <div style={{ perspective: 1000 }}>
      <motion.article
        onPointerMove={handlePointerMove}
        onPointerEnter={handlePointerEnter}
        onPointerLeave={handlePointerLeave}
        style={rich ? { rotateX, rotateY, y: lift } : undefined}
        className="group relative overflow-hidden rounded-2xl border border-border/60 bg-bg-raised/40 p-6 backdrop-blur-md transition-[border-color,box-shadow] duration-300 [transform-style:preserve-3d] hover:border-glow/50 hover:shadow-[0_16px_48px_-16px_color-mix(in_srgb,var(--color-erp)_45%,transparent)] focus-within:border-glow/70 focus-within:ring-2 focus-within:ring-glow/40 focus-within:ring-offset-2 focus-within:ring-offset-bg sm:p-8"
      >
        {rich && (
          <motion.div
            aria-hidden
            className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
            style={{ background: sheen }}
          />
        )}
        {/* Filete superior de acento: se enciende al pasar o enfocar. */}
        <span
          aria-hidden
          className="pointer-events-none absolute inset-x-6 top-0 h-px bg-gradient-to-r from-transparent via-glow/70 to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100 group-focus-within:opacity-100"
        />
        <div className="relative">
          <div className="flex items-baseline justify-between gap-4">
            <h3 className="text-title font-semibold tracking-tight text-ink">
              {tl(project.title)}
            </h3>
            <span className="shrink-0 font-mono text-xs text-ink-dim">
              {project.year}
            </span>
          </div>
          <p className="mt-2 text-sm leading-relaxed text-ink-dim">
            {tl(project.summary)}
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            {project.tags.map((tag) => (
              <Tag key={tag}>{tag}</Tag>
            ))}
          </div>
          {project.link && (
            <a
              href={project.link}
              target="_blank"
              rel="noreferrer"
              className="mt-6 inline-flex items-center rounded-sm text-sm font-medium text-erp-soft underline decoration-erp-soft/40 underline-offset-4 transition hover:text-glow hover:decoration-glow/60 focus-visible:text-glow"
            >
              {t("projects.viewRepo")}
            </a>
          )}
        </div>
      </motion.article>
    </div>
  );
}
