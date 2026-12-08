import type { RefObject } from "react";
import { Lights } from "./Lights";
import { Starfield } from "./Starfield";
import { GraphRoot } from "./GraphRoot";
import { CameraRig } from "./CameraRig";
import { Effects } from "./Effects";
import { TooltipProjector } from "./TooltipProjector";

export function Hero3D({
  tooltipRef,
}: {
  tooltipRef: RefObject<HTMLDivElement | null>;
}) {
  return (
    <>
      <Lights />
      <Starfield />
      <GraphRoot />
      <CameraRig />
      <Effects />
      <TooltipProjector tooltipRef={tooltipRef} />
    </>
  );
}
