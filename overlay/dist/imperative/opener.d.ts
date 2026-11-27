import { DismissReason, OverlaySurface } from "../core/vocabulary.js";
import { OverlayId } from "../core/ids.js";
import { OverlayResult } from "../core/result.js";
import { FocusTarget } from "../core/opener.js";
import "../core/index.js";
import { OverlaySurfaceOptions } from "../react/surface.js";
import { OverlayRuntime } from "../react/context.js";
import { OverlayController } from "../react/controller.js";
import "../react/index.js";
import { OverlayDefinition } from "./definition.js";
import { AlertOptions, ChooseOptions, ConfirmOptions, PromptOptions } from "./sugar.js";
import { ReactNode } from "react";
//#region src/imperative/opener.d.ts
/** A focus destination: an element (wrapped with `elementTarget`) or a custom `FocusTarget` (e.g. "the next row"). */
export type OpenerInput = HTMLElement | FocusTarget;
/**
 * Besides the keys below, an open takes the renderer's `OverlaySurfaceOptions`
 * (with the styled kit: `presentation: { size: "lg" }`, `anchor: buttonEl`),
 * on top of the definition's.
 */
export interface OpenOptions extends OverlaySurfaceOptions {
  /**
   * Where focus returns, in preference order (O13: `[menuItem, menuTrigger]`;
   * O14: `[rowButton, nextRowTarget]`). Default: the element focused at open
   * time. `null` = none, so the walk goes to the parent overlay, then the body.
   */
  readonly opener?: OpenerInput | readonly OpenerInput[] | null;
  /** The overlay this one nests in. Default: the enclosing overlay for `useOverlays()`, none for the module-level opener. */
  readonly parentId?: OverlayId | null;
  /** Overrides the definition's surface. */
  readonly surface?: OverlaySurface;
}
/** `openRender`'s options: a one-off has no definition, so kind and name come here. */
export interface OpenRenderOptions extends OpenOptions, Pick<OverlayDefinition<void, unknown>, "kind" | "modal" | "dismiss"> {
  readonly name?: string;
}
/**
 * One open overlay, as its opener holds it. `await h.result` yields the
 * `OverlayResult<R>` (resolved value, or dismissed with WHY). Deliberately NOT
 * thenable: a thenable is unwrapped by every `async` function that returns it,
 * so `replace()` could never hand back the new handle.
 */
export interface OpenedOverlay<P, R> {
  readonly id: OverlayId;
  readonly result: Promise<OverlayResult<R>>;
  /** Sugar: the value when resolved, else `undefined`. */
  value(): Promise<R | undefined>;
  /** Requests a close; default reason `programmatic` (guards still apply, busy does not block). False when refused. */
  close(reason?: DismissReason): Promise<boolean>;
  /** Re-renders the body with new props (progress text, a refreshed record). No-op once closed. */
  update(props: P): void;
  /**
   * Closes this overlay with `replaced` (guards asked) and opens `definition`
   * in its place, inheriting its parent and opener chain, in the same host.
   * This handle's result settles as dismissed `replaced`; the returned handle is
   * the new overlay's. Null when the close was refused.
   */
  replace<P2, R2>(definition: OverlayDefinition<P2, R2>, props: P2): Promise<OpenedOverlay<P2, R2> | null>;
}
/** Everything both openers offer. Methods never read `this`, so `const { confirm } = overlays` works. */
export interface OverlayOpener {
  /** Opens a definition. `props` may be omitted when `P` is `void`. */
  open<P, R>(definition: OverlayDefinition<P, R>, props: P, options?: OpenOptions): OpenedOverlay<P, R>;
  /** One-off body without a definition (a "render-function opener"). */
  openRender<R>(render: (ctl: OverlayController<R>) => ReactNode, options?: OpenRenderOptions): OpenedOverlay<void, R>;
  /** True when confirmed; false when declined or dismissed. */
  confirm(spec: ConfirmOptions, options?: OpenOptions): Promise<boolean>;
  /** Settles once acknowledged or dismissed. */
  alert(spec: AlertOptions, options?: OpenOptions): Promise<void>;
  /** The submitted text, or `undefined` when cancelled or dismissed. */
  prompt(spec: PromptOptions, options?: OpenOptions): Promise<string | undefined>;
  /** The chosen option's key, or `undefined` when cancelled or dismissed. */
  choose<K extends string>(spec: ChooseOptions<K>, options?: OpenOptions): Promise<K | undefined>;
}
/** A module-level opener (`createOverlays()`): an `OverlayOpener` plus its binding to a mounted runtime. */
export interface Overlays extends OverlayOpener {
  /** Binds to a runtime whose provider is mounted; returns the unbind. Throws when bound to a different runtime. */
  bind(runtime: OverlayRuntime): () => void;
  /** True while a runtime is bound. */
  isBound(): boolean;
}
/** Thrown by a module-level open with no mounted provider: the overlay would never render and its promise never settle. */
export declare class OverlaysNotBoundError extends Error {
  constructor();
}
/**
 * A module-level opener (O18). Create it once in a plain module, bind it by
 * rendering `<OverlaysBinding overlays={overlays} />` inside the root
 * `OverlayProvider`, then call it from anywhere. The bound runtime lives in this
 * object, not in module state, so tests and multiple apps each own their own.
 */
export declare function createOverlays(): Overlays;
/** Binds a module-level opener to the enclosing provider while mounted. Render it inside `OverlayProvider`, before anything that opens on mount. */
export declare function OverlaysBinding({ overlays }: {
  overlays: Overlays;
}): null;
/**
 * An opener bound to this component's place (O19): overlays mount in the
 * nearest `OverlayScope` (else the root host) and default their parent to the
 * enclosing overlay, so a confirm opened from a dialog is the dialog's child.
 */
export declare function useOverlays(): OverlayOpener;
//#endregion