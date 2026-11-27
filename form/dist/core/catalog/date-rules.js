import { compileDateRules, dateRuleSetFromJson, parseIsoDate, todayIso } from "@kitora/pickers/core";
//#region src/core/catalog/date-rules.ts
/** The catalog message of each block code, used when the matching rule gives no reason. */
const BLOCK_MESSAGES = {
	"before-min": "catalog.dateMin",
	"after-max": "catalog.dateMax",
	past: "catalog.datePast",
	future: "catalog.dateFuture",
	rule: "catalog.dateUnavailable",
	custom: "catalog.dateUnavailable",
	data: "catalog.dateUnavailable"
};
const isObject = (j) => typeof j === "object" && j !== null && !Array.isArray(j);
const isDay = (v) => typeof v === "string" && parseIsoDate(v) !== null;
/** The days a posted value holds: one date, or a range's ends; null when the value is not a date or a `{ from, to }` of dates. */
function postedDays(value) {
	if (typeof value === "string") return isDay(value) ? [value] : null;
	if (typeof value !== "object" || value === null || Array.isArray(value)) return null;
	const ends = ["from" in value ? value.from : void 0, "to" in value ? value.to : void 0].filter((d) => d !== void 0 && d !== null && d !== "");
	return ends.every(isDay) ? ends : null;
}
/** The words for a block: its reason, else the catalog message for its code. */
function dateBlockMessage(block, args, messages) {
	if (block.reason !== void 0) return block.reason;
	return messages.t(BLOCK_MESSAGES[block.code], {
		min: args.min ?? "",
		max: args.max ?? ""
	});
}
/**
* The `dateRules` validator: args `{ min?, max?, disablePast?, disableFuture?,
* rules?, today?, timeZone? }` (`today` pins the day `disablePast` reads,
* else the server's clock in `timeZone`, else in the host zone). An empty
* value passes (`required` is separate); a value that is not a date fails
* with `catalog.dateFormat`.
*/
function dateRulesProblem(value, args, messages) {
	if (value == null || value === "") return void 0;
	const days = postedDays(value);
	if (days === null) return messages.t("catalog.dateFormat");
	const set = dateRuleSetFromJson(args);
	const zone = isObject(args) && typeof args.timeZone === "string" ? args.timeZone : void 0;
	const check = compileDateRules({
		...set,
		today: set.today ?? todayIso(zone)
	});
	for (const day of days) {
		const block = check(day);
		if (block) return dateBlockMessage(block, set, messages);
	}
}
//#endregion
export { dateBlockMessage, dateRulesProblem, postedDays };
