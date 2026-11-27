//#region src/react/handle.d.ts
/** What a handle holds right now. `payload` survives `close()` so the exit animation still renders the closing content. */
export interface OverlayHandleState<P> {
  /** Whether the handle's overlay is open. */
  readonly open: boolean;
  /** Boxed so a `void`/`undefined` payload is distinguishable from "never opened". */
  readonly payload: {
    readonly value: P;
  } | null;
  /** The element that opened it last (a trigger), for return focus. */
  readonly opener: HTMLElement | null;
}
/** A detached open/close switch with a typed payload, shared by many triggers and one `<Overlay handle>`. */
export interface OverlayHandle<P> {
  open(payload: P, opener?: HTMLElement | null): void;
  /** Asks the bound `<Overlay>` to close (reason `programmatic`; guards still apply). */
  close(): void;
  getSnapshot(): OverlayHandleState<P>;
  subscribe(listener: () => void): () => void;
}
/**
 * Creates a handle; create it at module or component scope and pass it to both the triggers and the overlay. The state is
 * `@kitora/primitives`' popup handle store (the one implementation every popup handle shares: popover, dialog, menu and the
 * rest); this adapts it to the overlay's own `open(payload, opener)` / `getSnapshot` shape.
 */
export declare function createOverlayHandle<P = void>(): OverlayHandle<P>;
//#endregion