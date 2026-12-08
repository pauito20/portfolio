import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { useSceneStore, useRichEffects } from "@/store/useSceneStore";
import type { DeviceTier } from "@/store/useSceneStore";
import { starFragmentShader, starVertexShader } from "./materials/glsl";

/**
 * Galaxia sutil detrás del grafo: tres capas de estrellas a distinta
 * profundidad. Las capas cercanas se desplazan más con el ratón y el scroll
 * (paralaje). Paleta BC: azules, cian y algún teal, nunca blanco puro para
 * que el bloom no las convierta en protagonistas.
 *
 * Con efectos reducidos (gama baja, `prefers-reduced-motion` o toggle
 * manual) queda una sola capa estática, sin parpadeo ni paralaje.
 */
interface Layer {
  radius: number;
  count: Record<DeviceTier, number>;
  size: number;
  /** Cuánto se mueve con el ratón/scroll: más cerca, más paralaje. */
  parallax: number;
  brightness: number;
}

const LAYERS: Layer[] = [
  {
    radius: 38,
    count: { low: 260, mid: 520, high: 900 },
    size: 1.4,
    parallax: 0.25,
    brightness: 0.45,
  },
  {
    radius: 28,
    count: { low: 0, mid: 260, high: 420 },
    size: 1.9,
    parallax: 0.6,
    brightness: 0.6,
  },
  {
    radius: 20,
    count: { low: 0, mid: 90, high: 160 },
    size: 2.6,
    parallax: 1.1,
    brightness: 0.75,
  },
];

const PALETTE = ["#4aa8ea", "#7fd4ff", "#0078d4", "#9cc9f0", "#5eead4"];
const PALETTE_WEIGHTS = [0.32, 0.26, 0.2, 0.14, 0.08];

function pickColor(r: number): string {
  let acc = 0;
  for (let i = 0; i < PALETTE.length; i++) {
    acc += PALETTE_WEIGHTS[i];
    if (r <= acc) return PALETTE[i];
  }
  return PALETTE[0];
}

/** PRNG determinista: mismas estrellas en cada carga (sin saltos en HMR). */
function mulberry32(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function buildLayer(layer: Layer, count: number, seed: number) {
  const rand = mulberry32(seed);
  const positions = new Float32Array(count * 3);
  const colors = new Float32Array(count * 3);
  const sizes = new Float32Array(count);
  const phases = new Float32Array(count);
  const c = new THREE.Color();

  for (let i = 0; i < count; i++) {
    // Distribución uniforme en una corteza esférica, algo aplanada en Y
    // (sugiere el disco de una galaxia sin dibujar ninguna concreta).
    const u = rand() * 2 - 1;
    const theta = rand() * Math.PI * 2;
    const s = Math.sqrt(1 - u * u);
    const r = layer.radius * (0.85 + rand() * 0.3);
    positions[i * 3] = s * Math.cos(theta) * r;
    positions[i * 3 + 1] = u * r * 0.6;
    positions[i * 3 + 2] = s * Math.sin(theta) * r;

    c.set(pickColor(rand())).multiplyScalar(
      layer.brightness * (0.6 + rand() * 0.4),
    );
    colors.set([c.r, c.g, c.b], i * 3);
    sizes[i] = layer.size * (0.5 + rand() * 0.9);
    phases[i] = rand() * Math.PI * 2;
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  geo.setAttribute("aColor", new THREE.BufferAttribute(colors, 3));
  geo.setAttribute("aSize", new THREE.BufferAttribute(sizes, 1));
  geo.setAttribute("aPhase", new THREE.BufferAttribute(phases, 1));
  return geo;
}

export function Starfield() {
  const tier = useSceneStore((s) => s.tier);
  const rich = useRichEffects();
  const groupRefs = useRef<(THREE.Group | null)[]>([]);
  const pointer = useRef({ x: 0, y: 0 });

  const layers = useMemo(
    () =>
      LAYERS.map((layer, i) => {
        // Sin efectos ricos: solo la capa de fondo, estática.
        const count = rich || i === 0 ? layer.count[tier] : 0;
        if (count === 0) return null;
        const geometry = buildLayer(layer, count, 1337 + i * 7919);
        const material = new THREE.ShaderMaterial({
          uniforms: {
            uTime: { value: 0 },
            uTwinkle: { value: rich ? 1 : 0 },
            uPixelRatio: { value: 1 },
          },
          vertexShader: starVertexShader,
          fragmentShader: starFragmentShader,
          transparent: true,
          depthWrite: false,
          blending: THREE.AdditiveBlending,
          toneMapped: false,
        });
        return { layer, geometry, material };
      }),
    [tier, rich],
  );

  useEffect(
    () => () =>
      layers.forEach((l) => {
        l?.geometry.dispose();
        l?.material.dispose();
      }),
    [layers],
  );

  // El canvas está detrás del contenido (z-index negativo), así que no
  // recibe eventos de puntero: se escucha en window.
  useEffect(() => {
    if (!rich) return;
    const onMove = (e: PointerEvent) => {
      pointer.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.current.y = (e.clientY / window.innerHeight) * 2 - 1;
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, [rich]);

  useFrame(({ clock, gl }, dt) => {
    const scroll = rich ? window.scrollY / Math.max(window.innerHeight, 1) : 0;
    layers.forEach((l, i) => {
      if (!l) return;
      l.material.uniforms.uTime.value = clock.elapsedTime;
      l.material.uniforms.uPixelRatio.value = gl.getPixelRatio();
      const group = groupRefs.current[i];
      if (!group || !rich) return;
      const k = l.layer.parallax;
      const tx = -pointer.current.x * k;
      const ty = pointer.current.y * k * 0.6 + scroll * k * 1.5;
      group.position.x = THREE.MathUtils.damp(group.position.x, tx, 2.5, dt);
      group.position.y = THREE.MathUtils.damp(group.position.y, ty, 2.5, dt);
      group.rotation.y += dt * 0.004 * (i + 1);
    });
  });

  return (
    <>
      {layers.map((l, i) =>
        l ? (
          <group
            key={i}
            ref={(el) => {
              groupRefs.current[i] = el;
            }}
          >
            <points
              geometry={l.geometry}
              material={l.material}
              frustumCulled={false}
              raycast={() => null}
            />
          </group>
        ) : null,
      )}
    </>
  );
}
