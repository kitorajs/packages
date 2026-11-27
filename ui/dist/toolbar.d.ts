import { buttonVariants } from "./button.js";
import { DropdownMenu } from "./dropdown-menu.js";
import { Toggle, ToggleGroup, Toolbar as Toolbar$1 } from "@kitora/primitives/react";
import * as React from "react";
import { VariantProps } from "class-variance-authority";
//#region src/toolbar.d.ts
/**
 * How dense the bar is. `default`: `Button`-sized items (the `button` slot's sizes, `variant` and `size` per item). `compact`: a tighter bar
 * (2px inset and gap) whose items are square 28px tool buttons with 13px text and no `Button` chrome (no border, press nudge or weight): the look
 * the collections kit's item-array Toolbar has always had, kept here so both toolbars draw from one place.
 */
export declare const TOOLBAR_DENSITIES: readonly ["default", "compact"];
/** One of `TOOLBAR_DENSITIES`: `default` (`Button`-sized items) or `compact` (square 28px tool buttons). */
export type ToolbarDensity = (typeof TOOLBAR_DENSITIES)[number];
/**
 * The compact item look (`density="compact"`). Exported so a kit that also renders these items outside a toolbar (as a plain button another
 * row roves) draws the same pixels there. The pressed fill, text and inner shade read the `toolbar` slot like `ToolbarButton`'s.
 */
declare const toolbarCompactItemClass = "inline-flex h-7 min-w-7 items-center justify-center gap-1.5 rounded-md px-1.5 text-[13px] text-foreground/80 outline-none transition-colors hover:bg-accent hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/40 disabled:pointer-events-none disabled:opacity-40 aria-[pressed=true]:bg-[color:var(--dk-toolbar-pressed-bg,color-mix(in_oklab,var(--primary)_12%,transparent))] aria-[pressed=true]:text-[color:var(--dk-toolbar-pressed-fg,var(--primary))] aria-[pressed=true]:inset-shadow-[var(--dk-toolbar-pressed-shade,0_0_#0000)] aria-expanded:bg-accent [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4";
type ToolbarProps = Toolbar$1.Root.Props & {
  /** `compact` tightens the bar and turns its buttons and toggles into 28px tool buttons (see `ToolbarDensity`). @default "default" */
  density?: ToolbarDensity;
};
/**
 * A row (or column) of controls with ONE tab stop: Tab enters it once, the arrow keys along its `orientation` (mirrored in right to left)
 * move between its buttons, links, inputs, toggles and menu triggers, Home and End jump to the ends. A disabled button stays focusable
 * (`aria-disabled`) unless it sets `focusableWhenDisabled={false}`. The parts are the primitives' `Toolbar.*`; `ToolbarButton` takes
 * `Button`'s `variant` and `size`, so a toggle, a menu trigger or a split button can render through it with `render`.
 */
declare function Toolbar({ className, density, ...props }: ToolbarProps): import("react/jsx-runtime").JSX.Element;
/** A set of related items: they share a gap, and `disabled` disables all of them. */
declare function ToolbarGroup({ className, ...props }: Toolbar$1.Group.Props): import("react/jsx-runtime").JSX.Element;
type ToolbarButtonProps = Toolbar$1.Button.Props & Pick<VariantProps<typeof buttonVariants>, "variant" | "size"> & {
  /** This item's density; defaults to its `Toolbar`'s. A kit that always draws compact items sets it so a bar of another density does not restyle them. */
  density?: ToolbarDensity;
};
/**
 * A button. Pressed toggles read as such (`aria-pressed` or `data-pressed`), and a disabled one stays in the tab order but looks and acts disabled.
 * In a `density="compact"` bar it is a 28px tool button and `variant` / `size` do not apply.
 */
declare function ToolbarButton({ className, variant, size, density: densityProp, ...props }: ToolbarButtonProps): import("react/jsx-runtime").JSX.Element;
type ToolbarToggleProps<Value extends string = string> = Omit<ToolbarButtonProps, "value" | "defaultValue" | "onChange" | "render"> & Pick<Toggle.Props<Value>, "pressed" | "defaultPressed" | "onPressedChange" | "value">;
/**
 * A two-state button (`aria-pressed`) that is one stop of the bar: Bold, Italic, Wrap. Base UI's composition, `Toolbar.Button` rendering a
 * `Toggle`, so the toolbar owns the focus and the toggle owns the state; it draws as `ToolbarButton` with the toolbar slot's pressed fill. Pressed
 * is controlled (`pressed` + `onPressedChange`) or not (`defaultPressed`). Inside a `ToolbarToggleGroup`, `value` names it and the group holds the state.
 */
declare function ToolbarToggle<Value extends string = string>({ pressed, defaultPressed, onPressedChange, value, ...props }: ToolbarToggleProps<Value>): import("react/jsx-runtime").JSX.Element;
/**
 * A set of toggles sharing one value (`multiple` or a single choice; `value` + `onValueChange` controlled, `defaultValue` not). It is the
 * primitives' `ToggleGroup` inside the toolbar, which hands its toggles to the toolbar's roving focus: each `ToolbarToggle` in it is a stop of the
 * bar, not a nested tab stop. It follows the toolbar's orientation unless given its own.
 */
declare function ToolbarToggleGroup<Value extends string = string>({ className, orientation, ...props }: ToggleGroup.Props<Value>): import("react/jsx-runtime").JSX.Element;
/** Free space that pushes the items after it to the far end of the bar (give the `Toolbar` a width, e.g. `w-full`, for it to have room). Hidden from assistive technology. */
declare function ToolbarSpacer({ className, ...props }: React.ComponentProps<"div">): import("react/jsx-runtime").JSX.Element;
/** A link styled like a ghost button. */
declare function ToolbarLink({ className, ...props }: Toolbar$1.Link.Props): import("react/jsx-runtime").JSX.Element;
/** A text field. Its arrow keys move its caret; they hand over to the toolbar once the caret is at the edge of the text. */
declare function ToolbarInput({ className, ...props }: Toolbar$1.Input.Props): import("react/jsx-runtime").JSX.Element;
/** A divider between items, across the toolbar. */
declare function ToolbarSeparator({ className, density: densityProp, ...props }: Toolbar$1.Separator.Props & {
  /** The separator's size, shorter in a `compact` bar; defaults to the bar's density. */
  density?: ToolbarDensity;
}): import("react/jsx-runtime").JSX.Element;
interface ToolbarOverflowItemBase {
  /** A stable key, also what `onOverflowChange` reports. */
  id: string;
  /** The accessible name and the menu text; the bar shows it as text unless `icon` is set and `showLabel` is not. */
  label: string;
  /** An icon. With it the bar item is icon-only (named by `label`) unless `showLabel`; the menu item shows icon and label. */
  icon?: React.ReactNode;
  /** Show `label` as text beside `icon` on the bar too. */
  showLabel?: boolean;
  /** Whether the item is disabled, on the bar and in the menu. */
  disabled?: boolean;
}
/** A command: a button on the bar, a menu item in the overflow menu. */
interface ToolbarOverflowAction extends ToolbarOverflowItemBase {
  /** Marks a command; the default when `kind` is left out. */
  kind?: "action";
  /** Called when the button is pressed or the menu item chosen. */
  onSelect?: () => void;
}
/** A two-state command: a toggle (`aria-pressed`) on the bar, a checkbox item in the menu, one state for both. Controlled (`pressed`) or not (`defaultPressed`). */
interface ToolbarOverflowToggle extends ToolbarOverflowItemBase {
  /** Marks a two-state command. */
  kind: "toggle";
  /** Whether it is pressed (controlled). */
  pressed?: boolean;
  /** Whether it starts pressed (uncontrolled). */
  defaultPressed?: boolean;
  /** Called with the new state when it is pressed, on the bar or in the menu. */
  onPressedChange?: (pressed: boolean) => void;
}
/** A divider: a `ToolbarSeparator` on the bar, a menu separator in the menu (dropped at either end of the bar or the menu, and when doubled). */
interface ToolbarOverflowSeparator {
  /** Marks a divider. */
  kind: "separator";
  /** A stable key. */
  id: string;
}
/** One item of `ToolbarOverflow`'s `items`: a command, a two-state toggle or a separator. */
type ToolbarOverflowEntry = ToolbarOverflowAction | ToolbarOverflowToggle | ToolbarOverflowSeparator;
type DropdownMenuRootProps = React.ComponentProps<typeof DropdownMenu>;
type ToolbarOverflowProps = Omit<React.ComponentProps<"div">, "children"> & Pick<DropdownMenuRootProps, "open" | "defaultOpen" | "onOpenChange"> & {
  /** The items in order, drawn on the bar while they fit and in the More menu once they do not. */
  items: readonly ToolbarOverflowEntry[];
  /** The More trigger's accessible name. @default "More" */
  moreLabel?: string;
  /** The More trigger's icon. @default a horizontal ellipsis */
  moreIcon?: React.ReactNode;
  /** Called with the ids of the items in the menu whenever that set changes (separators left out). */
  onOverflowChange?: (hiddenIds: string[]) => void;
};
/**
 * Items of a `Toolbar` that collapse into a trailing "More" menu when the bar is too narrow (opt-in; a bar without it is unchanged). It fills
 * the rest of the bar (`flex-1`), so give the `Toolbar` a width (`w-full`, a `max-w-*`) for there to be something to fit; a vertical bar
 * fits heights the same way. The fitted items keep their order and the overflowed ones continue it in the menu: the bar stays one tab stop,
 * arrows walk the fitted items then the More trigger, and if the focused item overflows, focus moves to the trigger. Toggles keep their
 * state while they move between bar and menu. The More menu's open state is controlled (`open` + `onOpenChange`) or not (`defaultOpen`).
 */
declare function ToolbarOverflow({ items, moreLabel, moreIcon, onOverflowChange, open, defaultOpen, onOpenChange, className, ...props }: ToolbarOverflowProps): import("react/jsx-runtime").JSX.Element;
//#endregion
export { Toolbar, ToolbarButton, type ToolbarButtonProps, ToolbarGroup, ToolbarInput, ToolbarLink, ToolbarOverflow, type ToolbarOverflowAction, type ToolbarOverflowEntry, type ToolbarOverflowProps, type ToolbarOverflowSeparator, type ToolbarOverflowToggle, type ToolbarProps, ToolbarSeparator, ToolbarSpacer, ToolbarToggle, ToolbarToggleGroup, type ToolbarToggleProps, toolbarCompactItemClass };