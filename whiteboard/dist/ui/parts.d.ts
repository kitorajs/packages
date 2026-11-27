import { ComponentProps, ReactNode } from "react";
//#region src/ui/parts.d.ts
/** The floating card every board control sits on. */
export declare const PANEL_CLASS = "rounded-lg border border-border/80 bg-popover/95 text-popover-foreground shadow-[0_1px_2px_rgb(0_0_0/0.06),0_4px_16px_-4px_rgb(0_0_0/0.12)] backdrop-blur-sm";
/** The floating card (`PANEL_CLASS`) a board control sits on, as a div. */
export declare function Panel({ className, ...rest }: ComponentProps<"div">): import("react/jsx-runtime").JSX.Element;
export interface ToolbarPanelProps extends Omit<ComponentProps<"div">, "role" | "ref"> {
  /** Accessible name of the toolbar. */
  readonly label: string;
  /**
   * Which arrow keys move between the buttons.
   * @default "horizontal"
   */
  readonly orientation?: "horizontal" | "vertical";
}
/** A panel that is a WAI-ARIA toolbar: Tab lands on one button, the arrows, Home and End move between them. */
export declare function ToolbarPanel({ label, orientation, className, ...rest }: ToolbarPanelProps): import("react/jsx-runtime").JSX.Element;
export interface IconButtonProps extends Omit<ComponentProps<"button">, "children"> {
  /** Accessible name, also shown in the tooltip. */
  readonly label: string;
  /** The shortcut as a binding in the keyboard kit's grammar ("Mod+Z", "Shift+Enter"), drawn as key caps. */
  readonly shortcut?: string;
  /** Whether the button is pressed (the active tool or a toggled option). */
  readonly active?: boolean;
  /**
   * Which side of the button the tooltip opens on.
   * @default "bottom"
   */
  readonly side?: "top" | "bottom" | "left" | "right";
  /** The icon. */
  readonly children: ReactNode;
}
/**
 * A 28px icon button: ui's `IconButton` with the board's look, a tooltip naming it and its key (drawn
 * as keyboard-kit key caps), and a roving-focus item inside a `ToolbarPanel`. `data-active` stays for
 * hosts that style or query pressed tools by it.
 */
export declare function IconButton({ label, shortcut, active, side, className, children, ...rest }: IconButtonProps): import("react/jsx-runtime").JSX.Element;
/**
 * The "No fill" toggle beside the fill swatches: a chip with a red slash. Colours themselves are
 * pickers' `ColorSwatches`; "none" is not a colour, so it is its own button.
 */
export declare function NoFillButton({ active, onClick }: {
  /** Whether "no fill" is the current fill. */
  readonly active: boolean;
  /** Called when the button is pressed. */
  readonly onClick: () => void;
}): import("react/jsx-runtime").JSX.Element;
/** A thin separator between groups of controls in a panel or toolbar. */
export declare function Divider({ vertical }: {
  /**
   * Whether the line is vertical (between buttons in a row) rather than horizontal.
   * @default true
   */
  readonly vertical?: boolean;
}): import("react/jsx-runtime").JSX.Element;
/** A labelled row inside a panel. */
export declare function Field({ label, children }: {
  /** The row's caption. */
  readonly label: string;
  /** The row's controls. */
  readonly children: ReactNode;
}): import("react/jsx-runtime").JSX.Element;
//#endregion