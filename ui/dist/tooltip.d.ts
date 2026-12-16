import { PositionerPassthrough } from "./utils.js";
import { Popover, Tooltip as Tooltip$1 } from "@kitora/primitives/react";
import * as React from "react";
//#region src/tooltip.d.ts
/** Shares the open delay across the tooltips inside it, so moving between triggers shows the next at once; `Tooltip.Provider` from @kitora/primitives with `delay` 0 by default. */
declare function TooltipProvider({ delay, ...props }: Tooltip$1.Provider.Props): import("react/jsx-runtime").JSX.Element;
/** The root of a tooltip: holds the open state and connects the trigger and the content; `Tooltip.Root` from @kitora/primitives. */
declare function Tooltip<Payload = unknown>({ children, ...props }: Tooltip$1.Root.Props<Payload>): import("react/jsx-runtime").JSX.Element;
/** The element the tooltip describes, shown on hover and keyboard focus; `asChild` renders your own element as the trigger. */
declare function TooltipTrigger<Payload = unknown>({ asChild, children, ...props }: Tooltip$1.Trigger.Props<Payload> & {
  /** Whether to render the child element as the trigger, with the trigger's props merged onto it. */
  asChild?: boolean;
}): import("react/jsx-runtime").JSX.Element;
/** The content of a tooltip shown for several triggers: it animates between them (`morph` on `TooltipContent` adds it). */
declare function TooltipViewport({ className, ...props }: Tooltip$1.Viewport.Props): import("react/jsx-runtime").JSX.Element;
/**
 * The tooltip label: portal, positioner and popup in one, in the inverted tooltip look with an arrow (`arrow={false}` drops it) and an
 * optional morph between triggers. Takes the Positioner's placement and collision options as its own props.
 */
declare function TooltipContent({ className, side, sideOffset, align, alignOffset, morph, arrow, container, children, ...rest }: Tooltip$1.Popup.Props & Pick<Tooltip$1.Positioner.Props, "align" | "alignOffset" | "side" | "sideOffset"> & PositionerPassthrough<Tooltip$1.Positioner.Props> & Pick<Tooltip$1.Portal.Props, "container"> & {
  /** One tooltip shown for several triggers (`handle` and `payload`): animate the move and the content change between them. @default false */
  morph?: boolean;
  /** Draw the arrow pointing at the trigger (a theme can still hide it with `--dk-tooltip-arrow`). @default true */
  arrow?: boolean;
}): import("react/jsx-runtime").JSX.Element;
/**
 * Defers its children by one frame, so the live region it renders is in the document, empty, before the text arrives: a screen reader
 * announces text added to an existing live region, not a region that mounts with its text already in it.
 */
declare function ToggletipLiveRegion({ children }: {
  /** The bubble's text, announced once the empty region is in the document. */
  children?: React.ReactNode;
}): import("react/jsx-runtime").JSX.Element;
type ToggletipProps = Omit<Popover.Root.Props, "children"> & Pick<Popover.Positioner.Props, "align" | "alignOffset" | "side" | "sideOffset"> & PositionerPassthrough<Popover.Positioner.Props> & Pick<Popover.Portal.Props, "container"> & {
  /** The explanation the bubble shows (and a screen reader announces when it opens). */
  children?: React.ReactNode;
  /** The info button's accessible name; pass a translated string. @default "More information" */
  label?: string;
  /** The info button's icon. @default an info icon */
  icon?: React.ReactNode;
  /** The button that opens the bubble, instead of the info icon button (an element, merged onto, like `asChild`). */
  trigger?: React.ReactElement;
  /** Classes on the info button. */
  className?: string;
  /** Classes on the bubble. */
  contentClassName?: string;
  /** Draw the arrow pointing at the button. @default true */
  arrow?: boolean;
};
/**
 * A toggletip: an info button that opens a tooltip-looking bubble on click, Enter or Space (not on hover), so touch, keyboard and screen
 * reader users all reach the explanation a tooltip would hide from them. React Aria's `Toggletip` and Spectrum's `ContextualHelp` are the
 * reference. Built on the primitives' Popover (non-modal): Escape and a press outside close it, focus stays on the button (`initialFocus`
 * off, so typing context is not lost) and returns to it, and the bubble's text sits in a polite live region so it is announced as it opens.
 * Open state is controlled (`open` + `onOpenChange`) or not (`defaultOpen`), as on `Popover`. Keep the text short and plain; a bubble that
 * needs a heading, sections or links is a `ContextualHelp`, one that holds a form or actions a `Popover`.
 */
declare function Toggletip<Payload = unknown>({ children, label, icon, trigger, className, contentClassName, arrow, side, sideOffset, align, alignOffset, container, ...rest }: ToggletipProps & Omit<Popover.Root.Props<Payload>, keyof ToggletipProps>): import("react/jsx-runtime").JSX.Element;
/** Connects a `Tooltip` with triggers that sit elsewhere in the tree (`handle` on the root and on each trigger), and opens it from code. */
declare const createTooltipHandle: typeof Tooltip$1.createHandle;
/** What `createTooltipHandle` returns: pass it as `handle` to the root and to each detached trigger. */
type TooltipHandle<Payload = unknown> = Tooltip$1.Handle<Payload>;
/**
 * One tooltip shown against any element, with no trigger of its own: for a long list that shares a single tooltip among
 * its rows (a grid's cells, a virtual list's labels) instead of mounting a tooltip per row. The caller decides when it
 * shows (`open`) and against what (`anchor`, usually the element under the pointer or with keyboard focus). The popup is
 * `aria-hidden` by default: what it shows must also reach screen readers another way (the element's own text or an
 * `aria-describedby` of the caller's). Looks like `TooltipContent`.
 */
declare function AnchoredTooltip({ anchor, open, children, side, align, sideOffset, arrow, className, container, "aria-hidden": ariaHidden, ...rest }: Omit<Tooltip$1.Popup.Props, "children"> & Pick<Tooltip$1.Positioner.Props, "align" | "side" | "sideOffset"> & Pick<Tooltip$1.Portal.Props, "container"> & {
  /** What the tooltip points at. Nothing shows without it. */
  anchor: Element | null;
  /** Whether it shows. */
  open: boolean;
  /** What it shows. */
  children?: React.ReactNode;
  /** Draw the arrow pointing at the anchor. @default true */
  arrow?: boolean;
  /** Hide the popup from the accessibility tree (the anchor already carries the text). @default true */
  "aria-hidden"?: boolean;
}): import("react/jsx-runtime").JSX.Element;
//#endregion
export { AnchoredTooltip, Toggletip, ToggletipLiveRegion, type ToggletipProps, Tooltip, TooltipContent, type TooltipHandle, TooltipProvider, TooltipTrigger, TooltipViewport, createTooltipHandle };