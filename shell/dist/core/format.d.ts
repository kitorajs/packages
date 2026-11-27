//#region src/core/format.d.ts
/** A badge count: the number, or `max+` past `max` (default 99); 0 and below draw nothing (empty string). */
export declare function formatBadgeCount(count: number, max?: number): string;
/** Initials for an avatar: the first letters of the first two words. */
export declare function initialsOf(name: string): string;
/** Status bar tones; the styled item draws a dot per tone. */
export declare const STATUS_TONES: readonly ["neutral", "success", "warning", "danger", "info"];
/** A status bar tone, one of {@link STATUS_TONES}. */
export type StatusTone = (typeof STATUS_TONES)[number];
/** Consecutive runs of entries sharing a `group` heading, in order (the settings nav's groups). */
export declare function groupSections<T extends {
  readonly group?: string;
}>(sections: readonly T[]): readonly {
  readonly group: string | undefined;
  readonly items: readonly T[];
}[];
//#endregion