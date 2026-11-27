import { CloseReason, OverlayKind, OverlaySurface } from "../core/vocabulary.js";
import { OverlayResult } from "../core/result.js";
import { DismissPolicy, ModalMode } from "../core/policy.js";
import { CloseGuard } from "../core/guard.js";
import "../core/index.js";
import { OverlayHandle } from "../react/handle.js";
import { SlotElementProps } from "../react/slot.js";
import "../react/index.js";
import { PresentationInput } from "./presentation.js";
import { ReactElement, ReactNode } from "react";
//#region src/ui/preset.d.ts
/** What every preset accepts from the compound (a preset never loses a capability the compound has). */
export interface PresetProps<R, P = void> {
  /** Controlled open state; omit for uncontrolled with `trigger` / `defaultOpen`. */
  readonly open?: boolean;
  /** Whether the overlay starts open (uncontrolled, without a handle). */
  readonly defaultOpen?: boolean;
  /** `reason` is null for an open and for a re-report after a refused controlled close. */
  readonly onOpenChange?: (open: boolean, reason: CloseReason | null) => void;
  /** Called once when the overlay closes, with its result: the resolved value or the dismiss reason. */
  readonly onResult?: (result: OverlayResult<R>) => void;
  /** Partial; the rest from the kind's defaults. */
  readonly dismiss?: Partial<DismissPolicy>;
  /** Modal mode; when omitted it follows the kind. Read when the entry opens. */
  readonly modal?: ModalMode;
  /** A name for the entry, shown in devtools and `useOverlayEntries`. */
  readonly name?: string;
  /** The element that opens it (`render` convention): it becomes the opener focus returns to. */
  readonly trigger?: ReactElement<SlotElementProps>;
  /** Registered while open; e.g. `dirtyGuard(() => dirty)`. Bodies can also call `useCloseGuard` themselves. */
  readonly guard?: CloseGuard | null;
  /**
   * O17: bind to a handle from `createOverlayHandle<P>()`; every
   * `<Overlay.Trigger handle payload>` opens this one overlay with its payload,
   * which a function `title` / `children` / `content` receives. Takes the place
   * of `defaultOpen` (the handle holds the open state).
   */
  readonly handle?: OverlayHandle<P>;
}
/** A node, or (in handle mode) a function of the payload of the trigger that opened the overlay. */
export type PayloadNode<P> = ReactNode | ((payload: P) => ReactNode);
/** The payload of the current open, boxed so a `void` payload is still "present"; null without a handle. */
type PayloadBox<P> = {
  readonly value: P;
} | null;
/** `node` for this payload: a function is called with it; a plain node is returned as is. */
export declare function payloadNode<P>(node: PayloadNode<P>, payload: PayloadBox<P>): ReactNode;
/** The standard layout's slots. */
export interface LayoutProps {
  /** The accessible name (required). */
  readonly title: ReactNode;
  /** Smaller text under the title; it becomes the accessible description. */
  readonly description?: ReactNode;
  /** Sticky footer (actions). */
  readonly footer?: ReactNode;
  /**
   * Whether the header shows its × button.
   * @default true
   */
  readonly closeButton?: boolean;
  /** Controls in the header before the ×. */
  readonly headerActions?: ReactNode;
  /** Classes on the scrolling body. */
  readonly bodyClassName?: string;
  /** Content of the scrolling body. */
  readonly children?: ReactNode;
}
interface PresetOverlayProps<R, P = void> extends PresetProps<R, P> {
  /** Behaviour and a11y role of the overlay. */
  readonly kind: OverlayKind;
  /** How the overlay is presented. */
  readonly surface: OverlaySurface;
  /** What `ModalRoot` draws beyond the surface (size, sheet side, snap points…); the rest from the kind's defaults. */
  readonly presentation: PresentationInput;
  /** The content inside `Overlay.Content` (a layout or a custom body); a function of the payload with `handle`. */
  readonly content: PayloadNode<P>;
}
/** The assembly every preset is built on: an `<Overlay>` with an optional trigger, guard and handle, the presentation context and the content. */
export declare function PresetOverlay<R, P = void>({ kind, surface, presentation, content, trigger, guard, handle, defaultOpen, ...overlay }: PresetOverlayProps<R, P>): import("react/jsx-runtime").JSX.Element;
/** `LayoutProps` whose `title` and `children` may be payload functions (handle mode). */
export interface PresetLayoutProps<P> extends Omit<LayoutProps, "title" | "children"> {
  /** The accessible name (required); a function of the payload in handle mode. */
  readonly title: PayloadNode<P>;
  /** Content of the scrolling body; a function of the payload in handle mode. */
  readonly children?: PayloadNode<P>;
}
/**
 * The standard layout as preset content: a plain node without a handle, a
 * function of the payload with one (so `title={(row) => row.name}` works).
 */
export declare function standardContent<P>(layout: PresetLayoutProps<P>, handle: OverlayHandle<P> | undefined): PayloadNode<P>;
/** Header (title, description, ×) → scrolling body → footer. */
export declare function StandardLayout({ title, description, footer, closeButton, headerActions, bodyClassName, children }: LayoutProps): import("react/jsx-runtime").JSX.Element;
//#endregion
export {};