import { BuilderContainer, BuilderDoc, BuilderItem, IdFactory } from "./types.js";
import { PaletteEntry } from "./catalog.js";
import { History } from "./history.js";
import { FieldNode } from "@kitora/form/core";
//#region src/core/state.d.ts
/** Edit the canvas, or try the form as a user would. */
export declare const BUILDER_MODES: readonly ["edit", "preview"];
/** Edit or preview, one of `BUILDER_MODES`. */
export type BuilderMode = (typeof BUILDER_MODES)[number];
/** The builder's whole state: the document history, the selection and the mode. */
export interface BuilderState {
  /** The document and its undo / redo steps; `history.present` is the current document. */
  readonly history: History<BuilderDoc>;
  /** The id of the selected item, or null for none. */
  readonly selectedId: string | null;
  /** Whether the canvas is being edited or the form previewed. */
  readonly mode: BuilderMode;
}
/** Everything `builderReducer` can do to the state; every document change becomes one undo step. */
export type BuilderAction =
/** Drop a palette entry at `index` of `containerId`. */
{
  readonly type: "add";
  readonly entryType: string;
  readonly containerId: string;
  readonly index: number;
} | {
  readonly type: "move";
  readonly id: string;
  readonly containerId: string;
  readonly index: number;
} | {
  readonly type: "remove";
  readonly id: string;
} |
/** Rename a field; simple conditions that read the old name follow it. */
{
  readonly type: "rename";
  readonly id: string;
  readonly name: string;
} | {
  readonly type: "duplicate";
  readonly id: string;
} |
/** Edit a field's node; `mergeKey` folds a burst of keystrokes into one undo step. */
{
  readonly type: "editField";
  readonly id: string;
  readonly edit: (node: FieldNode) => FieldNode;
  readonly mergeKey?: string;
} | {
  readonly type: "editContainer";
  readonly id: string;
  readonly edit: (item: BuilderContainer) => BuilderContainer;
  readonly mergeKey?: string;
} | {
  readonly type: "select";
  readonly id: string | null;
} | {
  readonly type: "selectSibling";
  readonly delta: 1 | -1;
} | {
  readonly type: "mode";
  readonly mode: BuilderMode;
} | {
  readonly type: "replace";
  readonly doc: BuilderDoc;
} | {
  readonly type: "undo";
} | {
  readonly type: "redo";
};
/** What the reducer needs besides the state: the palette entries a drop resolves against and the id factory. */
export interface ReducerConfig {
  readonly palette: readonly PaletteEntry[];
  readonly newId: IdFactory;
}
/** The state for a fresh builder on `doc`: no history, nothing selected, edit mode. */
export declare function initialState(doc: BuilderDoc): BuilderState;
/** The new item a palette entry makes, named / numbered uniquely in `doc`. */
export declare function itemFromEntry(doc: BuilderDoc, entry: PaletteEntry, newId: IdFactory): BuilderItem;
/** The builder's reducer: applies `action` to `state`, recording document changes in the history. Framework-free; React wraps it in `useReducer`. */
export declare function builderReducer(config: ReducerConfig, state: BuilderState, action: BuilderAction): BuilderState;
//#endregion