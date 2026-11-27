import { DismissReason } from "../../core/vocabulary.js";
import "../../core/index.js";
import { SurfaceRenderProps, SurfaceRenderer } from "../../react/surface.js";
import "../../react/index.js";
import { AnchorTarget } from "./anchor.js";
import { Placement, Positioner } from "./positioner.js";
import { ReactNode, RefObject } from "react";
import { Popover } from "@kitora/primitives/react";
//#region src/ui/anchored/anchored-surface.d.ts
/**
 * What happens when the anchor scrolls out of view (O38):
 * - `hide`: the popup stays open but invisible until the anchor is back (default);
 * - `close`: the entry closes (reason `programmatic`: nobody pressed anything);
 * - `keep`: the popup stays visible, held inside the viewport.
 */
export declare const ANCHOR_HIDDEN_POLICIES: readonly ["hide", "close", "keep"];
/** What an anchored popup does when its anchor scrolls out of view: one of `ANCHOR_HIDDEN_POLICIES`. */
export type AnchorHiddenPolicy = (typeof ANCHOR_HIDDEN_POLICIES)[number];
/**
 * What an Escape pressed inside an anchored popover does:
 * - `dismiss`: the entry is asked to close (reason `escape`, gated by
 *   `dismiss.escape`) and the keydown stops there, so nothing outside the
 *   popover sees it (default; this was the only behaviour before the option);
 * - `bubble`: the popover ignores Escape and lets the keydown keep
 *   propagating, so a host listener (a tour's keyboard handler, an editor's
 *   Escape-to-blur) handles it in the bubble phase. The popover stays open;
 *   close it from that listener if wanted. A parent overlay in the same tree
 *   still does not close (only the top layer takes a gesture).
 *
 * `dismiss.escape: false` alone is not the same as `bubble`: it refuses the
 * close but the popover still stops the keydown's propagation.
 */
export declare const ESCAPE_BEHAVIORS: readonly ["dismiss", "bubble"];
/** What an Escape pressed inside an anchored popover does: one of `ESCAPE_BEHAVIORS`. */
export type EscapeBehavior = (typeof ESCAPE_BEHAVIORS)[number];
/**
 * Where focus goes when an anchored popover opens:
 * - `true`: into the popup (its first tabbable element, else the popup itself);
 *   the popover's default and the kit's default;
 * - `false`: focus stays where it is (the caret in an editor, the page at load
 *   for a popover that opens by itself, a map) — for type-ahead menus, tips
 *   and popups that must not steal focus or scroll the page;
 * - a ref: that element.
 */
export type PopoverInitialFocus = boolean | RefObject<HTMLElement | null>;
/** How the anchored surface places and labels one popup, set by `Popover` and read by the renderer through `AnchorContext`. */
export interface AnchorPresentation {
  /** Null until a trigger-anchored popover's trigger has mounted. */
  readonly anchor: AnchorTarget | null;
  readonly placement: Placement;
  readonly whenAnchorHidden: AnchorHiddenPolicy;
  /** Escape inside the popup: close it (`dismiss`, default) or let the keydown propagate (`bubble`). */
  readonly escapeBehavior: EscapeBehavior;
  /** Requested engine; falls back to `floatingUiPositioner` when unsupported. */
  readonly positioner: Positioner;
  /** Labels the popup (`Popover.Title`); without one the entry's `name` becomes `aria-label`. */
  readonly title: ReactNode;
  /** Extra popup classes (width, padding) for one-off chrome. */
  readonly className: string | null;
  /** Focus on open (see `PopoverInitialFocus`); default `true`. */
  readonly initialFocus: PopoverInitialFocus;
  /**
   * Keep the popup in the tab order right after its anchor (default `true`).
   * The portal bridges the tab order with an inert marker where it sits
   * (primitives' `Portal`, no focusable guards, so axe has nothing to flag).
   * `false` renders no marker: the popup is reached by its initial focus or at
   * the end of the portal container's tab order. The anchor-only
   * `AnchoredPopover` path defaults it to `false`.
   */
  readonly preserveTabOrder: boolean;
  /**
   * The writing direction the popup is placed in: `align` `start` / `end` and the inline sides follow it. Unset, the
   * surrounding `DirectionProvider`'s. A popup opened from a right-to-left field inside a left-to-right page (a date
   * picker in `dir="rtl"`) passes the field's, so it hangs from its anchor toward the inline end like the field reads.
   */
  readonly dir?: "ltr" | "rtl";
}
/** Carries the anchored presentation of the popover around it to the anchored surface renderer. */
export declare const AnchorContext: import("react").Context<AnchorPresentation | null>;
declare module "../../react/surface" {
  interface OverlaySurfaceOptions {
    /** What an imperatively opened `anchored` entry is placed against. */
    readonly anchor?: AnchorTarget;
    /** Placement, hidden-anchor policy, engine, title, classes; the rest from `DEFAULT_ANCHORING`. */
    readonly anchoring?: Partial<Omit<AnchorPresentation, "anchor">>;
  }
}
type PopoverReason = Popover.Root.ChangeEventReason;
/**
 * Popover change reason → ours, exhaustive (a new reason breaks this type).
 * `focus-out` is a light dismiss (focus moved elsewhere on the page), so it
 * counts as `outside`. `null` = the popover acting on our controlled `open`, or
 * a trigger gesture the kit's own trigger already handles.
 */
export declare const POPOVER_REASON: { readonly [K in PopoverReason]: DismissReason | null; };
/** Marks the invisible stand-in element a virtual anchor is given. */
export declare const ANCHOR_GHOST_ATTRIBUTE = "data-overlay-anchor-ghost";
/**
 * The element to place against while `active`, re-resolved every frame: a
 * getter may switch elements (the hovered chart point), a ref may fill in late,
 * and a virtual rectangle gets a fixed-position ghost element that follows its
 * rect each frame (O36, O37), so the positioning engines only ever see an
 * `Element`. Setting the same element again is a no-op render.
 */
export declare function useAnchorElement(target: AnchorTarget | null, active: boolean): Element | null;
/** The renderer for `surface: "anchored"`; compose it into a provider renderer with `withAnchoredSurface`. */
export declare function AnchoredSurface({ entry, open, onDismiss, onEnterComplete, onExitComplete, contentRef, options, children }: SurfaceRenderProps): import("react/jsx-runtime").JSX.Element;
/**
 * A provider renderer that draws `anchored` entries with `AnchoredSurface` and
 * every other surface with `base`. Call it once at module level (the result is
 * a component; a new one per render would remount every overlay).
 */
export declare function withAnchoredSurface(base: SurfaceRenderer): SurfaceRenderer;
/** The default `AnchorPresentation` fields a preset fills from its props. */
export declare const DEFAULT_ANCHORING: Omit<AnchorPresentation, "anchor">;
//#endregion
export {};