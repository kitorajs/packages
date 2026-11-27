import { NavBadge, NavItem, NavSection } from "./model.js";
//#region src/core/badge.d.ts
/** True when the badge would draw nothing. */
export declare function isEmptyBadge(badge: NavBadge | undefined): boolean;
/** Two badges merged: counts and mentions summed, unread or-ed, the more severe dot, the first text. */
export declare function mergeBadges(a: NavBadge | undefined, b: NavBadge | undefined): NavBadge;
/** The badge of `item` merged with every descendant's (what a collapsed parent shows). */
export declare function rollupItem(item: NavItem<unknown>): NavBadge;
/** The badge of a whole section (a collapsed section header, a rail icon for that section). */
export declare function rollupSection(section: NavSection<unknown>): NavBadge;
/** Messages for the accessible badge text; override for i18n (S113). */
export interface BadgeMessages {
  readonly count: (n: number) => string;
  readonly mentions: (n: number) => string;
  readonly unread: string;
}
/** The English badge messages `badgeText` uses when none are passed. */
export declare const DEFAULT_BADGE_MESSAGES: BadgeMessages;
/** The badge as words, for the accessible name ("3 items, 1 mention, unread"); empty for no badge. */
export declare function badgeText(badge: NavBadge | undefined, messages?: BadgeMessages): string;
/** A count for display: 99+ past `max` (default 99). */
export declare function formatCount(n: number, max?: number): string;
//#endregion