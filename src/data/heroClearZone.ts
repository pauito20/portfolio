/**
 * Zona despejada del hero: elipse en pantalla detrás del bloque de texto de la
 * portada (titular, subtítulo, pitch y botones). Las esferas del grafo que se
 * proyectan dentro se encogen y oscurecen (ver `NodesInstanced.tsx`) y, además,
 * un velo CSS radial con la misma forma (ver `Hero.tsx`) garantiza el contraste
 * del texto ≥ 4,5:1 pase lo que pase por detrás.
 *
 * Funciones puras, sin three.js ni DOM: reciben coordenadas normalizadas de
 * dispositivo (NDC, x e y en [-1, 1], y hacia arriba — lo que devuelve
 * `Vector3.project(camera)`) y el tamaño del viewport en píxeles CSS.
 */

export interface Viewport {
  width: number;
  height: number;
}

/** Semiejes de la zona en píxeles CSS, según el ancho del viewport. */
export function heroClearZoneRadii({ width, height }: Viewport): {
  rx: number;
  ry: number;
} {
  const mobile = width < 640;
  // El bloque de texto mide como mucho max-w-3xl (768 px): semieje ~420 px.
  // En móvil ocupa casi todo el ancho y es más alto (el texto se parte más).
  const rx = Math.min(width * 0.5, 420);
  const ry = Math.min(height * (mobile ? 0.42 : 0.36), mobile ? 360 : 280);
  return { rx, ry };
}

/**
 * Distancia elíptica normalizada al centro de la zona: < 1 dentro, 1 en el
 * borde, > 1 fuera.
 */
export function heroClearZoneDistance(
  ndcX: number,
  ndcY: number,
  viewport: Viewport,
): number {
  const { rx, ry } = heroClearZoneRadii(viewport);
  // NDC → píxeles respecto al centro de la pantalla.
  const px = (ndcX * viewport.width) / 2;
  const py = (ndcY * viewport.height) / 2;
  return Math.hypot(px / rx, py / ry);
}

/** ¿La posición proyectada (NDC) cae dentro de la zona despejada? */
export function isInHeroClearZone(
  ndcX: number,
  ndcY: number,
  viewport: Viewport,
): boolean {
  return heroClearZoneDistance(ndcX, ndcY, viewport) < 1;
}

/**
 * Intensidad de atenuación en [0, 1]: 1 en el centro de la zona, baja
 * suavemente hasta 0 en una franja exterior (`feather`, en unidades de la
 * distancia elíptica) para que las esferas no "salten" al cruzar el borde.
 */
export function heroClearZoneFactor(
  ndcX: number,
  ndcY: number,
  viewport: Viewport,
  feather = 0.35,
): number {
  const d = heroClearZoneDistance(ndcX, ndcY, viewport);
  const t = Math.min(Math.max((1 + feather - d) / feather, 0), 1);
  return t * t * (3 - 2 * t); // smoothstep
}
