# Planificación — portfolio

Fecha: 15/12/2026. Sin fechas inventadas. Esfuerzo S (horas a 1 día), M (varios días), L (más de una semana); orientativo.

## 1. Fases

| Fase | Contenido | Estado | Esfuerzo |
|---|---|---|---|
| P0 | Sitio inicial: grafo 3D, i18n, contenido real, CV | Hecha (agosto) | — |
| P1 | Pulido visual y de marca | Hecha (agosto) | — |
| P2 | Efectos BC y zona despejada del hero | Hecha (PR #1, #2, diciembre) | — |
| P3 | Cierre de pendientes de publicación: `og.png`, correo, README | Pendiente | S |
| P4 | Actualización de contenido (experiencia, proyectos) | Pendiente | S |
| P5 | Medición y mejora de rendimiento y accesibilidad | Pendiente | M |

## 2. Hitos y entregables

| Hito | Entregable | Criterio de salida |
|---|---|---|
| H1 Vista previa correcta | `public/og.png` 1200×630 y `og:image` con URL absoluta | El depurador de vista previa de LinkedIn muestra imagen y título |
| H2 README fiel | Pendientes actualizados (CV hecho) | README sin afirmaciones falsas |
| H3 Correo decidido | `profile.email` con el valor elegido | Decisión documentada |
| H4 Contenido al día | Experiencia y proyectos revisados con el CV vigente | Coincide con el CV |
| H5 Rendimiento | Informe Lighthouse (móvil y escritorio) y prueba en un móvil modesto | Objetivos fijados por Pau cumplidos |
| H6 Accesibilidad | Revisión con teclado y lector de pantalla del grafo y de las secciones | Sin bloqueos |

## 3. Dependencias

- H1 depende de diseñar la imagen.
- H3 depende de decidir el correo.
- H4 depende de qué quiere mostrar Pau.
- H5 y H6 son independientes y pueden hacerse en cualquier orden.
- Cualquier cambio de URL (dominio o nombre del repo) exige ajustar `BASE_PATH`, canonical, sitemap y robots.

## 4. Backlog priorizado

| # | Ítem | Prio | Esfuerzo |
|---|---|---|---|
| 1 | Crear `og.png` y corregir la meta | S | S |
| 2 | Actualizar README (CV existe) | M | S |
| 3 | Decidir correo de contacto | S | S |
| 4 | Revisar contenido frente al CV | S | S |
| 5 | Añadir proyectos recientes | C | S |
| 6 | Medición Lighthouse y móvil | C | M |
| 7 | Revisión de accesibilidad | C | S |
| 8 | Prueba mínima de build en CI sobre los datos tipados | W | S |
| 9 | Dominio propio | W | S |
| 10 | Actualizar árbol local | M | S |

## 5. Criterios de salida

El sitio está listo para compartir cuando: la vista previa se ve bien, el README es fiel, el correo está decidido, el contenido coincide con el CV y no hay bloqueos de accesibilidad básicos.

## 6. Riesgos de planificación

Pocos: proyecto pequeño. El riesgo principal es la falta de decisión sobre el uso (búsqueda activa o presencia pasiva), que define la prioridad.
