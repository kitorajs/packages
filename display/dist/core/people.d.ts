//#region src/core/people.d.ts
/** Presence states an avatar can show; `offline` draws a hollow dot. */
export declare const PRESENCE: readonly ["online", "away", "busy", "offline"];
/** A presence state an avatar can show: one of `PRESENCE`. */
export type Presence = (typeof PRESENCE)[number];
/** Up to two initials: first and last word (`"Ada Lovelace"` → `AL`), or the first two letters of one word. */
export declare function initials(name: string): string;
/** A stable hue (0–359) from a string, so a person keeps their colour across renders and pages. */
export declare function hueFor(seed: string): number;
/** Splits a list for an avatar group: the first `max` shown, the rest counted in a `+N` chip. `max` below 1 shows one. */
export declare function splitOverflow<T>(items: readonly T[], max: number): {
  readonly visible: readonly T[];
  readonly hidden: readonly T[];
};
/** `3 min. ago`, `in 2 days`, `now`; `now` passed in so it is testable and SSR-stable. */
export declare function formatRelative(date: Date | number, now: Date | number, locale?: string): string;
//#endregion