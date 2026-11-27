import { PopupPlacement, PopupPoint, PopupPositioner } from "../core/placement.js";
import "../core/index.js";
import { CSSProperties, ReactNode } from "react";
//#region src/react/popup.d.ts
export interface PopupProps {
  /** Whether the popup shows; it renders nothing while closed. */
  readonly open: boolean;
  /** The element or point the popup is placed against. */
  readonly anchor: Element | PopupPoint | null;
  /** Which side of the anchor the popup opens on, and how it aligns. @default "bottom-start" */
  readonly placement?: PopupPlacement;
  /** Whether the popup is at least as wide as the anchor (selects, comboboxes). @default false */
  readonly matchWidth?: boolean;
  /** Called on a press outside the anchor and the popup tree. */
  readonly onOutside?: () => void;
  /** The placement engine: the default flips and clamps; swap in floating-ui or your own. @default `placePopup` */
  readonly positioner?: PopupPositioner;
  /** Class names for the popup element. */
  readonly className?: string;
  /** Inline style for the popup element, merged over its position. */
  readonly style?: CSSProperties;
  /** The popup's content. */
  readonly children: ReactNode;
}
/** See the file header. Renders nothing while closed. */
export declare function Popup({ open, anchor, placement, matchWidth, onOutside, positioner, className, style, children }: PopupProps): import("react").ReactPortal | null;
/** The popup tree id of the nearest popup (for a component that opens its own popup and must count as inside). */
export declare function usePopupTree(): string | null;
/**
 * The paint-band z-index of the overlay layer. A popup another engine renders (the menus run on `@kitora/primitives`' `Menu` parts) puts
 * it on its positioner so it stacks with every other Kitora overlay, as this file's `Popup` does.
 */
export declare function overlayZIndex(): string;
//#endregion