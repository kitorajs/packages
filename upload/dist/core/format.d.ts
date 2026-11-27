//#region src/core/format.d.ts
/** `1536` → `"1.5 KB"`. Whole bytes stay whole; larger units keep one decimal under 10. */
export declare function formatBytes(bytes: number): string;
/** Seconds → `m:ss`, or `h:mm:ss` past an hour. Non-finite input (a live stream) → `--:--`. */
export declare function formatDuration(seconds: number): string;
/** Bytes per second → `"1.2 MB/s"`. */
export declare function formatRate(bytesPerSecond: number): string;
/** The lower-cased extension without the dot (`"Report.PDF"` → `"pdf"`), or `""`. */
export declare function extensionOf(name: string): string;
/**
 * The display seam: every styled surface formats sizes, durations and rates
 * through one of these, so a host can switch to SI units, a locale's number
 * format or its own wording with one `UploadFormatProvider` instead of
 * forking components. {@link DEFAULT_FORMATTERS} is the kit's own.
 */
export interface UploadFormatters {
  /** Byte count → label, e.g. `"1.5 KB"`. */
  readonly bytes: (bytes: number) => string;
  /** Seconds → label, e.g. `"1:05"`. */
  readonly duration: (seconds: number) => string;
  /** Bytes per second → label, e.g. `"1.2 MB/s"`. */
  readonly rate: (bytesPerSecond: number) => string;
}
/** The kit's formatters: binary units, `m:ss`, `"<size>/s"`. */
export declare const DEFAULT_FORMATTERS: UploadFormatters;
//#endregion