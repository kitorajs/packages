import { ButtonHTMLAttributes, ReactNode, Ref } from "react";
//#region src/ui/toolbar.d.ts
/** Which way a toolbar lays out its controls and which arrow keys rove them. */
export declare const TOOLBAR_ORIENTATIONS: readonly ["horizontal", "vertical"];
/** `horizontal` (←/→) or `vertical` (↑/↓). */
export type ToolbarOrientation = (typeof TOOLBAR_ORIENTATIONS)[number];
export interface ToolbarProps {
  /** Accessible name of the toolbar. */
  readonly "aria-label": string;
  /** Which way the controls run; also picks the arrow keys. @default "horizontal" */
  readonly orientation?: ToolbarOrientation;
  /** Whether focus wraps from the last control to the first (off by default, as APG suggests). @default false */
  readonly loop?: boolean;
  /** Class names for the bar. */
  readonly className?: string;
  /** The controls: buttons, toggles, toggle groups, separators and menus. */
  readonly children: ReactNode;
}
/** See the file header. A horizontal bar spans its container (`w-auto`, where ui's bar is `w-fit`), as this kit's toolbar always has. */
export declare function Toolbar({ orientation, loop, className, children, ...aria }: ToolbarProps): import("react/jsx-runtime").JSX.Element;
export interface ToolbarButtonProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, "type"> {
  /** Ref to the button element. */
  readonly ref?: Ref<HTMLButtonElement>;
}
/**
 * A button in a toolbar (also the trigger to give a `Menu` inside one). A disabled one is skipped by the arrow keys; outside a `Toolbar` it is a
 * plain styled button.
 */
export declare function ToolbarButton({ className, ref, ...props }: ToolbarButtonProps): import("react/jsx-runtime").JSX.Element;
export interface ToolbarToggleProps extends Omit<ToolbarButtonProps, "onChange"> {
  /** Controlled pressed state; leave undefined to let the toggle keep its own, seeded by `defaultPressed`. */
  readonly pressed?: boolean;
  /** Whether the toggle starts pressed when uncontrolled. @default false */
  readonly defaultPressed?: boolean;
  /** Called when the toggle is pressed or released, with the new state. */
  readonly onPressedChange?: (pressed: boolean) => void;
}
/** A two-state button (`aria-pressed`): Bold, Italic, Wrap. `value` is the toggle's value (what it is called in a `ToggleGroup`). */
export declare function ToolbarToggle({ pressed, defaultPressed, onPressedChange, className, ref, value, ...props }: ToolbarToggleProps): import("react/jsx-runtime").JSX.Element;
/** One choice of a toggle group. */
export interface ToolbarChoice {
  readonly value: string;
  readonly label: string;
  readonly icon?: ReactNode;
  readonly disabled?: boolean;
}
export interface ToolbarToggleGroupProps {
  /** `single`: pressing one releases the others (alignment); `multiple`: independent (marks). */
  readonly type: "single" | "multiple";
  /** The buttons of the group. */
  readonly choices: readonly ToolbarChoice[];
  /** Controlled pressed values; leave undefined to let the group keep its own, seeded by `defaultValue`. */
  readonly value?: readonly string[];
  /** Values pressed at the start when uncontrolled. @default [] */
  readonly defaultValue?: readonly string[];
  /** Called when the pressed values change, with the new values. */
  readonly onValueChange?: (value: string[]) => void;
  /** Name of the group for assistive tech ("Alignment"). */
  readonly label: string;
  /** Whether to show the text label next to the icon; off, the buttons are icon only and the label is the accessible name. @default false */
  readonly showLabels?: boolean;
}
/** A set of toggle buttons that share one value; each button is its own stop in the toolbar's roving order. */
export declare function ToolbarToggleGroup({ type, choices, value, defaultValue, onValueChange, label, showLabels }: ToolbarToggleGroupProps): import("react/jsx-runtime").JSX.Element;
/** A divider between control groups (`role="separator"`, perpendicular to the toolbar). */
export declare function ToolbarSeparator(): import("react/jsx-runtime").JSX.Element;
/** Free space that pushes the following controls to the far end. */
export declare function ToolbarSpacer(): import("react/jsx-runtime").JSX.Element;
//#endregion