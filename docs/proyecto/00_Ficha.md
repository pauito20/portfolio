# Ficha — portfolio

Fecha: 15/12/2026. Fuente: `origin/main` (último commit 09/12/2026, PR #2). El árbol local está en `main`, 6 commits por detrás de `origin/main`; lo afirmado como «main remoto» se leyó con `git archive` a un directorio temporal, sin tocar `.git`. Las dos ramas remotas `task/*` ya están fusionadas.

## Qué es

Portfolio personal de una sola página de Pau Gargallo Llorens (analista y arquitecto de software, Business Central e IA aplicada). El hero es un grafo 3D navegable que conecta módulos de BC/ERP con nodos de IA; cada nodo es también una parada de navegación del sitio.

## Para qué

- Presencia profesional pública: perfil, experiencia, especialidades, proyectos y contacto, en español e inglés.
- El README plantea que podría usarse en una búsqueda activa de empleo (hipótesis de uso, no confirmada).

## Estado real (15/12/2026)

| Aspecto | Estado | Evidencia |
|---|---|---|
| Sitio publicado en GitHub Pages | En línea (respuesta HTTP 200 el 15/12/2026) | Petición a la URL pública |
| Secciones: Acerca de, Experiencia, Especialidades, Proyectos, Contacto | Implementado | `src/data/sections.ts`, `src/components/sections/` |
| Escena 3D (nodos instanciados, aristas, pulsos de datos, campo de estrellas, efectos), cámara por scroll, calidad adaptativa por dispositivo | Implementado | `src/scene/` |
| i18n ES/EN con tipo compartido | Implementado | `src/i18n/` |
| Accesibilidad: navegación alternativa del grafo (`GraphA11yNav`), enlace de salto, interruptor de movimiento, respeto de `prefers-reduced-motion` | Implementado | `src/components/ui/GraphA11yNav.tsx`, `MotionToggle.tsx`, `usePrefersReducedMotion.ts` |
| Fallback sin WebGL | Implementado | `useWebGLSupport.ts`, `scene/Fallback.tsx` |
| CV descargable ES y EN | Implementado: `public/cv/pau-gargallo-cv-{es,en}.pdf` y el botón enlaza con `BASE_URL`. **El README está desactualizado** (dice que falta `cv-pau-gargallo.pdf`) | `Hero.tsx`, `public/cv/` |
| Imagen Open Graph | **Pendiente**: `index.html` apunta a `/og.png`, el fichero no existe y la ruta no incluye el prefijo `/portfolio/` ni es URL absoluta | `index.html`, árbol de `public/` |
| Correo de contacto | Pendiente de decidir: README dice que es el corporativo de Lãberit | README |
| Pruebas automáticas | Ninguna (solo lint y typecheck en CI) | `package.json`, workflow |
| Analítica | Ninguna detectada en `index.html` | Revisión de scripts |

Hipótesis: contenido de experiencia al día. El último cambio de contenido fue 12/08/2026 y la experiencia más reciente indica «Desde feb. 2023».

## Stack

- Vite 8, React 19, TypeScript 6, Tailwind CSS 4, `@react-three/fiber` 9, drei, postprocessing, three 0.185, framer-motion, zustand.
- i18n propio sin librería.
- CI/CD: GitHub Actions (lint, typecheck, build, verificación del `base`, despliegue a Pages) en cada push a `main`.

## Enlaces

- Repo: `github.com/pauito20/portfolio`.
- Sitio: `https://pauito20.github.io/portfolio/`.
- Perfil público: LinkedIn y GitHub (enlaces en `src/data/profile.ts`).
- Proyectos mostrados: C/AL Cross-Reference Analyzer (NavWhereUsed) y RLPortfolioOptimization (enlaces a GitHub).

## Usuarios

Visitantes: reclutadores, clientes y colegas. Pau como autor y mantenedor.

## Datos

Contenido público y sin datos personales sensibles en el repo; el correo es la excepción a decidir.
