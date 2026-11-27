import { Message } from "./model.js";
//#region src/core/timeline.d.ts
/** Two messages by one author further apart than this start a new group (Slack uses ~5 min). */
export declare const GROUP_WINDOW_MS: number;
/** One row of a drawn timeline: a day divider or a group of consecutive messages by one author. */
export type TimelineItem = {
  readonly kind: "day";
  readonly key: string;
  readonly dayStart: number;
} | {
  readonly kind: "group";
  readonly key: string;
  readonly authorId: string;
  readonly messages: readonly Message[];
};
/** How {@link buildTimeline} groups messages. */
export interface TimelineOptions {
  /** Grouping window; defaults to {@link GROUP_WINDOW_MS}. */
  readonly groupWindowMs?: number;
  /** Include thread replies (`parentId` set). The main list hides them; a thread panel shows them. */
  readonly includeReplies?: boolean;
  /** The IANA zone days are cut in; the system's when omitted. */
  readonly timeZone?: string;
}
/** Midnight of the day holding `ms`, in `timeZone` (the system's local midnight when omitted). */
export declare function startOfDay(ms: number, timeZone?: string): number;
/**
 * Builds the drawable timeline. Messages are sorted by time first (adapters may deliver out of
 * order). A group breaks on a new day, a different author, a gap over the window, or a message
 * that follows a deleted one, so a tombstone never hides under someone's name.
 */
export declare function buildTimeline(messages: readonly Message[], options?: TimelineOptions): TimelineItem[];
/** "Today", "Yesterday", a weekday within the last week, else a full date; days in `timeZone` (the system's when omitted). */
export declare function dayLabel(dayStart: number, now?: number, locale?: string, timeZone?: string): string;
/** Clock time for a message row ("14:05" or "2:05 PM" by locale), in `timeZone` (the system's when omitted). */
export declare function timeLabel(ms: number, locale?: string, timeZone?: string): string;
/** "just now", "5m", "3h", "2d", else a short date (in `timeZone`): the activity feed and comment headers use it. */
export declare function relativeTime(ms: number, now?: number, locale?: string, timeZone?: string): string;
/** Replies to `rootId`, oldest first, and the summary the root row shows ("3 replies · last 2m"). */
export declare function threadOf(messages: readonly Message[], rootId: string): {
  readonly replies: readonly Message[];
  readonly participantIds: readonly string[];
  readonly lastAt?: number;
};
//#endregion