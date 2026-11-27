import { Shape, ShapeKind } from "../core/shapes.js";
import { BoardDoc } from "../core/doc.js";
import { TextMeasurer } from "../core/text.js";
import { Keymap } from "../core/keys.js";
import { BoardOptions, BoardState, BoardStore, Tool } from "../core/board.js";
import { BoardFiles } from "../dom/files.js";
import { ComponentPropsWithoutRef, ReactNode } from "react";
//#region src/react/context.d.ts
/** Replace how one kind of shape draws on the canvas (the exporter takes the matching `describe`). */
export type ShapeRenderer = (props: {
  readonly shape: Shape;
  readonly editing: boolean;
  readonly measurer: TextMeasurer;
}) => ReactNode;
/** Custom renderers by shape kind; a kind left out draws with `DefaultShape`. */
export type ShapeRenderers = Readonly<Partial<Record<ShapeKind, ShapeRenderer>>>;
/** What `WhiteboardRoot` shares with the parts below it; read it with `useWhiteboard`. */
export interface WhiteboardContextValue {
  /** The board engine. */
  readonly store: BoardStore;
  /** Measures text for wrapping on the canvas and in exports. */
  readonly measurer: TextMeasurer;
  /** Custom renderers by shape kind. */
  readonly renderers: ShapeRenderers;
  /** Where exports go and opened files come from (`useBoardActions` reads it). */
  readonly files: BoardFiles;
  /** The board's size on screen, in pixels (0 × 0 until first measured). */
  readonly viewport: {
    readonly w: number;
    readonly h: number;
  };
  /** Space is held: the next drag pans. */
  readonly panKey: boolean;
  /** Whether the board is read-only. */
  readonly readOnly: boolean;
}
/** Read the board context (store, measurer, renderers, files, viewport); throws outside `WhiteboardRoot`. */
export declare function useWhiteboard(): WhiteboardContextValue;
/** Subscribe to a slice of board state; re-renders only when the slice changes (by reference). */
export declare function useBoardState<T>(select: (state: BoardState) => T, store?: BoardStore): T;
/** A store that lives as long as the component. Options are read once, like `useState`'s initialiser. */
export declare function useBoardStore(options?: BoardOptions): BoardStore;
export interface WhiteboardRootProps extends Omit<ComponentPropsWithoutRef<"div">, "onChange" | "children"> {
  /** Bring your own store (shared with panels elsewhere on the page); one is created otherwise. */
  readonly store?: BoardStore;
  /** Options for the store created here (ignored with `store`). */
  readonly options?: BoardOptions;
  /** Controlled document: the board shows this and reports edits through `onDocChange`. */
  readonly doc?: BoardDoc;
  /** Uncontrolled starting document (same as `options.doc`; ignored with `doc` or `store`). */
  readonly defaultDoc?: BoardDoc;
  /** Called when the document changes, with the new document. */
  readonly onDocChange?: (doc: BoardDoc) => void;
  /** Controlled selection (shape ids); report changes through `onSelectionChange`. */
  readonly selection?: ReadonlySet<string>;
  /** Called when the selection changes, with the selected shape ids. */
  readonly onSelectionChange?: (ids: ReadonlySet<string>) => void;
  /** Controlled active tool; report changes through `onToolChange`. Uncontrolled: `options.tool`. */
  readonly tool?: Tool;
  /** Called when the active tool changes, with the new tool. */
  readonly onToolChange?: (tool: Tool) => void;
  /**
   * The file adapter behind exports and "Open…": browser downloads and the file picker.
   * @default `browserBoardFiles`
   */
  readonly files?: BoardFiles;
  /**
   * Key bindings for board commands (the arrow-key nudges are fixed).
   * @default `DEFAULT_KEYMAP`
   */
  readonly keymap?: Keymap;
  /**
   * Custom renderers by shape kind; by default none, so every kind draws with `DefaultShape`.
   * @default `NO_RENDERERS`
   */
  readonly renderers?: ShapeRenderers;
  /** Measures text for wrapping; falls back to `options.measurer`, then a canvas measurer. */
  readonly measurer?: TextMeasurer;
  /**
   * Disable editing: pointer gestures only pan and select, keys only zoom.
   * @default false
   */
  readonly readOnly?: boolean;
  /**
   * Zoom to fit the content once the board first has a size.
   * @default false
   */
  readonly fitOnMount?: boolean;
  /**
   * Accessible name of the board region.
   * @default "Whiteboard"
   */
  readonly label?: string;
  /** The board's parts: the canvas, grid, text editor and any controls. */
  readonly children?: ReactNode;
}
/**
 * The whiteboard's root: owns (or adopts) a board store, measures the viewport, routes keys through the
 * keymap and shares it all with the parts inside. Unstyled; it renders a focusable `role="application"` div.
 */
export declare function WhiteboardRoot({ store: given, options, doc, defaultDoc, onDocChange, selection, onSelectionChange, tool, onToolChange, files, keymap, renderers, measurer: givenMeasurer, readOnly, fitOnMount, label, children, onKeyDown, onKeyUp, ...rest }: WhiteboardRootProps): import("react/jsx-runtime").JSX.Element;
//#endregion