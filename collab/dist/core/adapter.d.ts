import { CollabTransport } from "./transport.js";
//#region src/core/adapter.d.ts
/** A presence backend: one local state per client, everyone's states readable. */
export interface PresenceAdapter {
  /** This client's id, unique per connection. */
  readonly clientId: string;
  /** Publish (or with null, withdraw) this client's state. */
  setLocalState(state: Readonly<Record<string, unknown>> | null): void;
  /** Every known client's raw state, own included; values are untrusted. */
  getStates(): ReadonlyMap<string, unknown>;
  /** Called after any state in the room changes; returns the removal. */
  subscribe(listener: () => void): () => void;
  /** Withdraw and stop. */
  destroy(): void;
}
/** Timing knobs injectable for tests; defaults are the platform timers. */
export interface CollabClock {
  now(): number;
  /** Run `fn` every `ms`; returns the stop. */
  every(fn: () => void, ms: number): () => void;
}
/** The real clock. */
export declare const systemClock: CollabClock;
/** Wire message kinds of {@link channelPresence}. Canonical list. */
export declare const PRESENCE_MESSAGE_KINDS: {
  readonly state: "state";
  readonly leave: "leave";
  readonly query: "query";
};
/** Marker on every message so a shared channel can carry other traffic too. */
export declare const PRESENCE_NAMESPACE = "kitora-collab/presence";
/** Re-send our state this often so late joiners and timeouts work (ms). */
export declare const HEARTBEAT_MS = 5000;
/** Drop a client not heard from for this long (ms): a crashed tab never says goodbye. */
export declare const PEER_TIMEOUT_MS = 15000;
/** Options for {@link channelPresence}. */
export interface ChannelPresenceOptions {
  /** The pipe; the adapter owns it and closes it on `destroy` unless `keepTransport` (it is shared with a doc). */
  readonly transport: CollabTransport;
  readonly keepTransport?: boolean;
  readonly clientId?: string;
  readonly heartbeatMs?: number;
  readonly timeoutMs?: number;
  readonly clock?: CollabClock;
}
/** Presence over any {@link CollabTransport}: full-state messages, a heartbeat, and a timeout for clients that vanish. */
export declare function channelPresence(opts: ChannelPresenceOptions): PresenceAdapter;
//#endregion