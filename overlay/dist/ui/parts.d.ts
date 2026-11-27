import { ReactNode } from "react";
//#region src/ui/parts.d.ts
export interface OverlayHeaderProps {
  /** Required: an overlay without an accessible name does not compile. */
  readonly title: ReactNode;
  /** Smaller text under the title; it becomes the popup's accessible description. */
  readonly description?: ReactNode;
  /**
   * Whether to show the × button (closes with `close-button`, so guards and busy apply).
   * @default true
   */
  readonly closeButton?: boolean;
  /** Extra controls on the right, before the ×. */
  readonly actions?: ReactNode;
  /** Extra classes on the header. */
  readonly className?: string;
}
/** The sticky header part of a preset overlay: the title (its accessible name), an optional description, actions and the × button. */
export declare function OverlayHeader({ title, description, closeButton, actions, className }: OverlayHeaderProps): import("react/jsx-runtime").JSX.Element;
/** The scrolling body part of a preset overlay, between `OverlayHeader` and `OverlayFooter`; keyboard-reachable so it can scroll. */
export declare function OverlayBody({ className, children }: {
  /** Extra classes on the body. */
  readonly className?: string;
  /** The overlay's main content. */
  readonly children?: ReactNode;
}): import("react/jsx-runtime").JSX.Element;
/** The sticky footer part of a preset overlay, holding its buttons right-aligned. */
export declare function OverlayFooter({ className, children }: {
  /** Extra classes on the footer. */
  readonly className?: string;
  /** The footer's buttons. */
  readonly children?: ReactNode;
}): import("react/jsx-runtime").JSX.Element;
/** The × glyph of the close buttons: an inline SVG sized by its host, hidden from assistive tech. */
export declare function CloseIcon(): import("react/jsx-runtime").JSX.Element;
/** The busy spinner (confirm's pending button): no size of its own, so the host (ui `Button`) sizes it; spins; hidden from assistive tech. */
export declare function SpinnerIcon(): import("react/jsx-runtime").JSX.Element;
//#endregion