import { CollabTransport } from "../core/transport.js";
import { PresenceAdapter } from "../core/adapter.js";
import { HistorySource } from "../core/history.js";
import * as Y from "yjs";
import { Awareness } from "y-protocols/awareness";
//#region src/yjs/index.d.ts
/** y-protocols awareness as a {@link PresenceAdapter}. The awareness stays the caller's: `destroy` only unbinds. */
export declare function yAwarenessPresence(awareness: Awareness): PresenceAdapter;
/** Wire message kinds of {@link connectYDoc}. Canonical list. */
export declare const Y_MESSAGE_KINDS: {
  readonly sync1: "sync1";
  readonly sync2: "sync2";
  readonly update: "update";
  readonly awareness: "awareness";
};
/** Marker on every message, so presence and doc traffic can share one transport. */
export declare const Y_NAMESPACE = "kitora-collab/yjs";
/** How long a joiner waits for a peer's state before treating itself as alone (ms). */
export declare const SYNC_TIMEOUT_MS = 300;
/** Options for {@link connectYDoc}. */
export interface YConnectOptions {
  /** Presence to sync alongside the doc; one is created (and destroyed with the connection) when omitted. */
  readonly awareness?: Awareness;
  readonly syncTimeoutMs?: number;
}
/** A doc kept in sync with every peer on a transport. */
export interface YConnection {
  readonly doc: Y.Doc;
  readonly awareness: Awareness;
  /** Resolves once caught up with a peer, or after the timeout when alone. */
  readonly whenSynced: Promise<void>;
  /** Leave (peers see this client's presence go), unbind, close the transport. */
  destroy(): void;
}
/** Connect `doc` and its awareness to every peer on `transport`. */
export declare function connectYDoc(doc: Y.Doc, transport: CollabTransport, opts?: YConnectOptions): YConnection;
/** The `meta` key a step's label is stored under on a Y.UndoManager stack item. */
export declare const Y_LABEL_META = "kitora-collab:label";
/** A Y.UndoManager history with labelled steps. */
export interface YUndoHistory extends HistorySource {
  /** Label the next NEW step (call before the change; the label sticks to the step through undo and redo). A change the manager folds into the previous step keeps that step's label. Call `manager.stopCapturing()` first to force a new step. */
  label(text: string): void;
  /** Unbind from the manager. */
  destroy(): void;
}
/** A `Y.UndoManager` as a {@link HistorySource}. Steps without a label read as `fallbackLabel`. */
export declare function yUndoHistory(manager: Y.UndoManager, fallbackLabel?: string): YUndoHistory;
//#endregion
export { Y };