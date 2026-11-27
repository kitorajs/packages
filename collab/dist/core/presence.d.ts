import { CollabClock, PresenceAdapter } from "./adapter.js";
import { CollabUser, CursorState, CustomParser, LocalState, Peer, PresenceStatus, SelectionState, ViewportState } from "./model.js";
//#region src/core/presence.d.ts
/** No input for this long → idle (ms). */
export declare const IDLE_AFTER_MS = 60000;
/** No input for this long → away (ms). */
export declare const AWAY_AFTER_MS: number;
/** How often the store re-checks its own status (ms). */
export declare const STATUS_CHECK_MS = 1000;
/** When a client counts as idle or away. */
export interface StatusPolicy {
  readonly idleAfterMs: number;
  readonly awayAfterMs: number;
}
/** The status a client should publish, from its last input and visibility. Pure: the decision the tests pin. */
export declare function statusAt(lastActive: number, now: number, hidden: boolean, policy: StatusPolicy): PresenceStatus;
/** What a host may change about its own published state. */
export interface LocalPatch<TCustom> {
  readonly cursor?: CursorState | null;
  readonly selection?: SelectionState | null;
  readonly viewport?: ViewportState | null;
  readonly custom?: TCustom | null;
  readonly user?: CollabUser;
}
/** Options for {@link createPresence}. */
export interface PresenceOptions<TCustom> {
  readonly adapter: PresenceAdapter;
  readonly user: CollabUser;
  readonly idleAfterMs?: number;
  readonly awayAfterMs?: number;
  /** Validates peers' `custom` field; omitted = custom data is dropped on read. */
  readonly parseCustom?: CustomParser<TCustom>;
  readonly clock?: CollabClock;
}
/** A live presence room. */
export interface PresenceStore<TCustom = unknown> {
  readonly clientId: string;
  /** Every client (self included), self first; same array until something changes. */
  getPeers(): readonly Peer<TCustom>[];
  /** This client's own state. */
  getLocal(): LocalState<TCustom>;
  subscribe(listener: () => void): () => void;
  /** Change what this client publishes; counts as input. */
  update(patch: LocalPatch<TCustom>): void;
  /** Report input (pointer, key): resets idle. */
  markActive(): void;
  /** Report page visibility: hidden reads as away. */
  setHidden(hidden: boolean): void;
  /** Withdraw this client's state without stopping (the page is being hidden or unloaded); peers see it leave at once. */
  leave(): void;
  /** Publish again after {@link leave} (the page came back from the back/forward cache). */
  rejoin(): void;
  /** Withdraw from the room and stop timers. */
  destroy(): void;
}
/** Create a presence store over `adapter`. */
export declare function createPresence<TCustom = unknown>(opts: PresenceOptions<TCustom>): PresenceStore<TCustom>;
//#endregion