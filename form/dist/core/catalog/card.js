//#region src/core/catalog/card.ts
/** Brands the number field recognises. `unknown` groups as 4-4-4-4. */
const CARD_BRANDS = [
	"visa",
	"mastercard",
	"amex",
	"discover",
	"diners",
	"jcb",
	"unionpay",
	"unknown"
];
const GROUPS_4X4 = [
	4,
	4,
	4,
	4
];
/** Longest PAN any brand issues (19 digits); the cap for `unknown`. */
const MAX_PAN_LENGTH = 19;
/** Shortest PAN any brand issues; shorter digit strings fail `luhn`. */
const MIN_PAN_LENGTH = 12;
/** Ordered: the first matching prefix wins (Mastercard 2-series before UnionPay 62). */
const BRANDS = [
	{
		brand: "amex",
		prefix: /^3[47]/,
		groups: [
			4,
			6,
			5
		],
		maxLength: 15
	},
	{
		brand: "diners",
		prefix: /^3(?:0[0-5]|[68])/,
		groups: [
			4,
			6,
			4
		],
		maxLength: 14
	},
	{
		brand: "jcb",
		prefix: /^35/,
		groups: GROUPS_4X4,
		maxLength: 16
	},
	{
		brand: "visa",
		prefix: /^4/,
		groups: [
			4,
			4,
			4,
			4,
			3
		],
		maxLength: MAX_PAN_LENGTH
	},
	{
		brand: "mastercard",
		prefix: /^(?:5[1-5]|2(?:2[2-9]|[3-6]\d|7[01]|720))/,
		groups: GROUPS_4X4,
		maxLength: 16
	},
	{
		brand: "discover",
		prefix: /^(?:6011|65|64[4-9])/,
		groups: GROUPS_4X4,
		maxLength: 16
	},
	{
		brand: "unionpay",
		prefix: /^62/,
		groups: [
			4,
			4,
			4,
			4,
			3
		],
		maxLength: MAX_PAN_LENGTH
	}
];
const UNKNOWN = {
	brand: "unknown",
	prefix: /^/,
	groups: [
		4,
		4,
		4,
		4,
		3
	],
	maxLength: MAX_PAN_LENGTH
};
/** Digits only — the canonical card number. */
const cardDigits = (raw) => String(raw ?? "").replace(/\D/g, "");
function specFor(digits) {
	return BRANDS.find((b) => b.prefix.test(digits)) ?? UNKNOWN;
}
/** The brand the leading digits indicate (`unknown` when none matches yet). */
function detectCardBrand(raw) {
	return specFor(cardDigits(raw)).brand;
}
/** Display form: digits grouped per brand (`3782 822463 10005`), capped at the brand's length. */
function formatCardNumber(raw) {
	const spec = specFor(cardDigits(raw));
	const digits = cardDigits(raw).slice(0, spec.maxLength);
	const parts = [];
	let at = 0;
	for (const size of spec.groups) {
		if (at >= digits.length) break;
		parts.push(digits.slice(at, at + size));
		at += size;
	}
	if (at < digits.length) parts.push(digits.slice(at));
	return parts.join(" ");
}
/**
* The number's input mask for `useMask` (`@kitora/primitives`), chosen by the leading digits: the brand's
* groups (Amex 4-6-5), one `9` per digit and a space between groups. It lays digits out exactly as
* {@link formatCardNumber} does, so the codec stays the one source of the grouping; the mask adds the caret.
*/
function cardNumberMask(raw) {
	return specFor(cardDigits(raw)).groups.map((size) => "9".repeat(size)).join(" ");
}
/** The expiry's input mask (`MM/YY`); the field writes it eagerly, so `7` shows `07/` once the codec pads the month. */
const CARD_EXPIRY_MASK = "99/99";
/** The security code's input mask: three digits and an optional fourth (Amex). */
const CARD_CVC_MASK = "999?9";
/** Luhn (mod 10) check over the digits; numbers shorter than {@link MIN_PAN_LENGTH} fail. */
function luhnValid(raw) {
	const digits = cardDigits(raw);
	if (digits.length < MIN_PAN_LENGTH) return false;
	let sum = 0;
	for (let i = 0; i < digits.length; i++) {
		let d = Number(digits[digits.length - 1 - i]);
		if (i % 2 === 1) {
			d *= 2;
			if (d > 9) d -= 9;
		}
		sum += d;
	}
	return sum % 10 === 0;
}
/** Two-digit years are in this century (cards expire at most ~20 years out). */
const CENTURY = 2e3;
const MONTHS_IN_YEAR = 12;
/** `"MM/YY"` (or `"MM/YYYY"`, or a `{ month, year }`) → numbers; `null` when malformed or month out of range. */
function parseExpiry(value) {
	if (typeof value === "object" && value !== null && "month" in value && "year" in value) {
		const { month, year } = value;
		return typeof month === "number" && typeof year === "number" && month >= 1 && month <= MONTHS_IN_YEAR ? {
			month,
			year
		} : null;
	}
	const m = /^(\d{2})\s*\/\s*(\d{2}|\d{4})$/.exec(String(value ?? "").trim());
	if (!m) return null;
	const month = Number(m[1]);
	const year = m[2].length === 2 ? CENTURY + Number(m[2]) : Number(m[2]);
	return month >= 1 && month <= MONTHS_IN_YEAR ? {
		month,
		year
	} : null;
}
/** A card is valid through the LAST day of its expiry month; expired from the first day of the next. */
function isExpired(exp, now = /* @__PURE__ */ new Date()) {
	return now >= new Date(exp.year, exp.month, 1);
}
/** Card number: shown grouped, stored as digits capped at the brand's length. */
const cardNumberCodec = {
	format: (v) => formatCardNumber(v),
	parse: (s) => {
		const digits = cardDigits(s);
		return digits.slice(0, specFor(digits).maxLength);
	}
};
/**
* Card expiry typed as digits: `"7"` → `"07"` (a month above 1 cannot take a
* second digit), `"0729"` → `"07/29"`. Canonical and display are both `MM/YY`.
*/
const cardExpiryCodec = {
	format: (v) => typeof v === "string" ? v : "",
	parse: (s) => {
		let d = cardDigits(s).slice(0, 4);
		if (d.length === 1 && Number(d) > 1) d = `0${d}`;
		return d.length > 2 ? `${d.slice(0, 2)}/${d.slice(2)}` : d;
	}
};
//#endregion
export { CARD_BRANDS, CARD_CVC_MASK, CARD_EXPIRY_MASK, cardDigits, cardExpiryCodec, cardNumberCodec, cardNumberMask, detectCardBrand, formatCardNumber, isExpired, luhnValid, parseExpiry };
