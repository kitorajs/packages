//#region src/core/card.ts
/** The card brands the field detects; `"unknown"` until the leading digits match one. */
const CARD_BRANDS = [
	"visa",
	"mastercard",
	"amex",
	"discover",
	"unknown"
];
const BRAND_RULES = [
	{
		brand: "amex",
		label: "American Express",
		pattern: /^3[47]/,
		groups: [
			4,
			6,
			5
		],
		lengths: [15],
		cvc: 4
	},
	{
		brand: "visa",
		label: "Visa",
		pattern: /^4/,
		groups: [
			4,
			4,
			4,
			4
		],
		lengths: [
			13,
			16,
			19
		],
		cvc: 3
	},
	{
		brand: "mastercard",
		label: "Mastercard",
		pattern: /^(5[1-5]|2(2[2-9]|[3-6]\d|7[01]|720))/,
		groups: [
			4,
			4,
			4,
			4
		],
		lengths: [16],
		cvc: 3
	},
	{
		brand: "discover",
		label: "Discover",
		pattern: /^(6011|65|64[4-9])/,
		groups: [
			4,
			4,
			4,
			4
		],
		lengths: [16, 19],
		cvc: 3
	}
];
const UNKNOWN_RULE = {
	label: "Card",
	groups: [
		4,
		4,
		4,
		4,
		3
	],
	lengths: [16],
	cvc: 3
};
/** Only the digits of a typed value. */
function digitsOnly(value) {
	return value.replace(/\D+/g, "");
}
/** The card brand from a number's leading digits, or `"unknown"`. */
function detectCardBrand(digits) {
	return BRAND_RULES.find((r) => r.pattern.test(digits))?.brand ?? "unknown";
}
function ruleFor(brand) {
	return BRAND_RULES.find((r) => r.brand === brand) ?? UNKNOWN_RULE;
}
/** The display name of a brand ("Visa", "American Express"); `"Card"` for an unknown one. */
function cardBrandLabel(brand) {
	return ruleFor(brand).label;
}
/** The longest number the brand allows, for the input's cap. */
function maxCardLength(brand) {
	return Math.max(...ruleFor(brand).lengths);
}
/** How many digits the brand's security code has (4 for Amex, else 3). */
function cvcLength(brand) {
	return ruleFor(brand).cvc;
}
/**
* The number's input mask for `useMask` (`@kitora/primitives`), chosen by the leading digits: the brand's groups
* up to its longest number (the rest in one last group), one `9` per digit, a space between groups, and `?` after
* its shortest number so a 16-digit Visa is complete. It lays digits out exactly as {@link formatCardNumber} does.
*/
function cardNumberMask(raw) {
	const rule = ruleFor(detectCardBrand(digitsOnly(raw)));
	const max = Math.max(...rule.lengths);
	const min = Math.min(...rule.lengths);
	const sizes = [];
	let left = max;
	for (const size of rule.groups) {
		if (left <= 0) break;
		sizes.push(Math.min(size, left));
		left -= size;
	}
	if (left > 0) sizes.push(left);
	let mask = "";
	let digits = 0;
	for (const [index, size] of sizes.entries()) {
		if (index > 0) mask += " ";
		for (let i = 0; i < size; i++) {
			if (digits === min && min < max) mask += "?";
			mask += "9";
			digits++;
		}
	}
	return mask;
}
/** The expiry's input mask, laid out as {@link formatExpiry} writes it (`MM / YY`). */
const CARD_EXPIRY_MASK = "99 / 99";
/** The security code's input mask for a brand: one `9` per digit it takes. */
function cardCvcMask(brand) {
	return "9".repeat(cvcLength(brand));
}
/** Group digits for display ("4242 4242 4242 4242", "3782 822463 10005"), capped to the brand's maximum. */
function formatCardNumber(value) {
	const digits = digitsOnly(value);
	const brand = detectCardBrand(digits);
	const capped = digits.slice(0, maxCardLength(brand));
	const out = [];
	let i = 0;
	for (const size of ruleFor(brand).groups) {
		if (i >= capped.length) break;
		out.push(capped.slice(i, i + size));
		i += size;
	}
	if (i < capped.length) out.push(capped.slice(i));
	return out.join(" ");
}
/** The Luhn (mod 10) checksum every card number carries. */
function luhnValid(digits) {
	if (!/^\d+$/.test(digits)) return false;
	let total = 0;
	let double = false;
	for (let i = digits.length - 1; i >= 0; i--) {
		let d = Number(digits[i]);
		if (double) {
			d *= 2;
			if (d > 9) d -= 9;
		}
		total += d;
		double = !double;
	}
	return total % 10 === 0;
}
/** Error codes, so the ui maps them to its own words (and a host to its locale). */
const CARD_ERRORS = [
	"number-incomplete",
	"number-invalid",
	"expiry-incomplete",
	"expiry-invalid",
	"expiry-past",
	"cvc-incomplete",
	"name-missing"
];
/** Check a card number's length for its brand and its Luhn checksum; null when valid. */
function validateCardNumber(value) {
	const digits = digitsOnly(value);
	const brand = detectCardBrand(digits);
	if (!ruleFor(brand).lengths.includes(digits.length)) return digits.length < maxCardLength(brand) ? "number-incomplete" : "number-invalid";
	return luhnValid(digits) ? null : "number-invalid";
}
/** Format typed expiry as "MM / YY" (a leading 2–9 becomes 0M). */
function formatExpiry(value) {
	let digits = digitsOnly(value).slice(0, 4);
	if (digits.length === 1 && Number(digits) > 1) digits = `0${digits}`;
	return digits.length <= 2 ? digits : `${digits.slice(0, 2)} / ${digits.slice(2)}`;
}
/** Parse "MM / YY" into a month and a four-digit year, or null when incomplete. */
function parseExpiry(value) {
	const digits = digitsOnly(value);
	if (digits.length !== 4) return null;
	return {
		month: Number(digits.slice(0, 2)),
		year: 2e3 + Number(digits.slice(2))
	};
}
/** Expiry validity against `now`: a card is good through the last day of its month. */
function validateExpiry(value, now) {
	const parsed = parseExpiry(value);
	if (!parsed) return "expiry-incomplete";
	if (parsed.month < 1 || parsed.month > 12) return "expiry-invalid";
	const nowIndex = now.getFullYear() * 12 + now.getMonth();
	return parsed.year * 12 + (parsed.month - 1) < nowIndex ? "expiry-past" : null;
}
/** Check that a security code has the brand's digit count; null when valid. */
function validateCvc(value, brand) {
	return digitsOnly(value).length === cvcLength(brand) ? null : "cvc-incomplete";
}
/** The masked display form: "•••• 4242". */
function maskedCard(summary) {
	return `•••• ${summary.last4}`;
}
//#endregion
export { CARD_BRANDS, CARD_ERRORS, CARD_EXPIRY_MASK, cardBrandLabel, cardCvcMask, cardNumberMask, cvcLength, detectCardBrand, digitsOnly, formatCardNumber, formatExpiry, luhnValid, maskedCard, maxCardLength, parseExpiry, validateCardNumber, validateCvc, validateExpiry };
