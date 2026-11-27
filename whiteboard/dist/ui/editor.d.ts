import { WhiteboardRootProps } from "../react/context.js";
import "../react/index.js";
import { WhiteboardToolbarProps } from "./board-controls.js";
import { ReactNode } from "react";
//#region src/ui/editor.d.ts
/**
 * Dark mode for a board drawn in light colours: invert lightness and turn hues back, the way
 * Excalidraw does, so saved files and exports stay light while the screen follows the theme.
 */
export declare const DARK_CANVAS_CLASS = "dark:[filter:invert(0.92)_hue-rotate(180deg)]";
/** One class per part of `WhiteboardEditor`, merged after the preset's own. */
export interface WhiteboardEditorClassNames {
  readonly grid?: string;
  readonly canvas?: string;
  readonly shapes?: string;
  readonly selection?: string;
  readonly marquee?: string;
  readonly textEditor?: string;
  readonly toolbar?: string;
  readonly stylePanel?: string;
  readonly zoom?: string;
  readonly menu?: string;
}
export interface WhiteboardEditorProps extends WhiteboardRootProps {
  /**
   * Whether to show the tool bar at the top.
   * @default true
   */
  readonly toolbar?: boolean;
  /**
   * Whether to show the style panel for the selection.
   * @default true
   */
  readonly stylePanel?: boolean;
  /**
   * Whether to show the ⋯ file menu.
   * @default true
   */
  readonly menu?: boolean;
  /**
   * Whether to show the zoom and undo controls.
   * @default true
   */
  readonly zoomControls?: boolean;
  /**
   * Whether to draw the dot grid behind the board.
   * @default true
   */
  readonly grid?: boolean;
  /**
   * A class per part, merged after the preset's own.
   * @default {}
   */
  readonly classNames?: WhiteboardEditorClassNames;
  /** Extra overlay content (a title, a share button), placed over the board. */
  readonly overlay?: ReactNode;
  /** Called with load and export errors from the menu. */
  readonly onFileError?: (message: string) => void;
  /** Replace the tool bar's icons or labels (see `WhiteboardToolbar`). */
  readonly toolMeta?: WhiteboardToolbarProps["toolMeta"];
}
/** The ready-made whiteboard: root, grid, canvas, tool bar, style panel, zoom controls and file menu, each part optional. */
export declare function WhiteboardEditor({ toolbar, stylePanel, menu, zoomControls, grid, classNames, overlay, onFileError, toolMeta, className, children, keymap, fitOnMount, ...root }: WhiteboardEditorProps): import("react/jsx-runtime").JSX.Element;
//#endregion