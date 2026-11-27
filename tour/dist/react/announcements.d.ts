import { Announcement } from "../core/announcements.js";
import "../core/index.js";
import { StorageOption } from "./storage.js";
import { SeenSetControl } from "./seen.js";
//#region src/react/announcements.d.ts
/** Options for `useAnnouncements`: the feed, its storage key, a `since` cut-off and an optional host-owned seen list. */
export interface UseAnnouncementsOptions extends SeenSetControl {
  readonly items: readonly Announcement[];
  /**
   * Storage key for the seen list.
   * @default "whats-new"
   */
  readonly id?: string;
  /** Hide announcements older than this ISO date (the user's sign-up). */
  readonly since?: string | null;
  readonly storage?: StorageOption;
}
/** What `useAnnouncements` returns: the visible and unseen announcements and ways to mark them seen. */
export interface AnnouncementsController {
  readonly items: readonly Announcement[];
  readonly unseen: readonly Announcement[];
  readonly unseenCount: number;
  readonly ready: boolean;
  isSeen(id: string): boolean;
  markSeen(id: string): void;
  markAllSeen(): void;
  reset(): void;
}
/** The "What's new" feed with a persisted seen list, newest first; unseen counts stay 0 until storage has been read. */
export declare function useAnnouncements({ items, id, since, storage, seen: seenIds, onSeenChange }: UseAnnouncementsOptions): AnnouncementsController;
//#endregion