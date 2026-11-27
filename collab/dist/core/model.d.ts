//#region src/core/model.d.ts
/** Presence statuses, in order of freshness. Canonical list. */
export declare const PRESENCE_STATUSES: {
  readonly active: "active";
  readonly idle: "idle";
  readonly away: "away";
};
/** A client's activity status: `active`, `idle` or `away`. */
export type PresenceStatus = (typeof PRESENCE_STATUSES)[keyof typeof PRESENCE_STATUSES];
/** Who a client is, as shown to the others. */
export interface CollabUser {
  /** Stable user id (one user may have several clients: two tabs). */
  readonly id: string;
  readonly name: string;
  /** A hex colour (`#e11d48`); anything else becomes {@link FALLBACK_COLOR} when read. */
  readonly color: string;
  readonly avatarUrl?: string;
}
/** A pointer position on one named surface, in that surface's own coordinates. */
export interface CursorState {
  /** Which surface the cursor is over (`"canvas"`, `"todo-list"`); peers draw it only on the same surface. */
  readonly surface: string;
  /** Horizontal position in the surface's coordinates. */
  readonly x: number;
  /** Vertical position in the surface's coordinates. */
  readonly y: number;
}
/** The ids a client has selected on one surface. */
export interface SelectionState {
  /** Which surface the selection is on; peers mark it only on the same surface. */
  readonly surface: string;
  /** The selected item ids (at most {@link MAX_SELECTION} are kept when read). */
  readonly ids: readonly string[];
}
/** What part of a surface a client is looking at; followers copy it. */
export interface ViewportState {
  /** Which surface the viewport is of. */
  readonly surface: string;
  /** Horizontal scroll or pan offset in the surface's coordinates. */
  readonly x: number;
  /** Vertical scroll or pan offset in the surface's coordinates. */
  readonly y: number;
  /** Zoom factor (1 = 100%). */
  readonly zoom: number;
}
/** Everything one client publishes. `custom` is the host's own, validated by its `parseCustom`. */
export interface LocalState<TCustom = unknown> {
  /** Who this client is. */
  readonly user: CollabUser;
  /** The client's activity status. */
  readonly status: PresenceStatus;
  /** Epoch ms of the last input; peers recompute status from it with their own clock skew tolerance. */
  readonly lastActive: number;
  /** The pointer position, or null when none is published. */
  readonly cursor: CursorState | null;
  /** The selected ids, or null when none are published. */
  readonly selection: SelectionState | null;
  /** The visible part of a surface, or null when none is published. */
  readonly viewport: ViewportState | null;
  /** The host's own data, or null when none is published or it fails `parseCustom`. */
  readonly custom: TCustom | null;
}
/** One client in the room, as read from the presence adapter. */
export interface Peer<TCustom = unknown> extends LocalState<TCustom> {
  /** The client (connection) id; unique per tab. */
  readonly clientId: string;
  /** True for this client's own entry. */
  readonly self: boolean;
}
/** Colour used when a peer publishes something that is not a hex colour. */
export declare const FALLBACK_COLOR = "#64748b";
/** Longest display name kept (a peer could publish a novel). */
export declare const MAX_NAME_LENGTH = 40;
/** Most selected ids kept per peer (a forged state could carry millions). */
export declare const MAX_SELECTION = 500;
/** Longest surface id kept. */
export declare const MAX_SURFACE_LENGTH = 80;
/** A pleasant, distinct palette for {@link colorFor}. Text drawn on these colours should use {@link readableTextOn}: several (amber, lime, cyan) are too light for white at small sizes. */
export declare const PEER_PALETTE: readonly ["#e11d48", "#2563eb", "#059669", "#d97706", "#7c3aed", "#0891b2", "#db2777", "#4f46e5", "#65a30d", "#ea580c"];
/** Whether `x` is a plain object (not null, not an array). */
export declare const isRecord: (x: unknown) => x is Record<string, unknown>;
/** A safe colour for CSS: the hex literal itself, else the fallback. */
export declare function safeColor(x: unknown): string;
/** A deterministic palette colour for any id (same user, same colour, on every client). */
export declare function colorFor(id: string): string;
/** Light text for dark peer colours. */
export declare const TEXT_ON_DARK = "#ffffff";
/** Dark text for light peer colours (slate 900). */
export declare const TEXT_ON_LIGHT = "#0f172a";
/** WCAG relative luminance of a hex colour (#rgb, #rgba, #rrggbb, #rrggbbaa; alpha ignored), or null for anything else. */
export declare function luminance(color: string): number | null;
/**
 * The text colour (white or slate 900) with the higher WCAG contrast on `background`, so a name tag, avatar
 * face or badge stays readable on any colour a peer (or a host's palette) picks. Non-hex input → white.
 */
export declare function readableTextOn(background: string): string;
/** Up to two initials from a display name ("Ada Lovelace" → "AL"). */
export declare function initials(name: string): string;
/** Validates the host's `custom` field; default drops it. */
export type CustomParser<TCustom> = (raw: unknown) => TCustom | null;
/** Parse one wire state; null when it carries no usable user. */
export declare function parsePeer<TCustom>(clientId: string, state: unknown, selfId: string, parseCustom?: CustomParser<TCustom>): Peer<TCustom> | null;
/** Self first, then by user name, then client id: a stable order for avatars that does not jump as states update. */
export declare function comparePeers(a: Peer<unknown>, b: Peer<unknown>): number;
/** The peers (self excluded) whose selection on `surface` contains `id`: who is "on" this item. */
export declare function peersSelecting<TCustom>(peers: readonly Peer<TCustom>[], surface: string, id: string): Peer<TCustom>[];
/** One entry per user (several tabs of one person collapse onto the freshest), for avatar stacks. */
export declare function uniqueUsers<TCustom>(peers: readonly Peer<TCustom>[]): Peer<TCustom>[];
//#endregion