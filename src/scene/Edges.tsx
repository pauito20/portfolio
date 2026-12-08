import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { laidOutNodes } from "@/data/graphLayout";
import { graphEdges } from "@/data/graph";
import { useSceneStore, useRichEffects } from "@/store/useSceneStore";

const GROUP_COLOR: Record<string, string> = {
  erp: "#0078d4",
  ai: "#14b8a6",
  core: "#22d3ee",
};

// >1 a propósito: con toneMapped=false supera el umbral del bloom.
const HIGHLIGHT_COLOR = new THREE.Color("#7fd4ff").multiplyScalar(1.6);

/**
 * Un único LineSegments para todas las aristas: 2 vértices por arista,
 * con color interpolado (vertexColors) entre el color de cada extremo.
 * Deliberadamente sin shader propio — es la pieza de menor riesgo del grafo.
 *
 * Encima, un segundo LineSegments con solo las aristas del nodo activo
 * (hover o foco): se ilumina para que el bloom las recoja. Con efectos ricos
 * además "respira"; con efectos reducidos el brillo es estático.
 */
export function Edges() {
  const hoveredNodeId = useSceneStore((s) => s.hoveredNodeId);
  const focusedNodeId = useSceneStore((s) => s.focusedNodeId);
  const rich = useRichEffects();
  const activeId = hoveredNodeId ?? focusedNodeId;
  // Último nodo activo: mantiene la geometría mientras el brillo se apaga.
  const [shownId, setShownId] = useState(activeId);
  if (activeId && activeId !== shownId) setShownId(activeId);
  const highlightMat = useRef<THREE.LineBasicMaterial>(null);
  const intensity = useRef(0);

  const byId = useMemo(() => new Map(laidOutNodes.map((n) => [n.id, n])), []);

  const geometry = useMemo(() => {
    const positions = new Float32Array(graphEdges.length * 2 * 3);
    const colors = new Float32Array(graphEdges.length * 2 * 3);
    const c = new THREE.Color();

    graphEdges.forEach((edge, i) => {
      const a = byId.get(edge.source);
      const b = byId.get(edge.target);
      if (!a || !b) return;
      const offset = i * 6;
      positions.set(a.position, offset);
      positions.set(b.position, offset + 3);

      c.set(GROUP_COLOR[a.group]);
      colors.set([c.r, c.g, c.b], offset);
      c.set(GROUP_COLOR[b.group]);
      colors.set([c.r, c.g, c.b], offset + 3);
    });

    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    geo.setAttribute("color", new THREE.BufferAttribute(colors, 3));
    return geo;
  }, [byId]);

  const highlightGeometry = useMemo(() => {
    const geo = new THREE.BufferGeometry();
    if (!shownId) return geo;
    const pts: number[] = [];
    for (const edge of graphEdges) {
      if (edge.source !== shownId && edge.target !== shownId) continue;
      const a = byId.get(edge.source);
      const b = byId.get(edge.target);
      if (!a || !b) continue;
      pts.push(...a.position, ...b.position);
    }
    geo.setAttribute(
      "position",
      new THREE.BufferAttribute(new Float32Array(pts), 3),
    );
    return geo;
  }, [shownId, byId]);
  useEffect(() => () => highlightGeometry.dispose(), [highlightGeometry]);

  useFrame(({ clock }, dt) => {
    const mat = highlightMat.current;
    if (!mat) return;
    intensity.current = THREE.MathUtils.damp(
      intensity.current,
      activeId ? 1 : 0,
      8,
      dt,
    );
    const breathe = rich ? 0.75 + 0.25 * Math.sin(clock.elapsedTime * 4) : 1;
    mat.opacity = intensity.current * 0.9 * breathe;
    mat.visible = intensity.current > 0.01;
  });

  return (
    <>
      <lineSegments geometry={geometry} raycast={() => null}>
        <lineBasicMaterial
          vertexColors
          transparent
          opacity={0.28}
          depthWrite={false}
          toneMapped={false}
        />
      </lineSegments>
      <lineSegments geometry={highlightGeometry} raycast={() => null}>
        <lineBasicMaterial
          ref={highlightMat}
          color={HIGHLIGHT_COLOR}
          transparent
          opacity={0}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
          toneMapped={false}
        />
      </lineSegments>
    </>
  );
}
