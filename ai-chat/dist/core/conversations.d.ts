//#region src/core/conversations.d.ts
/** One past conversation as the conversation list shows it: title, last activity, pin and preview. */
export interface ConversationSummary {
  readonly id: string;
  readonly title: string;
  /** Last activity, epoch ms; decides the bucket and the order. */
  readonly updatedAt: number;
  readonly pinned?: boolean;
  /** A one-line preview of the last message, searched along with the title. */
  readonly preview?: string;
}
/** A labelled bucket of the conversation list ("Pinned", "Today", "March 2026") with its conversations. */
export interface ConversationGroup {
  readonly id: string;
  readonly label: string;
  readonly items: readonly ConversationSummary[];
}
/** Groups (newest first inside each); empty groups are left out. `now` makes it testable; days and months fall in `timeZone` (the system's when omitted). */
export declare function groupConversations(items: readonly ConversationSummary[], now?: number, query?: string, timeZone?: string): ConversationGroup[];
//#endregion