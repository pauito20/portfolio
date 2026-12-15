# Análisis — portfolio

Fecha: 15/12/2026. Base: `origin/main` (09/12/2026).

## 1. Actores

| Actor | Necesidad |
|---|---|
| Reclutador o cliente | Entender rápido quién es Pau, qué hace y cómo contactarle |
| Colega técnico | Ver proyectos y enlaces a código |
| Pau | Mantener contenido y despliegue con poco esfuerzo |
| Rastreadores y redes sociales | Metadatos, vista previa y mapa del sitio |
| Persona con tecnología de apoyo | Acceder al mismo contenido sin el canvas 3D |

## 2. Casos de uso

| ID | Caso de uso | Estado |
|---|---|---|
| CU-01 | Leer el perfil y navegar por secciones | Implementado |
| CU-02 | Explorar el grafo y saltar a una sección | Implementado |
| CU-03 | Cambiar de idioma | Implementado |
| CU-04 | Descargar el CV | Implementado |
| CU-05 | Contactar por correo o LinkedIn | Implementado |
| CU-06 | Abrir un proyecto en GitHub | Implementado |
| CU-07 | Compartir el enlace con vista previa | Parcial (falta imagen) |
| CU-08 | Usar el sitio sin WebGL o con movimiento reducido | Implementado |
| CU-09 | Actualizar contenido y publicar | Implementado (editar `src/data/`, push) |

## 3. Arquitectura (verificado)

- SPA de React 19 con Vite; sin router (una página con anclas).
- Estado de la escena con zustand (`useSceneStore`: calidad, nodo activo, animación).
- Escena: `SceneCanvas` → `GraphRoot` → `NodesInstanced`, `Edges`, `DataPulses`, `Starfield`, `Lights`, `Effects`; `CameraRig` guiada por scroll; `TooltipProjector` para etiquetas.
- Datos de grafo en `data/graph.ts` y `graphLayout.ts` como fuente única para escena, navegación accesible y cámara.
- Calidad: `useDeviceTier` (núcleos y memoria) decide la calidad inicial; el tier nunca decide el fallback sin WebGL.
- CI: lint, typecheck, build con `BASE_PATH`, comprobación de que `index.html` usa el prefijo, publicación en Pages.

## 4. Datos

Ficheros TypeScript: `profile.ts` (nombre, correo, enlaces, CV por idioma), `experience.ts`, `projects.ts`, `skills.ts`, `graph.ts`, `sections.ts`. Diccionarios `es.ts` y `en.ts`. Sin base de datos.

## 5. Integraciones

GitHub Pages y Actions; fuentes locales (`@fontsource-variable/inter`); enlaces salientes a LinkedIn y GitHub. Sin APIs de terceros en ejecución.

## 6. Riesgos

| ID | Riesgo | Prob. | Impacto | Mitigación |
|---|---|---|---|---|
| R-01 | Vista previa rota al compartir (sin `og.png`, ruta sin prefijo) | Cierta | Medio | Crear imagen y usar URL absoluta |
| R-02 | Contenido desactualizado (última edición 12/08/2026) | Media | Medio | Revisar experiencia y proyectos |
| R-03 | Correo corporativo en una web pública personal | Media | Medio | Decidir correo personal |
| R-04 | Rendimiento en móviles modestos | Media | Medio | Medir con Lighthouse y dispositivos reales |
| R-05 | Dependencias con versiones nuevas (Vite 8, TS 6, React 19) rompen el build | Media | Bajo | CI y fijado de versiones |
| R-06 | README engaña (dice que falta el CV) | Cierta | Bajo | Actualizar |
| R-07 | Árbol local atrasado | Alta | Bajo | Actualizar |
| R-08 | Animación «siempre activa» choca con usuarios sensibles al movimiento | Baja | Medio | `prefers-reduced-motion` y botón ya presentes; comprobar |
| R-09 | Dominio de Pages cambia si cambia el nombre del repo | Baja | Medio | No renombrar sin ajustar URLs |

## 7. Alternativas y trade-offs

### 7.1 Imagen de vista previa

| Opción | Pro | Contra |
|---|---|---|
| A. Imagen estática 1200×630 en `public/og.png` | Simple | Ruta debe ser absoluta y con prefijo |
| B. Captura automática del hero en CI | Siempre al día | Complejo (navegador sin cabeza con WebGL) |
| Recomendación | A, con URL absoluta `https://pauito20.github.io/portfolio/og.png` | |

### 7.2 Correo

| Opción | Pro | Contra |
|---|---|---|
| Corporativo | Profesional | Cambia si Pau cambia de empresa |
| Personal dedicado | Estable | Hay que crearlo |
| Solo LinkedIn | Sin spam | Menos directo |
| Recomendación | Personal dedicado, con LinkedIn como alternativa | |

### 7.3 Dominio

Mantener `pauito20.github.io/portfolio` (cero coste) o dominio propio (coste anual, cambia `BASE_PATH`, canonical, sitemap y robots). Recomendación: mantener hasta que haya uso real de búsqueda de empleo.

### 7.4 Medición de uso

Ninguna (privacidad) o analítica sin cookies. Recomendación: ninguna por ahora.

## 8. Hipótesis sin verificar

- Rendimiento real (Lighthouse y móviles).
- Indexación por buscadores.
- Que el contenido coincida con el CV vigente.
