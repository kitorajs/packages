import { OverlayKind, OverlaySurface } from "../core/vocabulary.js";
import { DismissPolicy, ModalMode } from "../core/policy.js";
import "../core/index.js";
import { OverlaySurfaceOptions } from "../react/surface.js";
import { OverlayController } from "../react/controller.js";
import "../react/index.js";
import { ReactNode } from "react";
//#region src/imperative/definition.d.ts
/**
 * A definition may also carry renderer instructions (`OverlaySurfaceOptions`:
 * with the styled kit, `presentation` and `anchor`) as its defaults; an open
 * call's own options win key by key.
 */
export interface OverlayDefinition<P, R> extends OverlaySurfaceOptions {
  /** A label for devtools, `data-*` hooks and the router adapter (`"edit-user"`). Not unique, not an id. */
  readonly name: string;
  /** Default `dialog`. */
  readonly kind?: OverlayKind;
  /** Default the binding's `DEFAULT_SURFACE`; an open call may override it. */
  readonly surface?: OverlaySurface;
  /** Default from the kind (`DEFAULT_MODAL`). */
  readonly modal?: ModalMode;
  /** Partial override of the kind's dismiss policy. */
  readonly dismiss?: Partial<DismissPolicy>;
  /**
   * The body. Called as a component body, so it may use hooks; it re-runs with
   * the new props after `update(props)`. Resolve through `ctl.resolve(value)`.
   */
  readonly render: (props: P, ctl: OverlayController<R>) => ReactNode;
}
/**
 * Declares an overlay. An identity function: its job is the type — `P` and `R`
 * are inferred from `render`'s annotations or given explicitly
 * (`defineOverlay<{ userId: string }, User>({ … })`) and then travel with the
 * value into every `open` call.
 */
export declare function defineOverlay<P = void, R = void>(definition: OverlayDefinition<P, R>): OverlayDefinition<P, R>;
//#endregion