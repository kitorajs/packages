import { CloseReason, OverlayDriver, OverlayKind, OverlaySurface } from "../core/vocabulary.js";
import { OverlayResult } from "../core/result.js";
import { DismissPolicy, ModalMode } from "../core/policy.js";
import "../core/index.js";
import { OverlayHandle } from "./handle.js";
import { SlotElementProps } from "./slot.js";
import { ReactElement, ReactNode } from "react";
//#region src/react/overlay.d.ts
interface OverlayBaseProps<R> {
  /**
   * Behaviour and a11y role of the overlay.
   * @default "dialog"
   */
  readonly kind?: OverlayKind;
  /**
   * How the overlay is presented. Passed to the renderer as a prop, so changing it while open never remounts the body.
   * @default "center"
   */
  readonly surface?: OverlaySurface;
  /** Default from the kind. Read when the entry opens. */
  readonly modal?: ModalMode;
  /** Partial; the rest from the kind's defaults. Read when the entry opens. */
  readonly dismiss?: Partial<DismissPolicy>;
  /** A name for the entry, shown in devtools and `useOverlayEntries`. Read when the entry opens. */
  readonly name?: string;
  /**
   * Which driver this entry is recorded under (devtools, `useOverlayEntries`,
   * tests). An adapter that renders `<Overlay>` for another driver says so
   * (the router adapter passes `route`). Read when the entry opens.
   * @default "jsx"
   */
  readonly driver?: OverlayDriver;
  /** Controlled open state. */
  readonly open?: boolean;
  /** `reason` is null for an open, and for a re-report after a refused controlled close. */
  readonly onOpenChange?: (open: boolean, reason: CloseReason | null) => void;
  /** Called once when the entry closes, with its result: the resolved value or the dismiss reason. */
  readonly onResult?: (result: OverlayResult<R>) => void;
}
interface OverlayLocalProps<R> extends OverlayBaseProps<R> {
  /** No handle: the overlay owns its open state, opened by its own `Overlay.Trigger`. */
  readonly handle?: undefined;
  /** Whether the overlay starts open (uncontrolled). */
  readonly defaultOpen?: boolean;
  /** The triggers and the content of the overlay. */
  readonly children?: ReactNode;
}
interface OverlayHandleProps<P, R> extends OverlayBaseProps<R> {
  /** A detached handle that opens this overlay from many triggers, each with its own payload. */
  readonly handle: OverlayHandle<P>;
  /** A function child is the content body, rendered with the payload of the trigger that opened it. */
  readonly children?: ReactNode | ((payload: P) => ReactNode);
}
export type OverlayProps<P = void, R = unknown> = OverlayLocalProps<R> | OverlayHandleProps<P, R>;
declare function OverlayRoot<P = void, R = unknown>(props: OverlayProps<P, R>): import("react/jsx-runtime").JSX.Element;
/** The entry's content, drawn through the provider's renderer while the entry exists (including its exit animation). */
declare function OverlayContent({ children }: {
  children?: ReactNode;
}): import("react/jsx-runtime").JSX.Element | null;
interface TriggerCommonProps {
  /** Element to render as (Base UI convention); default a plain `<button>`. */
  readonly render?: ReactElement<SlotElementProps>;
  /** Content of the trigger. */
  readonly children?: ReactNode;
}
/** Inside `<Overlay>` without a handle, or anywhere with `handle` + `payload` (O17). */
export type OverlayTriggerProps<P> = TriggerCommonProps & ({
  /** The handle this trigger opens. */
  readonly handle: OverlayHandle<P>;
  /** The payload the handle's overlay renders with when this trigger opens it. */
  readonly payload: P;
} | {
  /** No handle: the trigger opens its enclosing `<Overlay>`. */
  readonly handle?: undefined;
  /** No payload without a handle. */
  readonly payload?: undefined;
});
/** Opens the overlay and registers itself as the opener focus returns to. */
declare function OverlayTrigger<P = void>(props: OverlayTriggerProps<P>): ReactNode;
/** Closes the enclosing overlay with `close-button` (guards and busy apply). */
declare function OverlayClose({ render, children }: TriggerCommonProps): ReactNode;
/** `<Overlay>` with its parts: `Overlay.Trigger`, `Overlay.Content`, `Overlay.Close`. */
export declare const Overlay: typeof OverlayRoot & {
  Trigger: typeof OverlayTrigger;
  Content: typeof OverlayContent;
  Close: typeof OverlayClose;
};
//#endregion
export {};