import { BoardCommand, Keymap } from "../core/keys.js";
import { Tool } from "../core/board.js";
import { BoardActions } from "../react/actions.js";
import "../react/index.js";
import { ReactNode } from "react";
//#region src/ui/board-controls.d.ts
/** Each tool's icon and name, in TOOLS order. */
export declare const TOOL_META: { readonly [T in Tool]: ToolMeta; };
/** The first key bound to `command`, as display text for this platform ("⇧⌘Z" / "Ctrl+Shift+Z"). */
export declare function shortcutLabel(command: BoardCommand, keymap?: Keymap): string | undefined;
/** One tool's button content: its accessible name and its icon. */
export interface ToolMeta {
  readonly label: string;
  readonly icon: ReactNode;
}
export interface WhiteboardToolbarProps {
  /**
   * The tool buttons to show, in order.
   * @default ["select", "hand", "rect", "ellipse", "diamond", "line", "arrow", "text", "sticky", "draw"]
   */
  readonly tools?: readonly Tool[];
  /** Replace the label or icon of any tool (merged over `TOOL_META`). */
  readonly toolMeta?: { readonly [T in Tool]?: ToolMeta; };
  /** The keymap whose shortcuts the buttons show (pass the board's own); `DEFAULT_KEYMAP` when omitted. */
  readonly keymap?: Keymap;
  /** Class for the toolbar panel. */
  readonly className?: string;
  /** Extra buttons at the end of the bar. */
  readonly children?: ReactNode;
}
/** The tool bar: a keep-tool lock and one button per tool, with tooltips that show each tool's shortcut. */
export declare function WhiteboardToolbar({ tools, toolMeta, keymap, className, children }: WhiteboardToolbarProps): import("react/jsx-runtime").JSX.Element;
/** Stroke colours offered by the style panel. */
export declare const STROKE_COLORS: readonly ["#1e293b", "#e03131", "#2f9e44", "#1971c2", "#f08c00", "#9c36b5"];
/** The `fill` value that draws no fill (the shape stays transparent inside). */
export declare const NO_FILL = "none";
/** Fill colours ("none" first). */
export declare const FILL_COLORS: readonly ["none", "#ffc9c9", "#b2f2bb", "#a5d8ff", "#ffec99", "#eebefa"];
/** Stroke widths offered by the style panel, in world units. */
export declare const STROKE_WIDTHS: readonly [1, 2, 4];
/** Font sizes offered by the style panel, in world units. */
export declare const FONT_SIZES: readonly [12, 16, 20, 28];
/**
 * Style for the selection (or for the next shape, while a drawing tool is active), plus arrange
 * actions. Hidden when there is nothing to style.
 */
export declare function WhiteboardStylePanel({ className, keymap }: {
  /** Class for the panel. */
  readonly className?: string;
  /** The keymap whose shortcuts the arrange buttons show (pass the board's own); `DEFAULT_KEYMAP` when omitted. */
  readonly keymap?: Keymap;
}): import("react/jsx-runtime").JSX.Element | null;
/** Undo / redo and zoom: −, the percentage (click resets to 100 %), +, fit. */
export declare function WhiteboardZoomControls({ className, keymap }: {
  /** Class for the wrapper around the zoom and history panels. */
  readonly className?: string;
  /** The keymap whose shortcuts the buttons show (pass the board's own); `DEFAULT_KEYMAP` when omitted. */
  readonly keymap?: Keymap;
}): import("react/jsx-runtime").JSX.Element;
export interface WhiteboardMenuProps {
  /** Class for the menu's trigger button. */
  readonly className?: string;
  /** Override the default file actions (e.g. to route exports through your server). */
  readonly actions?: BoardActions;
  /** Called with a load error ("not a whiteboard file", …) so the host can toast it. */
  readonly onError?: (message: string) => void;
  /** Extra items at the end of the menu. */
  readonly children?: ReactNode;
}
/** The ⋯ menu: open and save JSON, export SVG and PNG, clear the board. */
export declare function WhiteboardMenu({ className, actions: given, onError, children }: WhiteboardMenuProps): import("react/jsx-runtime").JSX.Element;
/**
 * The styled controls as one compound namespace: `WhiteboardControls.Toolbar`, `.StylePanel`,
 * `.Zoom` and `.Menu`. Each reads the board in context, so place them anywhere inside a root.
 */
export declare const WhiteboardControls: {
  readonly Toolbar: typeof WhiteboardToolbar;
  readonly StylePanel: typeof WhiteboardStylePanel;
  readonly Zoom: typeof WhiteboardZoomControls;
  readonly Menu: typeof WhiteboardMenu;
};
//#endregion