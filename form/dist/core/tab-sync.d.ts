import { Plugin, PluginStore } from "./plugin.js";
//#region src/core/tab-sync.d.ts
/** Wire message kinds. `patch` = one field; `state` = the whole value tree (batch, undo, catch-up); `hello` = a tab joined. */
export declare const TAB_SYNC_MESSAGE_KINDS: {
  readonly patch: "patch";
  readonly state: "state";
  readonly hello: "hello";
};
/** A tab-sync wire message kind (see {@link TAB_SYNC_MESSAGE_KINDS}). */
export type TabSyncMessageKind = (typeof TAB_SYNC_MESSAGE_KINDS)[keyof typeof TAB_SYNC_MESSAGE_KINDS];
/** Prefix of the BroadcastChannel and Web Lock names, so a form's sync never collides with the app's own channels. */
export declare const TAB_SYNC_PREFIX = "kitora-form:";
/** One message on the channel (structured-cloned, so values must be cloneable — files are not sent). */
export type TabSyncMessage = {
  kind: typeof TAB_SYNC_MESSAGE_KINDS.patch;
  from: string;
  path: string;
  value: unknown;
} | {
  kind: typeof TAB_SYNC_MESSAGE_KINDS.state;
  from: string;
  values: unknown;
  to?: string;
} | {
  kind: typeof TAB_SYNC_MESSAGE_KINDS.hello;
  from: string;
};
/** The incoming patch `accept` decides on. */
export interface TabSyncPatch {
  path: string;
  value: unknown;
}
/**
 * The transport a sync connection talks through (default: a BroadcastChannel;
 * inject a fake in tests, or another transport such as a SharedWorker port).
 * `send` structured-clones to every OTHER member; `listen` replaces the
 * handler of incoming data.
 */
export interface SyncChannel {
  send(data: unknown): void;
  listen(handler: (data: unknown) => void): void;
  close(): void;
}
/** The Web Locks surface used for leader election (`navigator.locks`). */
export interface SyncLocks {
  request(name: string, callback: () => Promise<void>): Promise<void>;
}
/** Options of the `tabSync` plugin: the shared name and the channel and lock factories. */
export interface TabSyncOptions {
  /** One name per document (`"invoice-42"`): tabs with the same name sync. */
  name: string;
  /** Channel factory; default `new BroadcastChannel(name)` when it exists, else sync is off. */
  channel?: (name: string) => SyncChannel;
  /** Lock manager for leader election; default `navigator.locks`. `null` (or none available) = this tab is always the leader. */
  locks?: SyncLocks | null;
  /** Refuse an incoming field patch (return false). Default: accept all (field-level last-writer-wins). */
  accept?: (patch: TabSyncPatch) => boolean;
  /** Told when this tab becomes (or stops being) the leader. */
  onLeaderChange?: (leader: boolean) => void;
  /**
   * Bound to this connection before any message flows (and unbound on
   * disconnect): a catch-up answer can arrive while connecting, and the draft
   * save it triggers must already see this tab as a follower.
   */
  gate?: LeaderGate;
}
/** A live connection; `disconnect()` closes the channel and releases leadership. */
export interface TabSyncHandle {
  /** False when no channel exists (no BroadcastChannel): edits stay in this tab. */
  readonly connected: boolean;
  isLeader(): boolean;
  disconnect(): void;
}
/** A {@link SyncChannel} over a BroadcastChannel named `name`, or null where BroadcastChannel does not exist (SSR, old browsers). Shared by tab sync and the collab provider. */
export declare function broadcastSyncChannel(name: string): SyncChannel | null;
/**
 * Connect one form store to the other tabs of the same document. React apps
 * call {@link useTabSync} (it connects in an effect and disconnects on
 * unmount); elsewhere use the {@link tabSync} plugin or call this directly.
 */
export declare function connectTabSync(store: PluginStore, opts: TabSyncOptions): TabSyncHandle;
/**
 * A stable "am I the leader?" function to hand to `persist({ saveIf })` BEFORE
 * the sync connects (in React the form, and so its plugins, exist before the
 * effect that connects the tabs). Unbound it answers true: a lone tab leads.
 */
export interface LeaderGate {
  isLeader(): boolean;
  /** Point the gate at a live connection (`null` = unbound again). */
  bind(handle: TabSyncHandle | null): void;
}
/** Create a {@link LeaderGate}; pass it to `useTabSync(form, { gate })`. */
export declare function createLeaderGate(): LeaderGate;
/** The {@link tabSync} plugin: `isLeader` is true while any store it is set up on leads (pass it to `persist({ saveIf })`). */
export interface TabSyncPlugin extends Plugin {
  isLeader(): boolean;
}
/**
 * Multi-tab sync as a store plugin (non-React hosts). In React prefer
 * `useTabSync(form, opts)`: StrictMode creates a throwaway twin store whose
 * plugins are never torn down.
 */
export declare function tabSync(opts: TabSyncOptions): TabSyncPlugin;
//#endregion