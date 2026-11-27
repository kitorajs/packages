import { PluginStore } from "../core/plugin.js";
import "../core/index.js";
import { TextOption } from "./y-values.js";
import * as Y from "yjs";
//#region src/collab/binding.d.ts
/** Default name of the doc's root Y.Map that holds the form's values. */
export declare const DEFAULT_ROOT = "form";
/** Default Y.UndoManager capture window (ms): keystrokes closer than this undo as one step. */
export declare const UNDO_CAPTURE_MS = 500;
/** The `meta.history` values the store's undo / redo change events carry. */
export declare const HISTORY_KINDS: {
  readonly undo: "undo";
  readonly redo: "redo";
};
/** The store surface the binding needs (a slice of the plugin surface); `FormStore<T>` is assignable. */
export type CollabStore = Pick<PluginStore, "getValues" | "applyExternal" | "onEvent" | "getSensitivity">;
/** Options for `bindYjs`: the shared doc and root map name, the text policy, which paths stay local, and the sync gate. */
export interface YjsBindingOptions {
  /** The shared document. One doc per form instance (several forms can share a doc under different `root` names). */
  doc: Y.Doc;
  /** Name of the root Y.Map. Default {@link DEFAULT_ROOT}. */
  root?: string;
  /** Which string fields merge as text (Y.Text). Default none: every string is an atomic last-writer-wins value. */
  text?: TextOption;
  /** Extra paths that never leave this client. Sensitive fields are always excluded, this adds to them. */
  exclude?: (path: string) => boolean;
  /**
   * Resolve once the provider has caught up with its peers (y-websocket's
   * `sync` event, `createYProvider(...).whenSynced`). Until then nothing is
   * seeded, so an empty local form cannot overwrite a document that exists.
   * Omit for an in-memory doc: the binding seeds at once.
   */
  whenSynced?: PromiseLike<unknown>;
  /** Undo capture window, ms. Default {@link UNDO_CAPTURE_MS}. */
  captureTimeout?: number;
  /** Told about every remote text change (path + Yjs delta) BEFORE it is applied to the store; caret keepers use it. */
  onRemoteText?: (path: string, delta: TextDelta) => void;
}
/** One Y.Text change as a Yjs delta (retain / insert / delete runs). */
export type TextDelta = ReadonlyArray<{
  insert?: unknown;
  retain?: number;
  delete?: number;
}>;
/** A live store ↔ Y.Doc binding: the doc, its root map, an undo stack of this client's edits only, and `destroy`. */
export interface YjsBinding {
  readonly doc: Y.Doc;
  /** The root map the form's values live in. */
  readonly root: Y.Map<unknown>;
  /** Tracks only this binding's edits: undo never reverts another person's work. */
  readonly undoManager: Y.UndoManager;
  /** Resolves once the doc has been seeded from (or applied to) the form. */
  readonly ready: Promise<void>;
  /** Undo this client's last edit. False when there was nothing to undo. */
  undo(): boolean;
  redo(): boolean;
  canUndo(): boolean;
  canRedo(): boolean;
  /** Stop syncing (the doc and provider are the caller's to destroy). */
  destroy(): void;
}
/** Bind `store` to `opts.doc`. Returns the live binding; `destroy()` unbinds. */
export declare function bindYjs(store: CollabStore, opts: YjsBindingOptions): YjsBinding;
//#endregion