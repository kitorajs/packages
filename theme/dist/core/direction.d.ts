//#region src/core/direction.d.ts
/** The resolved reading directions (`auto` is resolved by the browser, never stored). */
export declare const DIRECTIONS: readonly ["ltr", "rtl"];
/** A resolved reading direction: `ltr` or `rtl`. */
export type Direction = (typeof DIRECTIONS)[number];
/** Used when nothing says otherwise: HTML's own default. */
export declare const DEFAULT_DIRECTION: Direction;
/** Whether `value` is a {@link Direction}; use it to read an untrusted attribute or stored choice. */
export declare function isDirection(value: unknown): value is Direction;
/**
 * The first candidate that is a direction, compared case-insensitively
 * (attributes are written `RTL` too); anything else, `auto` included, is
 * skipped; none at all gives `ltr`. Pass the most specific source first:
 * `resolveDirection(props.dir, element.dir, documentDir)`.
 */
export declare function resolveDirection(...candidates: readonly (string | null | undefined)[]): Direction;
/** The other direction. */
export declare function flipDirection(dir: Direction): Direction;
/**
 * Primary language subtags written right to left (Arabic, Aramaic, Dhivehi,
 * Persian, Hebrew and its old `iw` code, N'Ko, Pashto, Sindhi, Syriac, Uyghur,
 * Urdu, Yiddish, Sorani Kurdish). A script subtag overrides it either way
 * (`az-Arab` is rtl, `ku-Latn` is ltr), see {@link directionForLocale}.
 */
export declare const RTL_LANGUAGES: ReadonlySet<string>;
/** Script subtags written right to left. */
export declare const RTL_SCRIPTS: ReadonlySet<string>;
/** The direction a BCP 47 locale is written in: `ar-EG` → rtl, `en-US` → ltr, `az-Arab` → rtl. */
export declare function directionForLocale(locale: string): Direction;
//#endregion