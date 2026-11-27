//#region src/core/model.d.ts
/** Someone who can post, react, be mentioned or appear in the audit log. */
export interface ChatUser {
  readonly id: string;
  readonly name: string;
  /** Short handle used for `@handle` mentions; unique per workspace. */
  readonly handle: string;
  /** Optional avatar URL; the UI falls back to initials on `color`. */
  readonly avatarUrl?: string;
  /** Accent for the initials avatar, any CSS colour. */
  readonly color?: string;
  readonly presence?: Presence;
}
/** The closed set of presence states the UI draws a dot for. */
export declare const PRESENCE: readonly ["online", "away", "dnd", "offline"];
/** A user's presence state: `online`, `away`, `dnd` or `offline`. */
export type Presence = (typeof PRESENCE)[number];
/** The kinds of conversation; `dm` channels hide the `#` and show the other person. */
export declare const CHANNEL_KINDS: readonly ["channel", "private", "dm"];
/** The kind of a conversation: a public `channel`, a `private` channel or a `dm`. */
export type ChannelKind = (typeof CHANNEL_KINDS)[number];
/** A conversation: a channel, private channel or direct message, with its members. */
export interface Channel {
  readonly id: string;
  readonly name: string;
  readonly kind: ChannelKind;
  readonly topic?: string;
  /** Member ids; for a `dm`, the two participants. */
  readonly memberIds: readonly string[];
  readonly muted?: boolean;
}
/** A file or image attached to a message. `url` may be an object URL for a just-picked file. */
export interface Attachment {
  readonly id: string;
  readonly name: string;
  readonly size: number;
  readonly mime: string;
  readonly url?: string;
}
/** Emoji → the ids of the users who reacted with it, in reaction order. */
export type Reactions = Readonly<Record<string, readonly string[]>>;
/** A chat message as the store and adapter hold it, including edit, delete and send state. */
export interface Message {
  readonly id: string;
  readonly channelId: string;
  readonly authorId: string;
  /** Source text in the kit's light markup: `*bold*`, `_italic_`, `` `code` ``, `@handle`, URLs. */
  readonly text: string;
  /** Epoch milliseconds. */
  readonly createdAt: number;
  readonly editedAt?: number;
  /** Set when deleted; the timeline keeps a "message deleted" tombstone so threads stay intact. */
  readonly deletedAt?: number;
  /** The thread root this message replies to; absent for top-level messages. */
  readonly parentId?: string;
  readonly reactions?: Reactions;
  readonly attachments?: readonly Attachment[];
  /** Client-side send state; absent means confirmed by the adapter. */
  readonly pending?: "sending" | "failed";
}
/** What a composer hands the store: the store fills id, author and time. */
export interface MessageDraft {
  readonly channelId: string;
  readonly text: string;
  readonly parentId?: string;
  readonly attachments?: readonly Attachment[];
}
/** Per-user read position in one channel: the newest message they have seen. */
export interface ReadState {
  /** The user whose read position this is. */
  readonly userId: string;
  /** The channel the position is in. */
  readonly channelId: string;
  /** The newest message the user has seen in the channel. */
  readonly messageId: string;
  /** When the user read up to that message, in epoch milliseconds. */
  readonly at: number;
}
/**
 * Where a comment thread hangs. `element` targets a whole block by a host-chosen id (an image,
 * a table row, a heading); `range` targets characters inside one block, with `quote` kept so a
 * thread whose text was later edited away can still show what it was about.
 */
export type CommentAnchor = {
  readonly kind: "element";
  readonly elementId: string;
} | {
  readonly kind: "range";
  readonly elementId: string;
  readonly start: number;
  readonly end: number;
  readonly quote: string;
};
/** One comment in a comment thread. */
export interface Comment {
  readonly id: string;
  readonly authorId: string;
  readonly text: string;
  readonly createdAt: number;
  readonly editedAt?: number;
}
/** A thread of comments anchored to a block or a text range, open or resolved. */
export interface CommentThread {
  readonly id: string;
  readonly anchor: CommentAnchor;
  readonly comments: readonly Comment[];
  readonly resolved: boolean;
  readonly resolvedBy?: string;
  readonly resolvedAt?: number;
}
/** One line in an activity feed: "Ana commented on Q3 plan". */
export interface ActivityEvent {
  readonly id: string;
  readonly actorId: string;
  /** Free verb phrase chosen by the host ("commented on", "moved", "assigned"). */
  readonly verb: string;
  readonly target: string;
  readonly at: number;
  /** Optional excerpt shown under the line (a comment body, a status change). */
  readonly detail?: string;
  /** Optional category the feed can filter on. */
  readonly kind?: string;
}
/** A JSON-ish value as stored in an audit record's before / after snapshot. */
export type AuditValue = string | number | boolean | null | readonly AuditValue[] | {
  readonly [key: string]: AuditValue;
};
/** One audit log record: who did what to which resource, with snapshots before and after. */
export interface AuditEntry {
  readonly id: string;
  readonly at: number;
  readonly actorId: string;
  /** Dotted action name, e.g. `user.role.update`; the viewer filters on it. */
  readonly action: string;
  readonly resourceType: string;
  readonly resourceId: string;
  readonly resourceLabel?: string;
  readonly ip?: string;
  /** Snapshot before the change; absent for a create. */
  readonly before?: {
    readonly [key: string]: AuditValue;
  };
  /** Snapshot after the change; absent for a delete. */
  readonly after?: {
    readonly [key: string]: AuditValue;
  };
}
//#endregion