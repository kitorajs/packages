import { Box, Point } from "../core/geometry.js";
import { Camera, ZoomLimits } from "../core/camera.js";
import { CSSProperties, PointerEvent } from "react";
//#region src/react/pan-zoom.d.ts
/** Options for `usePanZoom`: the camera (controlled or not) and the zoom limits. */
export interface PanZoomOptions {
  /** Controlled camera; report changes through `onCameraChange`. */
  readonly camera?: Camera;
  /** Uncontrolled starting camera; `DEFAULT_CAMERA` when omitted. */
  readonly defaultCamera?: Camera;
  /** Called when the camera changes, with the new camera. */
  readonly onCameraChange?: (camera: Camera) => void;
  /** How far the view may zoom out and in; `DEFAULT_ZOOM_LIMITS` when omitted. */
  readonly zoomLimits?: ZoomLimits;
}
/** What `usePanZoom` returns: the camera, props for the surface and world layer, and view actions. */
export interface PanZoom {
  /** The current camera. */
  readonly camera: Camera;
  /** Move the view to `camera`. */
  setCamera(camera: Camera): void;
  /** Attach to the surface element (the clipping box). */
  readonly ref: (el: HTMLDivElement | null) => void;
  /** Spread on the surface: drag on its background pans. */
  readonly surfaceProps: {
    readonly onPointerDown: (e: PointerEvent<HTMLElement>) => void;
    readonly onPointerMove: (e: PointerEvent<HTMLElement>) => void;
    readonly onPointerUp: (e: PointerEvent<HTMLElement>) => void;
    readonly style: CSSProperties;
  };
  /** Style for the world layer inside the surface. */
  readonly worldStyle: CSSProperties;
  /** The surface's size on screen, in pixels (0 × 0 until first measured). */
  readonly viewport: {
    readonly w: number;
    readonly h: number;
  };
  /** Zoom and pan so `bounds` fits the surface with `padding` pixels around (32 when omitted). */
  fit(bounds: Box, padding?: number): void;
  /** Pan so world point `p` sits at the centre of the surface. */
  centerOn(p: Point): void;
  /** Zoom in one step around the surface centre. */
  zoomIn(): void;
  /** Zoom out one step around the surface centre. */
  zoomOut(): void;
}
/** Elements marked with this attribute (or form controls) never start a pan. */
export declare const NO_PAN_ATTR = "data-no-pan";
/** Pan and zoom for HTML content: drag the surface background to pan, the wheel or a trackpad pinch to zoom, on the same camera maths as the whiteboard. */
export declare function usePanZoom(options?: PanZoomOptions): PanZoom;
//#endregion