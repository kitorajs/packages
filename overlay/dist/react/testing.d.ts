import { OverlayStack } from "../core/stack.js";
import "../core/index.js";
import { SurfaceRenderProps, SurfaceRenderer } from "./surface.js";
import { OverlayRuntime } from "./context.js";
import { OverlayRuntimeOptions } from "./provider.js";
import { ReactNode } from "react";
//#region src/react/testing.d.ts
/**
 * Renders an entry as a plain element: role by kind, `aria-modal`, `aria-busy`,
 * `data-overlay-id/kind/surface`, `data-state`. Escape on the popup dismisses
 * with `escape`; a press on the backdrop (modal entries) with `outside`. Enter
 * and exit complete immediately, so an `act()` flushes a whole open or close.
 */
export declare function TestSurface({ entry, surface, open, onDismiss, onEnterComplete, onExitComplete, contentRef, children }: SurfaceRenderProps): import("react/jsx-runtime").JSX.Element;
/** What `createTestStack` returns: the runtime, its stack, a settle helper and a ready-made wrapper. */
export interface TestOverlayStack {
  readonly runtime: OverlayRuntime;
  readonly stack: OverlayStack;
  /** Resolves once no entry is `opening` or `closing` (wrap in `act` when React must flush first). */
  settled(): Promise<void>;
  /** An `OverlayProvider` on this runtime and renderer; use as `render(ui, { wrapper })`. */
  readonly wrapper: (props: {
    children?: ReactNode;
  }) => ReactNode;
}
/** `createTestStack` options: the runtime options plus the renderer to draw with. */
export interface TestStackOptions extends OverlayRuntimeOptions {
  /** Default `TestSurface`. */
  readonly renderer?: SurfaceRenderer;
}
/** A fresh runtime + `TestSurface` provider for an app's own tests; no Base UI, no timers, no mocks. */
export declare function createTestStack(options?: TestStackOptions): TestOverlayStack;
//#endregion