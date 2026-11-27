import { Message, Reactions, ReadState } from "./model.js";
//#region src/core/reactions.d.ts
/**
 * Adds `userId` to `emoji` or removes them if already there; an emoji nobody holds any more is
 * dropped so the bar never shows a "0". Insertion order of emoji is kept (first reaction first).
 */
export declare function toggleReaction(reactions: Reactions | undefined, emoji: string, userId: string): Reactions;
/**
 * The users (other than the author) whose read position in the channel is at or after `message`.
 * `ordered` is the channel's messages oldest first; reads pointing at unknown ids are ignored.
 */
export declare function seenBy(message: Message, ordered: readonly Message[], reads: readonly ReadState[]): string[];
/**
 * For each reader, the newest message they have seen: the list draws a reader's avatar under
 * that one message only (the iMessage / Messenger style), never repeated on older rows.
 */
export declare function lastSeenByMessage(ordered: readonly Message[], reads: readonly ReadState[], selfId: string): ReadonlyMap<string, readonly string[]>;
/** Unread count for `userId` in a channel: top-level messages by others after their read position. */
export declare function unreadCount(ordered: readonly Message[], reads: readonly ReadState[], userId: string): number;
//#endregion