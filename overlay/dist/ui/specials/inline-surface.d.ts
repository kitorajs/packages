import { SurfaceRenderProps, SurfaceRenderer } from "../../react/surface.js";
import "../../react/index.js";
import { ReactNode } from "react";
//#region src/ui/specials/inline-surface.d.ts
/** The width transition; enter/exit complete after it (immediately with reduced motion). */
export declare const INLINE_TRANSITION_MS = 200;
/**
 * The stored width under `key`, or null. Per-viewer convenience only: any
 * storage failure (private mode, blocked site data, a sandbox) reads as "none".
 */
export declare function readPanelWidth(key: string | null): number | null;
/** Persists a resized panel's width (rounded px) under `key` in localStorage; does nothing without a key or storage. */
export declare function writePanelWidth(key: string | null, width: number): void;
/** The renderer for `surface: "inline"`; compose it into a provider renderer with `withSpecialSurfaces`. */
export declare function InlineSurface({ entry, open, onDismiss, onEnterComplete, onExitComplete, contentRef, options, children }: SurfaceRenderProps): import("react/jsx-runtime").JSX.Element;
/** Header for an inline panel: the heading that labels the region, extra actions, the ×. */
export declare function InlineHeader({ title, description, closeButton, actions }: {
  /** The heading; it labels the panel's region. */
  title: ReactNode;
  /** Smaller text under the heading. */
  description?: ReactNode;
  /**
   * Whether to show the × button.
   * @default true
   */
  closeButton?: boolean;
  /** Extra controls before the ×. */
  actions?: ReactNode;
}): import("react/jsx-runtime").JSX.Element;
/**
 * A provider renderer that draws `inline` entries with `InlineSurface`,
 * `lightbox` entries with `base` as `fullscreen` (the Lightbox brings its own
 * chrome), and every other surface with `base`. Call once at module level: a
 * new component per render would remount every overlay.
 */
export declare function withSpecialSurfaces(base: SurfaceRenderer): SurfaceRenderer;
//#endregion