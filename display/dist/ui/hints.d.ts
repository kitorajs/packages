import { ReactElement, ReactNode } from "react";
import { Kbd } from "@kitora/keyboard";
//#region src/ui/hints.d.ts
type Side = "top" | "bottom" | "left" | "right";
export interface HintProps {
  /** The element the tooltip describes; must accept a ref and focus (a button, a link, a focusable span). */
  readonly children: ReactElement;
  /** What the tooltip says. */
  readonly content: ReactNode;
  /** A binding in the keyboard kit's grammar (`Mod+K`, `g i`), drawn after the text. */
  readonly shortcut?: string;
  /**
   * Which side of the element the tooltip opens on.
   * @default "top"
   */
  readonly side?: Side;
  /**
   * Open delay in ms.
   * @default 400
   */
  readonly delay?: number;
}
/** A tooltip around any focusable element, with an optional keyboard shortcut after the text. */
export declare function Hint({ children, content, shortcut, side, delay }: HintProps): import("react/jsx-runtime").JSX.Element;
/** A focusable (i) with a tooltip, for explaining a term or a metric. */
export declare function InfoHint({ content, label, side, className }: {
  /** What the tooltip says. */
  readonly content: ReactNode;
  /**
   * Accessible name of the (i) button.
   * @default "More info"
   */
  readonly label?: string;
  /**
   * Which side of the button the tooltip opens on.
   * @default "top"
   */
  readonly side?: Side;
  /** Class for the (i) button. */
  readonly className?: string;
}): import("react/jsx-runtime").JSX.Element;
export interface PreviewCardProps {
  /** The element that opens the card (a link, a name). */
  readonly children: ReactElement;
  /** What the card shows. */
  readonly content: ReactNode;
  /**
   * Which side of the trigger the card opens on.
   * @default "bottom"
   */
  readonly side?: Side;
  /**
   * Width in px.
   * @default 288
   */
  readonly width?: number;
  /**
   * Open delay in ms.
   * @default 500
   */
  readonly delay?: number;
}
/** A hover card for a rich preview (a person, a link); opens on hover and on keyboard focus after a delay. */
export declare function PreviewCard({ children, content, side, width, delay }: PreviewCardProps): import("react/jsx-runtime").JSX.Element;
//#endregion
export { Kbd };