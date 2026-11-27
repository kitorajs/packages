import { ModelRegistry } from "../model/registry.js";
//#region src/core/catalog/registry.d.ts
/** Names this registry defines — what a definition may reference without registering anything. */
export declare const CATALOG_VALIDATORS: readonly ["luhn", "notExpired", "matrixRows", "timeRange", "richTextLength", "availability", "color", "contrast", "latLng", "dateRules"];
/** Codec names this registry defines (same contract as `CATALOG_VALIDATORS`). */
export declare const CATALOG_CODECS: readonly ["cardNumber", "cardExpiry"];
/** Default messages (a node's `message` overrides them, as for every named rule). */
/**
 * English text of each catalog validator's message — an English view of the
 * `catalog.*` keys of the message catalog (core/messages.ts), kept for callers
 * that read it. Validators themselves speak the form's locale through
 * `ctx.messages`.
 */
export declare const CATALOG_MESSAGES: {
  readonly luhn: "Card number is not valid";
  readonly expiryFormat: "Use MM/YY";
  readonly expired: "Card has expired";
  readonly allRows: "Answer every row";
  readonly someRows: {
    readonly one: "Answer at least {n} row";
    readonly other: "Answer at least {n} rows";
  };
  readonly timeFormat: "Enter a time as HH:mm";
  readonly timeRange: "Choose a time between {min} and {max}";
  readonly timeMin: "Choose {min} or later";
  readonly timeMax: "Choose {max} or earlier";
  readonly richTextMin: {
    readonly one: "Write at least {n} character";
    readonly other: "Write at least {n} characters";
  };
  readonly richTextMax: {
    readonly one: "Use at most {n} character";
    readonly other: "Use at most {n} characters";
  };
  readonly availabilityFormat: "{day}: enter times as HH:mm";
  readonly availabilityOrder: "{day}: each range must end after it starts";
  readonly availabilityOverlap: "{day}: ranges overlap";
  readonly color: "Enter a colour as #rrggbb or rgb(r g b)";
  readonly contrast: "Contrast with {against} is {ratio}:1, below {min}:1";
  readonly latLng: "Choose a point on the map or enter a latitude (−90…90) and longitude (−180…180)";
  readonly dateFormat: "Enter a date as YYYY-MM-DD";
  readonly dateMin: "Choose {min} or later";
  readonly dateMax: "Choose {max} or earlier";
  readonly datePast: "Choose today or a later date";
  readonly dateFuture: "Choose today or an earlier date";
  readonly dateUnavailable: "That date is not available";
};
/**
 * A registry holding every catalog validator and codec:
 * - `luhn` — card number checksum (empty passes; `required` is separate);
 * - `notExpired` — `"MM/YY"` or `{ month, year }` not in the past (valid through the month's end);
 * - `matrixRows` — args `{ rows, required: "all" | n }`: how many matrix rows must be answered;
 * - `timeRange` — args `{ min?, max? }` as `"HH:mm"`: inclusive bounds on a time of day;
 * - `richTextLength` — args `{ min?, max? }`: characters of a rich-text value's text content (JSON doc or HTML), not its markup;
 * - `availability` — a weekly availability value has well-formed, ordered, non-overlapping ranges per day;
 * - `color` — a canonical `#rrggbb` (anything `parseColor` accepts passes, so a draft typed as `rgb()` is not an error);
 * - `contrast` — args `{ against, min? }`: WCAG contrast of the colour with `against` is at least `min` (default 4.5, AA body text); meant as a `warn` rule;
 * - `latLng` — `{ lat, lng }` inside the WGS 84 bounds;
 * - `dateRules` — args `{ min?, max?, disablePast?, disableFuture?, rules?, today?, timeZone? }`: a date (or each end of a `{ from, to }` range) is not blocked by `@kitora/pickers/core`'s date rules; the message is the rule's reason, else the catalog's (see catalog/date-rules.ts);
 * - codecs `cardNumber` (grouped ⇄ digits) and `cardExpiry` (digits → `MM/YY`).
 */
export declare function catalogRegistry(): ModelRegistry;
//#endregion