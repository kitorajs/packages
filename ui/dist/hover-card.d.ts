import { PositionerPassthrough } from "./utils.js";
import { PreviewCard } from "@kitora/primitives/react";
//#region src/hover-card.d.ts
/** A card that previews what a link points to while the pointer rests on it or it has keyboard focus; `PreviewCard.Root` from @kitora/primitives. */
declare function HoverCard<Payload = unknown>({ ...props }: PreviewCard.Root.Props<Payload>): import("react/jsx-runtime").JSX.Element;
/** The link or element that opens the hover card on hover or focus; takes `asChild` as well as `render`. */
declare function HoverCardTrigger<Payload = unknown>({ asChild, children, ...props }: PreviewCard.Trigger.Props<Payload> & {
  /** Whether the single child element renders in place of the part's own element, with the part's props merged onto it (the Radix-style spelling of `render`). */
  asChild?: boolean;
}): import("react/jsx-runtime").JSX.Element;
/** An overlay behind the hover card. */
declare function HoverCardBackdrop({ className, ...props }: PreviewCard.Backdrop.Props): import("react/jsx-runtime").JSX.Element;
/** An arrow on the card pointing at its trigger (`arrow` on `HoverCardContent` adds it): the dropdown menu's arrow, `POPUP_ARROW_CLASS`. */
declare function HoverCardArrow({ className, ...props }: PreviewCard.Arrow.Props): import("react/jsx-runtime").JSX.Element;
/** The content of a hover card opened by several triggers: it animates between them (`morph` on `HoverCardContent` adds it). */
declare function HoverCardViewport({ className, ...props }: PreviewCard.Viewport.Props): import("react/jsx-runtime").JSX.Element;
/** The hover card's popup, portalled and placed against its trigger, with an optional backdrop, arrow and morph between triggers. */
declare function HoverCardContent({ className, side, sideOffset, align, alignOffset, anchor, backdrop, arrow, morph, container, children, ...rest }: PreviewCard.Popup.Props & Pick<PreviewCard.Positioner.Props, "align" | "alignOffset" | "side" | "sideOffset" | "anchor"> & PositionerPassthrough<PreviewCard.Positioner.Props> & Pick<PreviewCard.Portal.Props, "container"> & {
  /** Draw an overlay behind the card. @default false */
  backdrop?: boolean;
  /** Draw an arrow pointing at the trigger (the dropdown menu's arrow). @default false */
  arrow?: boolean;
  /** One card opened by several triggers (`handle` and `payload`): animate the move and the content change between them. @default false */
  morph?: boolean;
}): import("react/jsx-runtime").JSX.Element;
/** Connects a `HoverCard` with triggers that sit elsewhere in the tree (`handle` on the root and on each trigger), and opens it from code. */
declare const createHoverCardHandle: typeof PreviewCard.createHandle;
/** A handle made by `createHoverCardHandle`, passed as `handle` to the hover card and its detached triggers. */
type HoverCardHandle<Payload = unknown> = PreviewCard.Handle<Payload>;
//#endregion
export { HoverCard, HoverCardArrow, HoverCardBackdrop, HoverCardContent, type HoverCardHandle, HoverCardTrigger, HoverCardViewport, createHoverCardHandle };