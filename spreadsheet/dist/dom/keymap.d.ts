import { CellAddr } from "../core/address.js";
import { SpreadsheetStore } from "../core/store.js";
import { KeyStroke, Platform } from "@kitora/keyboard";
//#region src/dom/keymap.d.ts
/** What the grid gives a keymap besides the store. */
export interface GridKeyContext {
  /** Rows one PageDown moves (what fits on screen). */
  readonly pageRows: number;
  /** Scroll a cell into view beside the frozen panes. */
  readonly reveal: (addr: CellAddr) => void;
  /** The platform `Mod` resolves for (Cmd on `mac`, Ctrl elsewhere). */
  readonly platform: Platform;
}
/** Handle one key press; true when handled (the caller prevents the default). */
export type GridKeymap = (stroke: KeyStroke, store: SpreadsheetStore, ctx: GridKeyContext) => boolean;
/** One grid shortcut: a keyboard-kit binding string (one chord) and what it does. `run` returning false leaves the key to the browser. */
export interface GridKeyBinding {
  readonly keys: string;
  /** What the key does, for a shortcut reference. */
  readonly title: string;
  readonly run: (store: SpreadsheetStore, ctx: GridKeyContext, stroke: KeyStroke) => boolean | void;
}
/** What runs when no binding matched (the default types into the cell). */
export type GridKeyFallback = GridKeymap;
/** The default table: the Excel / Sheets keys. Order matters only between overlapping chords (the first match wins). */
export declare const GRID_KEY_BINDINGS: readonly GridKeyBinding[];
/** The default fallback: a printable character typed without Ctrl/Cmd/Alt (AltGr characters count) replaces the cell. */
export declare const typeToEdit: GridKeyFallback;
/**
 * Compile a binding table into a keymap. Bindings are parsed once, here (a malformed one throws the
 * keyboard kit's `BindingParseError` at once, not on the first key press); each must be one chord.
 */
export declare function gridKeymap(bindings: readonly GridKeyBinding[], fallback?: GridKeyFallback): GridKeymap;
/** Excel / Sheets keys: `GRID_KEY_BINDINGS` plus typing to replace. */
export declare const defaultGridKeymap: GridKeymap;
//#endregion