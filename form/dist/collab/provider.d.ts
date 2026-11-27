import { SyncChannel } from "../core/tab-sync.js";
import "../core/index.js";
import * as Y from "yjs";
import { Awareness } from "y-protocols/awareness";
//#region src/collab/provider.d.ts
/** Wire message kinds. Canonical list. */
export declare const Y_MESSAGE_KINDS: {
  readonly sync1: "sync1";
  readonly sync2: "sync2";
  readonly update: "update";
  readonly awareness: "awareness";
};
/** One of {@link Y_MESSAGE_KINDS}: the kind of a wire message. */
export type YMessageKind = (typeof Y_MESSAGE_KINDS)[keyof typeof Y_MESSAGE_KINDS];
/** One message on the transport (structured-cloned; Uint8Array survives a BroadcastChannel). */
export type YMessage = {
  kind: typeof Y_MESSAGE_KINDS.sync1;
  from: string;
  sv: Uint8Array;
  reply: boolean;
} | {
  kind: typeof Y_MESSAGE_KINDS.sync2;
  from: string;
  to: string;
  update: Uint8Array;
} | {
  kind: typeof Y_MESSAGE_KINDS.update;
  from: string;
  update: Uint8Array;
} | {
  kind: typeof Y_MESSAGE_KINDS.awareness;
  from: string;
  update: Uint8Array;
};
/** How long a joiner waits for a peer's `sync2` before treating itself as alone (ms). */
export declare const SYNC_TIMEOUT_MS = 300;
/** Prefix of the BroadcastChannel names, so a collab room never collides with an app's own channel. */
export declare const COLLAB_CHANNEL_PREFIX = "kitora-collab:";
/** Options for `createYProvider`: the transport (or a room for the default BroadcastChannel) and the sync timeout. */
export interface YProviderOptions {
  /** The transport. Default: a BroadcastChannel named {@link COLLAB_CHANNEL_PREFIX} + `room`. */
  transport?: SyncChannel;
  /** Room name for the default transport (one per document). */
  room?: string;
  /** Presence state; one is created (and destroyed with the provider) when omitted. */
  awareness?: Awareness;
  /** Wait for a peer this long before `whenSynced` resolves alone. Default {@link SYNC_TIMEOUT_MS}. */
  syncTimeoutMs?: number;
}
/** A transport-agnostic Yjs provider: keeps the doc and awareness in sync with peers on one channel. */
export interface YProvider {
  readonly doc: Y.Doc;
  readonly awareness: Awareness;
  /** False when no transport exists (no BroadcastChannel, SSR): the doc stays local. */
  readonly connected: boolean;
  /** Resolves once caught up with a peer, or after the timeout when alone. */
  readonly whenSynced: Promise<void>;
  /** Remove this client's presence (peers see it leave), stop listening, close the transport. */
  destroy(): void;
}
/** Type guard for what arrives: anything else (another app's message, a forged one) is ignored. */
export declare function isYMessage(x: unknown): x is YMessage;
/** Connect `doc` (and its presence) to every peer on the transport. */
export declare function createYProvider(doc: Y.Doc, opts?: YProviderOptions): YProvider;
//#endregion