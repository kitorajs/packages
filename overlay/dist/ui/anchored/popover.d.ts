import { CloseReason } from "../../core/vocabulary.js";
import { OverlayResult } from "../../core/result.js";
import { DismissPolicy, ModalMode } from "../../core/policy.js";
import "../../core/index.js";
import { SlotElementProps } from "../../react/slot.js";
import "../../react/index.js";
import { AnchorTarget } from "./anchor.js";
import { PopoverAlign, PopoverSide, Positioner } from "./positioner.js";
import { AnchorHiddenPolicy, EscapeBehavior, PopoverInitialFocus } from "./anchored-surface.js";
import { ReactElement, ReactNode } from "react";
//#region src/ui/anchored/popover.d.ts
export interface PopoverProps<R = unknown> {
  /** Opens the popover and is its default anchor. Optional when `anchor` + `open` drive it. */
  readonly trigger?: ReactElement<SlotElementProps>;
  /** Overrides the trigger as the anchor; required when there is no trigger. */
  readonly anchor?: AnchorTarget;
  /**
   * Side of the anchor the popup opens on.
   * @default "bottom"
   */
  readonly side?: PopoverSide;
  /**
   * Alignment of the popup along the anchor's side.
   * @default "center"
   */
  readonly align?: PopoverAlign;
  /**
   * Gap between the anchor and the popup, in px.
   * @default 4
   */
  readonly sideOffset?: number;
  /**
   * What the popup does when its anchor scrolls out of view (O38).
   * @default "hide"
   */
  readonly whenAnchorHidden?: AnchorHiddenPolicy;
  /**
   * What Escape inside the popup does. `bubble` leaves the popover open on Escape and lets the keydown propagate to host listeners.
   * @default "dismiss"
   */
  readonly escapeBehavior?: EscapeBehavior;
  /**
   * The positioning engine; `cssAnchorPositioner` is the experimental one.
   * @default `floatingUiPositioner`
   */
  readonly positioner?: Positioner;
  /**
   * Visible heading, also the accessible name.
   * @default null
   */
  readonly title?: ReactNode;
  /** Accessible name when there is no `title`; also the entry's `name`. */
  readonly name?: string;
  /** Extra classes on the popup (width, padding) for one-off chrome. */
  readonly className?: string;
  /** Controlled open state. */
  readonly open?: boolean;
  /** Whether the popover starts open (uncontrolled). */
  readonly defaultOpen?: boolean;
  /** Called when the popover opens or closes, with the new state and the close reason (null for an open). */
  readonly onOpenChange?: (open: boolean, reason: CloseReason | null) => void;
  /** Called once when the popover closes, with its result: the resolved value or the dismiss reason. */
  readonly onResult?: (result: OverlayResult<R>) => void;
  /**
   * Whether the popover blocks the page: `false` keeps the page usable, `true` blocks it, `"trap-focus"` traps focus only.
   * @default false
   */
  readonly modal?: ModalMode;
  /** Which gestures may dismiss it; partial, the rest from the popover kind's defaults. */
  readonly dismiss?: Partial<DismissPolicy>;
  /**
   * Where focus goes on open: `true` into the popup (as before the
   * option), `false` leaves focus where it is (an editor's caret keeps typing,
   * a popup that opens at load does not steal focus or scroll the page), a ref
   * focuses that element.
   * @default true
   */
  readonly initialFocus?: PopoverInitialFocus;
  /**
   * Whether to keep the popup in the tab order right after its anchor.
   * The portal bridges it with an inert marker; `false` renders none, so Tab
   * reaches the popup at the end of its portal container. For an anchor-only
   * popover prefer `AnchoredPopover`, which defaults it to `false`.
   * @default true
   */
  readonly preserveTabOrder?: boolean;
  /**
   * The writing direction the popup is placed in (`align` `start` / `end` and the inline sides follow it). Default: the
   * surrounding `DirectionProvider`'s. A popover opened from a right-to-left field in a left-to-right page passes the
   * field's direction, so it hangs from the trigger toward the field's inline end.
   */
  readonly dir?: "ltr" | "rtl";
  /** The popup's content; it reaches its controller with `useOverlay<R>()`. */
  readonly children?: ReactNode;
}
/** An anchored overlay entry (see file header); resolves `R` through `useOverlay<R>()` inside its body. */
export declare function Popover<R = unknown>({ trigger, anchor, side, align, sideOffset, whenAnchorHidden, escapeBehavior, positioner, title, name, className, open, defaultOpen, onOpenChange, onResult, modal, dismiss, initialFocus, preserveTabOrder, dir, children }: PopoverProps<R>): import("react/jsx-runtime").JSX.Element;
export interface AnchoredPopoverProps<R = unknown> extends Omit<PopoverProps<R>, "trigger" | "anchor"> {
  /** What the popup is placed against: an element, a ref, a getter or a virtual rectangle. */
  readonly anchor: AnchorTarget;
}
/**
 * The anchor-only popover path: a `Popover` with no trigger, placed against
 * `anchor`, opened by `open`/`defaultOpen`. Same entry semantics as `Popover`
 * (stack, Escape, close guard, typed result); `preserveTabOrder` defaults to
 * `false` here, so no tab-order bridge is rendered. Pass `initialFocus={false}` for a popup that must leave
 * focus where it is.
 */
export declare function AnchoredPopover<R = unknown>({ anchor, preserveTabOrder, ...rest }: AnchoredPopoverProps<R>): import("react/jsx-runtime").JSX.Element;
//#endregion