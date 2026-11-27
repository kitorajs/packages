import { EN_MESSAGES, weekdayName } from "../messages.js";
import { createRegistry } from "../model/registry.js";
import { cardExpiryCodec, cardNumberCodec, isExpired, luhnValid, parseExpiry } from "./card.js";
import { matrixAnswered } from "./matrix.js";
import { compareTime, parseTime } from "./time.js";
import { richTextLength } from "./rich-text.js";
import { AVAILABILITY_DAYS, availabilityProblem } from "./availability.js";
import { WCAG_AA_NORMAL, contrastRatio, parseColor } from "./color.js";
import { isLatLng } from "./geo.js";
import { dateRulesProblem } from "./date-rules.js";
//#region src/core/catalog/registry.ts
/** Names this registry defines — what a definition may reference without registering anything. */
const CATALOG_VALIDATORS = [
	"luhn",
	"notExpired",
	"matrixRows",
	"timeRange",
	"richTextLength",
	"availability",
	"color",
	"contrast",
	"latLng",
	"dateRules"
];
/** Codec names this registry defines (same contract as `CATALOG_VALIDATORS`). */
const CATALOG_CODECS = ["cardNumber", "cardExpiry"];
/** Default messages (a node's `message` overrides them, as for every named rule). */
/**
* English text of each catalog validator's message — an English view of the
* `catalog.*` keys of the message catalog (core/messages.ts), kept for callers
* that read it. Validators themselves speak the form's locale through
* `ctx.messages`.
*/
const CATALOG_MESSAGES = {
	luhn: EN_MESSAGES["catalog.luhn"],
	expiryFormat: EN_MESSAGES["catalog.expiryFormat"],
	expired: EN_MESSAGES["catalog.expired"],
	allRows: EN_MESSAGES["catalog.allRows"],
	someRows: EN_MESSAGES["catalog.someRows"],
	timeFormat: EN_MESSAGES["catalog.timeFormat"],
	timeRange: EN_MESSAGES["catalog.timeRange"],
	timeMin: EN_MESSAGES["catalog.timeMin"],
	timeMax: EN_MESSAGES["catalog.timeMax"],
	richTextMin: EN_MESSAGES["catalog.richTextMin"],
	richTextMax: EN_MESSAGES["catalog.richTextMax"],
	availabilityFormat: EN_MESSAGES["catalog.availabilityFormat"],
	availabilityOrder: EN_MESSAGES["catalog.availabilityOrder"],
	availabilityOverlap: EN_MESSAGES["catalog.availabilityOverlap"],
	color: EN_MESSAGES["catalog.color"],
	contrast: EN_MESSAGES["catalog.contrast"],
	latLng: EN_MESSAGES["catalog.latLng"],
	dateFormat: EN_MESSAGES["catalog.dateFormat"],
	dateMin: EN_MESSAGES["catalog.dateMin"],
	dateMax: EN_MESSAGES["catalog.dateMax"],
	datePast: EN_MESSAGES["catalog.datePast"],
	dateFuture: EN_MESSAGES["catalog.dateFuture"],
	dateUnavailable: EN_MESSAGES["catalog.dateUnavailable"]
};
/** Message key per availability problem kind (exhaustive: a new kind is a compile error here). */
const AVAILABILITY_MESSAGES = {
	format: "catalog.availabilityFormat",
	order: "catalog.availabilityOrder",
	overlap: "catalog.availabilityOverlap"
};
const isEmpty = (v) => v == null || v === "";
const isObject = (j) => typeof j === "object" && j !== null && !Array.isArray(j);
const isMatrixValue = (v) => typeof v === "object" && v !== null && !Array.isArray(v);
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
function catalogRegistry() {
	return createRegistry().validator("luhn", { fn: (value, _args, ctx) => isEmpty(value) || luhnValid(value) ? void 0 : ctx.messages.t("catalog.luhn") }).validator("notExpired", { fn: (value, _args, ctx) => {
		if (isEmpty(value)) return void 0;
		const exp = parseExpiry(value);
		if (!exp) return ctx.messages.t("catalog.expiryFormat");
		return isExpired(exp) ? ctx.messages.t("catalog.expired") : void 0;
	} }).validator("matrixRows", { fn: (value, args, ctx) => {
		if (!isObject(args) || !Array.isArray(args.rows)) return void 0;
		const rows = args.rows.filter((r) => typeof r === "string");
		const need = args.required === "all" ? rows.length : typeof args.required === "number" ? args.required : 0;
		if (matrixAnswered(isMatrixValue(value) ? value : void 0, rows) >= need) return void 0;
		return need === rows.length ? ctx.messages.t("catalog.allRows") : ctx.messages.t("catalog.someRows", { n: need });
	} }).validator("timeRange", { fn: (value, args, ctx) => {
		if (isEmpty(value)) return void 0;
		if (!parseTime(value)) return ctx.messages.t("catalog.timeFormat");
		const min = isObject(args) && typeof args.min === "string" ? args.min : void 0;
		const max = isObject(args) && typeof args.max === "string" ? args.max : void 0;
		const low = min !== void 0 && compareTime(value, min) < 0;
		const high = max !== void 0 && compareTime(value, max) > 0;
		if (!low && !high) return void 0;
		if (min !== void 0 && max !== void 0) return ctx.messages.t("catalog.timeRange", {
			min,
			max
		});
		return low ? ctx.messages.t("catalog.timeMin", { min: min ?? "" }) : ctx.messages.t("catalog.timeMax", { max: max ?? "" });
	} }).validator("richTextLength", { fn: (value, args, ctx) => {
		if (value == null || value === "") return void 0;
		const len = richTextLength(value);
		const min = isObject(args) && typeof args.min === "number" ? args.min : void 0;
		const max = isObject(args) && typeof args.max === "number" ? args.max : void 0;
		if (min !== void 0 && len < min) return ctx.messages.t("catalog.richTextMin", { n: min });
		if (max !== void 0 && len > max) return ctx.messages.t("catalog.richTextMax", { n: max });
	} }).validator("availability", { fn: (value, _args, ctx) => {
		const problem = availabilityProblem(value);
		return problem ? ctx.messages.t(AVAILABILITY_MESSAGES[problem.kind], { day: weekdayName(AVAILABILITY_DAYS.indexOf(problem.day), ctx.messages.locale) }) : void 0;
	} }).validator("color", { fn: (value, _args, ctx) => isEmpty(value) || parseColor(value) !== null ? void 0 : ctx.messages.t("catalog.color") }).validator("contrast", { fn: (value, args, ctx) => {
		const against = isObject(args) && typeof args.against === "string" ? parseColor(args.against) : null;
		const color = parseColor(value);
		if (!against || !color) return void 0;
		const min = isObject(args) && typeof args.min === "number" ? args.min : WCAG_AA_NORMAL;
		const ratio = contrastRatio(color, against) ?? 0;
		return ratio >= min ? void 0 : ctx.messages.t("catalog.contrast", {
			against,
			ratio: ratio.toFixed(2),
			min
		});
	} }).validator("latLng", { fn: (value, _args, ctx) => value == null || isLatLng(value) ? void 0 : ctx.messages.t("catalog.latLng") }).validator("dateRules", { fn: (value, args, ctx) => dateRulesProblem(value, args, ctx.messages) }).codec("cardNumber", cardNumberCodec).codec("cardExpiry", cardExpiryCodec);
}
//#endregion
export { CATALOG_CODECS, CATALOG_MESSAGES, CATALOG_VALIDATORS, catalogRegistry };
