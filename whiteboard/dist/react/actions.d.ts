import { TextMeasurer } from "../core/text.js";
import { SvgExportOptions } from "../core/export.js";
import { BoardStorage } from "../core/serialize.js";
import { BoardStore } from "../core/board.js";
import { BoardFiles } from "../dom/files.js";
//#region src/react/actions.d.ts
/** File actions bound to one board: SVG, PNG and JSON export and import, plus save and load through a `BoardStorage`. */
export interface BoardActions {
  /** The board (or the selection, with `selectionOnly`) as an SVG string. */
  toSvg(options?: {
    readonly selectionOnly?: boolean;
    readonly background?: string;
  }): string;
  toPng(options?: {
    readonly selectionOnly?: boolean;
    readonly background?: string;
    readonly scale?: number;
  }): Promise<Blob>;
  downloadSvg(filename?: string): void | Promise<void>;
  downloadPng(filename?: string): Promise<void>;
  toJson(): string;
  /** Replace the board with a saved file; one undo step. Returns the parse error, or null. */
  loadJson(json: string): string | null;
  downloadJson(filename?: string): void | Promise<void>;
  /** Open a .json file from disk. Resolves with the parse error, null on success or cancel. */
  openJson(): Promise<string | null>;
  save(storage: BoardStorage, key: string): Promise<void>;
  /** Load from storage; resolves "empty" when nothing is saved under `key`. */
  load(storage: BoardStorage, key: string): Promise<string | null>;
}
/**
 * The file actions for `store`. `describe` swaps how shapes become SVG in exports (pair it with the
 * canvas renderers); `files` swaps where files go and come from (default: the browser).
 */
export declare function boardActions(store: BoardStore, measurer: TextMeasurer, describe?: SvgExportOptions["describe"], files?: BoardFiles): BoardActions;
/** File actions for the board in context, through the root's `files` adapter unless one is given here. */
export declare function useBoardActions(describe?: SvgExportOptions["describe"], files?: BoardFiles): BoardActions;
//#endregion