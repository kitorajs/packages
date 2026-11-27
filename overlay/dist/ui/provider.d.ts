import { SurfaceRenderer } from "../react/surface.js";
import { GuardConfirmViewProps } from "../react/confirm-view.js";
import { OverlayRuntime } from "../react/context.js";
import "../react/index.js";
import { AllOverlayMessages } from "./messages.js";
import { OverlayContainer } from "./container.js";
import { surfaces_d_exports } from "./surfaces.js";
import { ComponentType, ReactNode } from "react";
//#region src/ui/provider.d.ts
type Surfaces = typeof surfaces_d_exports;
/**
 * Loads the default surfaces (the renderer, the confirm and the lightbox) once; resolves at once when they are in.
 * `OverlayUiProvider` calls it when the browser is idle and on the first overlay; call it to fetch them earlier.
 */
export declare function preloadOverlaySurfaces(): Promise<Surfaces>;
export interface OverlayUiProviderProps {
  /** An existing runtime (tests, a module-level opener); one is created for this provider when omitted. */
  readonly runtime?: OverlayRuntime;
  /**
   * One partial catalog for the binding's and the presets' keys: the nearest layer, over an
   * `I18nProvider` above (the shared catalog's `overlay` namespace) and the English defaults.
   */
  readonly messages?: Partial<AllOverlayMessages>;
  /**
   * Draws every entry (`ModalRoot` + the anchored surface + the specials by default, loaded on demand).
   * @default `DEFAULT_RENDERER`
   */
  readonly renderer?: SurfaceRenderer;
  /**
   * Replaces the guard confirm body (the styled confirm by default, loaded on demand).
   * @default `ConfirmView`
   */
  readonly confirmView?: ComponentType<GuardConfirmViewProps>;
  /**
   * Where every popup portals (O45): an element in an iframe's document, a
   * shadow root, a scoped app root; null portals to `document.body`. Its stylesheets
   * are the host's to provide (a shadow root does not inherit the page's).
   * @default null
   */
  readonly container?: OverlayContainer | null;
  /** The app; every overlay opened below joins this provider's stack. */
  readonly children?: ReactNode;
}
/**
 * The styled overlay provider: one stack drawn by the kit's renderer, with the presets' messages,
 * the portal container, background indent and the image-preview lightbox. Place it once around the app.
 */
export declare function OverlayUiProvider({ runtime, messages, renderer, confirmView, container, children }: OverlayUiProviderProps): import("react/jsx-runtime").JSX.Element;
export interface EnsureOverlayUiProps {
  /** Catalog override for the local provider; ignored when an app provider is above (the app's catalog wins). */
  readonly messages?: Partial<AllOverlayMessages>;
  /** The kit's tree that needs an overlay provider. */
  readonly children?: ReactNode;
}
/**
 * A kit boundary's provider guarantee. Under an app's `OverlayProvider` it
 * renders `children` unchanged, so the kit's overlays join the ONE shared stack
 * (nesting, Escape order, return focus and guards across kits). With none
 * above (standalone use, a kit's own tests, a third-party host) it mounts a
 * local `OverlayUiProvider`, so the kit works with zero setup. Written once
 * here so the form, datagrid and task-list kits do not each copy it.
 */
export declare function EnsureOverlayUi({ messages, children }: EnsureOverlayUiProps): string | number | bigint | boolean | import("react/jsx-runtime").JSX.Element | Iterable<ReactNode> | Promise<string | number | bigint | boolean | import("react").ReactPortal | import("react").ReactElement<unknown, string | import("react").JSXElementConstructor<any>> | Iterable<ReactNode> | null | undefined> | null | undefined;
//#endregion
export {};