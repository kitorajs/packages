//#region src/core/announcements.d.ts
/** One dated entry in the "What's new" feed. */
export interface Announcement {
  readonly id: string;
  /** ISO date (`2026-10-14`); sorts as text. */
  readonly date: string;
  readonly title: string;
  readonly body?: string;
  /** A short label: New, Improved, Fixed, Beta. */
  readonly tag?: string;
  readonly href?: string;
}
/** Newest first; ties keep their input order. */
export declare function sortAnnouncements(items: readonly Announcement[]): readonly Announcement[];
/** The announcements dated on or after `since` (all when null), newest first. */
export declare function visibleAnnouncements(items: readonly Announcement[], since?: string | null): readonly Announcement[];
/** The visible announcements this user has not seen. */
export declare function unseenAnnouncements(items: readonly Announcement[], seen: readonly string[], since?: string | null): readonly Announcement[];
//#endregion