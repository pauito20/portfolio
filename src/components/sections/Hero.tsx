import { Suspense, lazy } from "react";
import { useLocale } from "@/i18n/useLocale";
import { GraphA11yNav } from "@/components/ui/GraphA11yNav";
import { NodeTooltip } from "@/components/ui/NodeTooltip";
import { useSceneStore } from "@/store/useSceneStore";
import { profile } from "@/data/profile";
import type { RefObject } from "react";

const SceneCanvas = lazy(() =>
  import("@/scene/SceneCanvas").then((m) => ({ default: m.SceneCanvas })),
);

export function Hero({
  registerRef,
  tooltipRef,
}: {
  registerRef: (el: Element | null) => void;
  tooltipRef: RefObject<HTMLDivElement | null>;
}) {
  const { t, locale } = useLocale();
  const activeSection = useSceneStore((s) => s.activeSection);

  return (
    <section
      id="hero"
      ref={registerRef}
      className="relative flex min-h-screen flex-col justify-center overflow-x-clip"
    >
      {/* La cámara se acerca mucho al grafo en el resto de secciones (ver
          cameraKeyframes.ts) — con las esferas nuevas, brillantes y con
          degradado, eso tapaba el texto. Se atenúa fuera del hero para que
          quede como presencia ambiente, no como elemento en primer plano. */}
      <div
        className={`fixed inset-0 -z-10 transition-opacity duration-700 ${
          activeSection === "hero" ? "opacity-100" : "opacity-20"
        }`}
      >
        <Suspense fallback={null}>
          <SceneCanvas tooltipRef={tooltipRef} />
        </Suspense>
      </div>

      <div className="pointer-events-none absolute inset-0 -z-[5] bg-gradient-to-b from-bg/10 via-bg/40 to-bg" />

      <div className="relative isolate mx-auto w-full max-w-3xl px-6 py-32 text-center sm:px-8">
        {/* Velo de legibilidad: complementa la zona despejada del grafo
            (src/data/heroClearZone.ts). Con fondo al 85 % sobre el texto, el
            contraste de ink-dim (#9aa5b1) es ≥ 5,1:1 aunque por detrás pase
            blanco puro (y ≥ 7:1 para el resto de colores del hero). En móvil
            el texto ocupa todo el ancho: banda vertical; en escritorio, elipse. */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-0 inset-y-8 -z-10 bg-[linear-gradient(to_bottom,transparent,rgb(10_14_23/0.85)_12%,rgb(10_14_23/0.85)_88%,transparent)] sm:-inset-x-24 sm:inset-y-0 sm:bg-[radial-gradient(closest-side,rgb(10_14_23/0.85)_88%,transparent)]"
        />
        <p className="text-eyebrow font-semibold tracking-widest text-glow uppercase">
          {t("hero.kicker")}
        </p>
        <h1 className="text-hero mt-4 font-semibold tracking-tight text-balance text-ink">
          {t("hero.name")}
        </h1>
        <p className="text-lead mt-3 font-medium tracking-tight text-ink">
          {t("hero.role")}
        </p>
        <p className="text-ink-dim">{t("hero.subrole")}</p>
        <p className="mt-6 leading-relaxed text-balance text-ink-dim">
          {t("hero.pitch")}
        </p>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
          <a
            href="#projects"
            className="rounded-full bg-ai px-5 py-2.5 text-sm font-medium text-white transition hover:bg-ai-soft"
          >
            {t("hero.ctaProjects")}
          </a>
          <a
            href="#contact"
            className="rounded-full border border-border px-5 py-2.5 text-sm font-medium text-ink transition hover:border-glow"
          >
            {t("hero.ctaContact")}
          </a>
          <a
            href={`${import.meta.env.BASE_URL}${profile.cv[locale]}`}
            download
            className="rounded-full border border-border px-5 py-2.5 text-sm font-medium text-ink-dim transition hover:border-glow hover:text-ink"
          >
            {t("hero.ctaCv")}
          </a>
        </div>
      </div>

      <div className="relative mt-4 pb-12">
        <p className="mb-3 text-center text-xs text-ink-dim">
          {t("hero.graphHint")}
        </p>
        <GraphA11yNav />
      </div>

      <NodeTooltip ref={tooltipRef} />
    </section>
  );
}
