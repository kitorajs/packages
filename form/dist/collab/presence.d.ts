import { PluginStore } from "../core/plugin.js";
import "../core/index.js";
import { Awareness } from "y-protocols/awareness";
//#region src/collab/presence.d.ts
/** Keys of the awareness state this module owns. Canonical list. */
export declare const PRESENCE_KEYS: {
  readonly user: "user";
  readonly focus: "focus";
};
/** Who a client is, as shown to the others. */
export interface CollabUser {
  name: string;
  /** A hex colour (`#e11d48`); anything else is replaced by {@link FALLBACK_COLOR} when read. */
  color: string;
}
/** One client in the room, as read from awareness. */
export interface Peer {
  clientId: number;
  user: CollabUser;
  /** The field path this client has focused, or null. */
  focus: string | null;
  /** True for this client's own entry. */
  self: boolean;
}
/** Colour used when a peer publishes something that is not a hex colour. */
export declare const FALLBACK_COLOR = "#64748b";
/** Longest display name kept (a peer could publish a novel). */
export declare const MAX_NAME_LENGTH = 40;
/** A safe colour for CSS: the hex literal itself, else the fallback. */
export declare function safeColor(x: unknown): string;
/** Parse one awareness state; null when it carries no usable user. */
export declare function parsePeer(clientId: number, state: unknown, selfId: number): Peer | null;
/** Every client with a user in `awareness`, self first then by client id (stable order for avatars). */
export declare function readPeers(awareness: Awareness): Peer[];
/**
 * Publish `user` and track the focused field from the store's focus / blur
 * events. Returns the unbind, which clears this client's focus (the provider's
 * `destroy` removes the whole presence).
 */
export declare function bindPresence(store: Pick<PluginStore, "onEvent">, awareness: Awareness, user: CollabUser): () => void;
//#endregion