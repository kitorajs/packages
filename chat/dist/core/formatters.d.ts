//#region src/core/formatters.d.ts
/** Every label the chat parts format from a number; pass your own to change locale or wording in one place. */
export interface ChatFormatters {
  /** Clock time on a message row ("14:05"). */
  time(ms: number): string;
  /** A day heading for the local midnight `dayStart` ("Today", "Monday", "March 3"). */
  day(dayStart: number, now?: number): string;
  /** A short age ("just now", "5m ago") for comments, thread summaries and feeds. */
  relative(ms: number, now?: number): string;
  /** A file size for attachment chips ("1.2 KB"). */
  bytes(n: number): string;
}
/** Human file size: 1.2 KB, 3.4 MB. */
export declare function formatBytes(n: number): string;
/** The kit's formatters, on the runtime's default locale. */
export declare const DEFAULT_FORMATTERS: ChatFormatters;
/** The default formatters bound to one BCP 47 locale (the cheap way to localise every label), and optionally to a time zone. */
export declare function localeFormatters(locale: string, timeZone?: string): ChatFormatters;
//#endregion