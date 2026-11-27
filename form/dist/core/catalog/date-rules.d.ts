import { Json } from "../model/types.js";
import { MessageKey, MessageParams } from "../messages.js";
import { DateBlock, IsoDate } from "@kitora/pickers/core";
//#region src/core/catalog/date-rules.d.ts
/** What the validator needs from the store's translator. */
interface Translate {
  t: (key: MessageKey, params?: MessageParams) => string;
}
/** The days a posted value holds: one date, or a range's ends; null when the value is not a date or a `{ from, to }` of dates. */
export declare function postedDays(value: unknown): IsoDate[] | null;
/** The words for a block: its reason, else the catalog message for its code. */
export declare function dateBlockMessage(block: DateBlock, args: {
  readonly min?: IsoDate;
  readonly max?: IsoDate;
}, messages: Translate): string;
/**
 * The `dateRules` validator: args `{ min?, max?, disablePast?, disableFuture?,
 * rules?, today?, timeZone? }` (`today` pins the day `disablePast` reads,
 * else the server's clock in `timeZone`, else in the host zone). An empty
 * value passes (`required` is separate); a value that is not a date fails
 * with `catalog.dateFormat`.
 */
export declare function dateRulesProblem(value: unknown, args: Json | undefined, messages: Translate): string | undefined;
//#endregion
export {};