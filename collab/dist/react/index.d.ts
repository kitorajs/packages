import { MemoryHub, MemoryHubOptions } from "../core/transport.js";
import { PresenceAdapter } from "../core/adapter.js";
import { CollabUser, CustomParser, Peer, ViewportState } from "../core/model.js";
import { HistorySnapshot, HistorySource } from "../core/history.js";
import { PresenceStore } from "../core/presence.js";
import { LocalPoint } from "../dom/index.js";
import { ReactNode, RefObject } from "react";
//#region src/react/index.d.ts
/** Props of {@link CollabProvider}. */
export interface CollabProviderProps {
  /** The room this subtree talks to (from {@link usePresenceRoom}, or one the host made with `createPresence`). */
  readonly presence: PresenceStore<unknown>;
  /**
   * Whether to report pointer, key and visibility to drive idle / away.
   * @default true
   */
  readonly trackActivity?: boolean;
  /** Count only input inside this element (default: the whole document). */
  readonly activityTarget?: RefObject<HTMLElement | null>;
  /** The subtree whose hooks read this room. */
  readonly children?: ReactNode;
}
/** Puts a presence room in context for every hook below. */
export declare function CollabProvider({ presence, trackActivity: track, activityTarget, children }: CollabProviderProps): import("react/jsx-runtime").JSX.Element;
/** The room in context; throws outside a {@link CollabProvider} so a missing provider is loud. */
export declare function usePresenceStore(): PresenceStore<unknown>;
/** Options for {@link usePresenceRoom}. */
export interface PresenceRoomOptions<TCustom> {
  /** Who this client is, as shown to the others. */
  readonly user: CollabUser;
  /** Makes the backend; called once per mount (and again when `key` changes). Returns null to stay offline. */
  readonly adapter: () => PresenceAdapter | null;
  /** Re-create the room when this changes (a room name). */
  readonly key?: string;
  /**
   * Milliseconds without input before this client counts as idle.
   * @default 60000
   */
  readonly idleAfterMs?: number;
  /**
   * Milliseconds without input before this client counts as away.
   * @default 300000
   */
  readonly awayAfterMs?: number;
  /** Validates peers' `custom` field; omitted = custom data is dropped on read. */
  readonly parseCustom?: CustomParser<TCustom>;
}
/** Create a presence room for the component's lifetime (StrictMode-safe: the store is made in an effect). Null until mounted, or when offline. */
export declare function usePresenceRoom<TCustom = unknown>(opts: PresenceRoomOptions<TCustom>): PresenceStore<TCustom> | null;
/** One in-memory hub for the component's lifetime (made once; later option changes are ignored, use `hub.setLatency`). */
export declare function useMemoryHub(options?: MemoryHubOptions): MemoryHub;
/** Props of {@link CollabRoom}. */
export interface CollabRoomProps<TCustom> extends PresenceRoomOptions<TCustom> {
  /**
   * Shown until the room exists (first render, or while `adapter` returns null).
   * @default null
   */
  readonly fallback?: ReactNode;
  /**
   * Whether only input inside this room's element counts as this client's activity. False = the whole document.
   * @default true
   */
  readonly scopeActivity?: boolean;
  /** Class on the room's wrapper element. */
  readonly className?: string;
  /** The subtree that reads this room once it exists. */
  readonly children?: ReactNode;
}
/**
 * A presence room and its provider in one unstyled element: {@link usePresenceRoom} + {@link CollabProvider},
 * with activity counted inside this element. Several rooms on one page (two "screens", one per panel) each
 * get their own idle / away. `data-collab-room` is `ready` once the room exists, `pending` before.
 */
export declare function CollabRoom<TCustom = unknown>({ fallback, scopeActivity, className, children, ...room }: CollabRoomProps<TCustom>): import("react/jsx-runtime").JSX.Element;
/** The room in context, or null outside a {@link CollabProvider} (for parts that also take their data as props). */
export declare function useOptionalPresenceStore(): PresenceStore<unknown> | null;
/** Every client in `store` (self first), or an empty list when `store` is null. Never throws. */
export declare function usePeersIn(store: PresenceStore<unknown> | null): readonly Peer<unknown>[];
/** Every client in the room, self first. Re-renders only when the room changes. */
export declare function usePeers(store?: PresenceStore<unknown>): readonly Peer<unknown>[];
/** Every client but this one. */
export declare function useOthers(): readonly Peer<unknown>[];
/** This client's own entry, once published. */
export declare function useSelf(): Peer<unknown> | null;
/** Maps a point inside the surface element to the surface's own coordinates (a canvas with pan and zoom). Identity by default. */
export type SurfaceMapper = (point: LocalPoint) => LocalPoint;
/** Publish this client's pointer over `ref` as its cursor on `surface`; clears on leave. One frame of throttling. */
export declare function useCursorBroadcast(surface: string, ref: RefObject<HTMLElement | null>, toSurface?: SurfaceMapper): void;
/** The other clients whose cursor is on `surface`. */
export declare function useCursors(surface: string): readonly Peer<unknown>[];
/** Options for {@link useSharedSelection}: omit `value` for uncontrolled state, pass it (with `onChange`) to own it. */
export interface SharedSelectionOptions {
  /** Controlled selection; when set, the hook publishes this and never keeps its own. */
  readonly value?: readonly string[];
  /** Uncontrolled starting selection (default: what this client already publishes on `surface`). */
  readonly defaultValue?: readonly string[];
  /** Called with every requested change (controlled and uncontrolled). */
  readonly onChange?: (ids: readonly string[]) => void;
}
/** This client's selection on `surface`, published to the room. Uncontrolled by default; controlled with `options.value`. */
export declare function useSharedSelection(surface: string, options?: SharedSelectionOptions): readonly [readonly string[], (ids: readonly string[]) => void];
/** The other clients selecting `id` on `surface`. */
export declare function useSelectors(surface: string, id: string): readonly Peer<unknown>[];
/** Publish this client's viewport on `surface` whenever it changes (what followers copy). */
export declare function useViewportBroadcast(viewport: ViewportState | null): void;
/** Follow state for one surface. */
export interface FollowControls {
  /** The client being followed, or null. */
  readonly following: Peer<unknown> | null;
  follow(clientId: string): void;
  stop(): void;
}
/** Options for {@link useFollow}: omit `followingId` for uncontrolled state, pass it (with `onFollowingChange`) to own it. */
export interface FollowOptions {
  /** Controlled: the client id being followed, or null. */
  readonly followingId?: string | null;
  /** Uncontrolled starting target (default null). */
  readonly defaultFollowingId?: string | null;
  /** Called when following starts, stops, or ends because the leader left. */
  readonly onFollowingChange?: (clientId: string | null) => void;
}
/** Follow another client's viewport on `surface`: `apply` is called with each new viewport; following stops when they leave or when you call `stop` (wire it to your own pan). */
export declare function useFollow(surface: string, apply: (viewport: ViewportState) => void, options?: FollowOptions): FollowControls;
/** The history as data, re-rendering on change. */
export declare function useHistory(source: HistorySource): HistorySnapshot;
/** Category the history commands show under in a host's keymap editor or cheatsheet. */
export declare const HISTORY_KEYS_CATEGORY = "History";
/** The default undo / redo keys (keyboard-kit syntax; `Mod` is ⌘ on macOS, Ctrl elsewhere). */
export declare const HISTORY_KEYS: {
  readonly undo: readonly ["Mod+Z"];
  readonly redo: readonly ["Mod+Shift+Z", "Mod+Y"];
};
/** Options for {@link useHistoryKeys}. */
export interface HistoryKeysOptions {
  /** Replace the keys (default {@link HISTORY_KEYS}). */
  readonly keys?: {
    readonly undo?: readonly string[];
    readonly redo?: readonly string[];
  };
  /** Command id prefix, so a host can find and remap them (default a unique `collab.history.<n>`). */
  readonly id?: string;
}
/**
 * Mod+Z undoes, Mod+Shift+Z and Mod+Y redo, while focus is inside `ref` (or anywhere when no ref is
 * given). Typing fields keep their own undo. The keys are `@kitora/keyboard` commands: inside a
 * `KeyboardProvider` they join the host's keymap (remappable, listed in its cheatsheet); without one a
 * private engine handles them.
 */
export declare function useHistoryKeys(source: HistorySource, ref?: RefObject<HTMLElement | null>, options?: HistoryKeysOptions): void;
//#endregion