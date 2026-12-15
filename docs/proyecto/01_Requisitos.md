# Requisitos — portfolio

Fecha: 15/12/2026. MoSCoW: M, S, C, W. Estado: Implementado / Parcial / Pendiente. Reconstruido desde `origin/main`; no hay requisitos escritos previos.

## 1. Requisitos funcionales

| ID | Requisito | Prio | Estado | Criterio de aceptación |
|---|---|---|---|---|
| RF-01 | Página única con secciones Acerca de, Experiencia, Especialidades, Proyectos y Contacto | M | Implementado | Navegación por ancla; observador de sección marca la activa |
| RF-02 | Contenido en ES y EN con selector; una traducción olvidada no compila | M | Implementado | `en.ts satisfies Dict`; `LocaleToggle` |
| RF-03 | Hero 3D: grafo de módulos BC/ERP y nodos de IA, interactivo, con tooltip | S | Implementado | `src/scene/` |
| RF-04 | Cada nodo del grafo lleva a una sección y la cámara sigue el scroll | S | Implementado | `cameraKeyframes.ts`, `activateNode.ts` |
| RF-05 | Fuente única de contenido tipada (perfil, experiencia, proyectos, skills, grafo) | M | Implementado | `src/data/` |
| RF-06 | Descarga de CV en el idioma activo | M | Implementado | `Hero.tsx`, `public/cv/` |
| RF-07 | Contacto por correo y LinkedIn; enlace a GitHub | M | Implementado | `Footer.tsx` |
| RF-08 | Tarjetas de proyecto con enlace al repositorio | S | Implementado | `ProjectCard.tsx` |
| RF-09 | Zona despejada en la portada para que el grafo no tape el titular | S | Implementado | `heroClearZone.ts` (PR #2) |
| RF-10 | Efectos visuales inspirados en BC (campo de estrellas, aristas, resplandor) | C | Implementado | PR #1 |
| RF-11 | Vista previa al compartir (Open Graph y Twitter) con imagen | S | Parcial | Etiquetas presentes; la imagen no existe; URL absoluta con base `/portfolio/` |
| RF-12 | SEO básico: `title`, descripción, canonical, `robots.txt`, `sitemap.xml`, JSON-LD | S | Implementado | `index.html`, `public/` |
| RF-13 | Página 404 propia para Pages | C | Implementado | `public/404.html` |
| RF-14 | Sección de proyectos actualizada con trabajos recientes (más de dos proyectos) | C | Pendiente | Lista alineada con lo que Pau quiere mostrar |
| RF-15 | Dominio propio | W | Pendiente | Solo si Pau lo decide; exige cambiar `BASE_PATH` y URL canónica |
| RF-16 | Medición de visitas respetuosa con la privacidad | W | Pendiente | Solo si se necesita; sin cookies |

## 2. Requisitos no funcionales

| ID | Categoría | Requisito | Estado |
|---|---|---|---|
| RNF-01 | Seguridad | Sitio estático sin backend, formularios ni secretos | Implementado |
| RNF-02 | Seguridad | Dependencias fijadas y CI con lint y typecheck | Implementado; sin auditoría de dependencias automática |
| RNF-03 | Privacidad | No guardar datos de visitantes; sin analítica ni cookies | Implementado (nada detectado) |
| RNF-04 | Privacidad | Correo de contacto elegido a conciencia (corporativo frente a personal) | Pendiente de decidir |
| RNF-05 | Rendimiento | Calidad de escena adaptativa al dispositivo; instancias en lugar de mallas sueltas; trozos separados para `three` | Implementado; sin medición Lighthouse |
| RNF-06 | Rendimiento | Peso inicial razonable en móvil | Hipótesis: sin medición |
| RNF-07 | Disponibilidad | Pages de GitHub; despliegue automático; verificación del `base` en CI | Implementado |
| RNF-08 | Mantenibilidad | TypeScript estricto, ESLint, Prettier | Implementado |
| RNF-09 | Mantenibilidad | Contenido separado del código | Implementado |
| RNF-10 | Accesibilidad | El contenido real vive en el DOM; navegación por teclado del grafo; movimiento reducible; enlace de salto | Implementado; sin auditoría WCAG ni prueba con lector de pantalla |
| RNF-11 | Compatibilidad | Funciona sin WebGL; en móviles de gama baja | Parcial: fallback existe; no probado en dispositivos reales |
| RNF-12 | Coste | 0 € (Pages) | Implementado |
| RNF-13 | Operación | Despliegue en cada push a `main` o a mano (`workflow_dispatch`) | Implementado |
| RNF-14 | Copias | El repo en GitHub es la copia | Implementado |
| RNF-15 | Internacionalización | Textos con espacio para traducción; sin símbolos decorativos en el copy | Implementado (decisión del feedback de agosto) |

## 3. Restricciones

1. Hosting estático en GitHub Pages bajo `/portfolio/`: toda ruta absoluta debe tener en cuenta `BASE_PATH`.
2. Sin backend: nada de formularios de contacto con servidor.
3. Marca: paleta de azules de Business Central, favicon fiel al logo real.
4. El copy no usa flechas ni símbolos (decisión de feedback, 12/08/2026).

## 4. Supuestos

- El sitio sirve de carta de presentación profesional.
- Los datos de LinkedIn son la fuente de verdad del contenido.
