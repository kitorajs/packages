//#region src/dom/environment.d.ts
/** Fallback when the runtime cannot tell (SSR, locked-down browsers). */
export declare const FALLBACK_TIME_ZONE = "UTC";
/** A short list for runtimes without `Intl.supportedValuesOf`. */
export declare const COMMON_TIME_ZONES: readonly string[];
/** The viewer's IANA zone from Intl. */
export declare function localTimeZone(): string;
/** Every zone the runtime supports, or the common list. */
export declare function supportedTimeZones(): readonly string[];
/** The viewer's preferred locale, or undefined (Intl then uses its default). */
export declare function localLocale(): string | undefined;
//#endregion