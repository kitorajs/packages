//#region src/core/zone.d.ts
/** The machine's own zone, the default display zone. */
export declare function localTimeZone(): string;
/** Is `timeZone` an IANA name this runtime knows? */
export declare function isValidTimeZone(timeZone: string): boolean;
/** The zone's UTC offset at `instant`, in minutes (New York in winter: -300). */
export declare function zoneOffset(instant: Date, timeZone: string): number;
/** Instant → wall time in `timeZone` (a Date whose local fields read as that zone's clock). */
export declare function toZoned(instant: Date, timeZone: string): Date;
/** Wall time in `timeZone` → the instant. */
export declare function fromZoned(wall: Date, timeZone: string): Date;
/** Short label for a zone at an instant, e.g. "GMT+5:30" or "EST". */
export declare function zoneLabel(instant: Date, timeZone: string, locale?: string): string;
//#endregion