import { useEffect, useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import type { ThreeEvent } from "@react-three/fiber";
import type { LaidOutNode } from "@/types/graph";
import type { DeviceTier } from "@/store/useSceneStore";
import { useSceneStore } from "@/store/useSceneStore";
import { heroClearZoneFactor } from "@/data/heroClearZone";
import { activateNode } from "./activateNode";
import { createNodeMaterial } from "./materials/nodeMaterial";

interface NodesInstancedProps {
  nodes: LaidOutNode[];
  color: string;
  /** Color hacia el que degrada la mitad superior de la esfera. */
  gradientTo: string;
  /** Color del rim-light Fresnel en la silueta. */
  rimColor: string;
  /** Degradado con ondulación lenta — solo para el núcleo ("cinta fluida"). */
  flow?: boolean;
  radius: number;
}

const SEGMENTS: Record<DeviceTier, [number, number]> = {
  low: [24, 16],
  mid: [32, 22],
  high: [48, 32],
};

const GLOW_COLOR = new THREE.Color("#22d3ee");
const tmpMatrix = new THREE.Matrix4();
const tmpQuat = new THREE.Quaternion();
const tmpScale = new THREE.Vector3();
const tmpColor = new THREE.Color();
const tmpPos = new THREE.Vector3();
/** Color de fondo (--color-bg): hacia él se oscurecen las esferas tapadas por el texto. */
const BG_COLOR = new THREE.Color("#0a0e17");
/** En el centro de la zona despejada la esfera queda al 30 % de tamaño y casi fundida con el fondo. */
const CLEAR_MIN_SCALE = 0.3;
const CLEAR_DIM = 0.85;

export function NodesInstanced({
  nodes,
  color,
  gradientTo,
  rimColor,
  flow = false,
  radius,
}: NodesInstancedProps) {
  const meshRef = useRef<THREE.InstancedMesh>(null!);
  const glow = useRef<Float32Array>(new Float32Array(nodes.length));
  /** Atenuación actual por la zona despejada del hero (0 = normal, 1 = máxima). */
  const clear = useRef<Float32Array>(new Float32Array(nodes.length));
  const baseColor = useMemo(() => new THREE.Color(color), [color]);
  const tier = useSceneStore((s) => s.tier);
  const hoveredNodeId = useSceneStore((s) => s.hoveredNodeId);
  const focusedNodeId = useSceneStore((s) => s.focusedNodeId);
  const isHero = useSceneStore((s) => s.activeSection === "hero");
  const setHoveredNodeId = useSceneStore((s) => s.setHoveredNodeId);

  const [widthSegments, heightSegments] = SEGMENTS[tier];

  const material = useMemo(
    () => createNodeMaterial({ gradientTo, rimColor, flow }),
    [gradientTo, rimColor, flow],
  );
  useEffect(() => () => material.dispose(), [material]);

  useLayoutEffect(() => {
    const mesh = meshRef.current;
    nodes.forEach((node, i) => {
      const scale = radius * node.weight;
      tmpMatrix.compose(
        new THREE.Vector3(...node.position),
        tmpQuat.identity(),
        tmpScale.setScalar(scale),
      );
      mesh.setMatrixAt(i, tmpMatrix);
      mesh.setColorAt(i, baseColor);
    });
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    mesh.computeBoundingSphere();
    // Las esferas vuelven a su tamaño y color base: el estado animado también se reinicia, para que la zona
    // despejada y el brillo se recalculen (antes, tras un cambio de calidad gráfica, dejaban de aplicarse).
    clear.current = new Float32Array(nodes.length);
    glow.current = new Float32Array(nodes.length);
  }, [nodes, baseColor, radius]);

  // Mutación imperativa intencionada: los uniforms de three.js (material,
  // memoizado) se actualizan así en cada frame, no hay forma inmutable de
  // animarlos.
  // eslint-disable-next-line react-hooks/immutability
  useFrame(({ camera, size }, dt) => {
    const mesh = meshRef.current;
    if (!mesh) return;

    // eslint-disable-next-line react-hooks/immutability
    if (flow) material.userData.uTime.value += dt;

    let dirty = false;
    nodes.forEach((node, i) => {
      const target =
        node.id === hoveredNodeId || node.id === focusedNodeId ? 1 : 0;
      const current = glow.current[i];
      const next = THREE.MathUtils.damp(current, target, 9, dt);

      // Zona despejada: solo en la portada y nunca sobre el nodo que el
      // usuario está señalando. El grupo rota, así que se proyecta cada frame.
      let clearTarget = 0;
      if (isHero && target === 0) {
        tmpPos.set(...node.position).applyMatrix4(mesh.matrixWorld).project(camera);
        if (tmpPos.z < 1) {
          clearTarget = heroClearZoneFactor(tmpPos.x, tmpPos.y, size);
        }
      }
      const clearCurrent = clear.current[i];
      const clearNext = THREE.MathUtils.damp(clearCurrent, clearTarget, 6, dt);

      // Se compara con el objetivo, no con el paso del frame: con dt pequeños el paso es diminuto aunque falte camino.
      if (next === current && Math.abs(clearTarget - clearCurrent) < 0.0005) {
        return;
      }

      glow.current[i] = next;
      clear.current[i] = clearNext;
      dirty = true;

      const scale =
        radius *
        node.weight *
        (1 + next * 0.4) *
        (1 - clearNext * (1 - CLEAR_MIN_SCALE));
      tmpMatrix.compose(
        new THREE.Vector3(...node.position),
        tmpQuat.identity(),
        tmpScale.setScalar(scale),
      );
      mesh.setMatrixAt(i, tmpMatrix);
      // >1 al pasar el ratón: el nodo supera el umbral del bloom y "se enciende".
      tmpColor
        .copy(baseColor)
        .lerp(GLOW_COLOR, next)
        .multiplyScalar(1 + next * 0.8)
        .lerp(BG_COLOR, clearNext * CLEAR_DIM);
      mesh.setColorAt(i, tmpColor);
    });

    if (dirty) {
      mesh.instanceMatrix.needsUpdate = true;
      if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    }
  });

  function handlePointerMove(e: ThreeEvent<PointerEvent>) {
    e.stopPropagation();
    if (e.instanceId == null) return;
    const node = nodes[e.instanceId];
    if (node) setHoveredNodeId(node.id);
  }

  function handleClick(e: ThreeEvent<MouseEvent>) {
    e.stopPropagation();
    if (e.instanceId == null) return;
    const node = nodes[e.instanceId];
    if (node) activateNode(node.id, node.sectionId);
  }

  return (
    <instancedMesh
      ref={meshRef}
      args={[undefined, material, nodes.length]}
      onPointerMove={handlePointerMove}
      onPointerOut={() => setHoveredNodeId(null)}
      onClick={handleClick}
    >
      <sphereGeometry args={[1, widthSegments, heightSegments]} />
    </instancedMesh>
  );
}
