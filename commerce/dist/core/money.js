//#region src/core/money.ts
/** Minor-unit digits per currency, read once from Intl and cached (2 when Intl does not know the code). */
const digitsCache = /* @__PURE__ */ new Map();
/** How many decimal digits the currency's minor unit has: 2 for USD, 0 for JPY, 3 for KWD. */
function minorDigits(currency) {
	const cached = digitsCache.get(currency);
	if (cached !== void 0) return cached;
	let digits = 2;
	try {
		digits = new Intl.NumberFormat("en", {
			style: "currency",
			currency
		}).resolvedOptions().maximumFractionDigits ?? 2;
	} catch {
		digits = 2;
	}
	digitsCache.set(currency, digits);
	return digits;
}
/** Money from minor units (rounded to an integer). */
function money(amount, currency) {
	return {
		amount: Math.round(amount),
		currency
	};
}
/** Money from a major-unit number (`fromMajor(19.99, "USD")` is 1999 cents). */
function fromMajor(major, currency) {
	return money(major * 10 ** minorDigits(currency), currency);
}
/** The amount in major units, for charts and inputs. */
function toMajor(value) {
	return value.amount / 10 ** minorDigits(value.currency);
}
/** Zero in a currency. */
function zero(currency) {
	return {
		amount: 0,
		currency
	};
}
function sameCurrency(a, b) {
	if (a.currency !== b.currency) throw new Error(`commerce: cannot combine ${a.currency} with ${b.currency}`);
}
/** The sum of two amounts in the same currency; throws when the currencies differ. */
function add(a, b) {
	sameCurrency(a, b);
	return {
		amount: a.amount + b.amount,
		currency: a.currency
	};
}
/** `a` minus `b` in the same currency; throws when the currencies differ. */
function subtract(a, b) {
	sameCurrency(a, b);
	return {
		amount: a.amount - b.amount,
		currency: a.currency
	};
}
/** Multiply by a quantity or factor, rounding half away from zero to whole minor units. */
function multiply(value, factor) {
	return money(value.amount * factor, value.currency);
}
/** `percent` of a value (`percentOf(m, 8.25)` is 8.25 %), rounded to whole minor units. */
function percentOf(value, percent) {
	return money(value.amount * percent / 100, value.currency);
}
/** The sum of a list of amounts; zero in `currency` for an empty list. */
function sum(values, currency) {
	return values.reduce((acc, v) => add(acc, v), zero(currency));
}
/** The smaller of two amounts in the same currency. */
function minMoney(a, b) {
	sameCurrency(a, b);
	return a.amount <= b.amount ? a : b;
}
/** Whether an amount is zero. */
function isZero(value) {
	return value.amount === 0;
}
/** The default formatter: `Intl.NumberFormat` in the given locale, currency style. */
function intlMoneyFormatter(locale, options) {
	const cache = /* @__PURE__ */ new Map();
	return { format(value) {
		let nf = cache.get(value.currency);
		if (!nf) {
			nf = new Intl.NumberFormat(locale, {
				style: "currency",
				currency: value.currency,
				...options?.compact ? {
					minimumFractionDigits: 0,
					maximumFractionDigits: minorDigits(value.currency)
				} : {}
			});
			cache.set(value.currency, nf);
		}
		return nf.format(toMajor(value));
	} };
}
//#endregion
export { add, fromMajor, intlMoneyFormatter, isZero, minMoney, minorDigits, money, multiply, percentOf, subtract, sum, toMajor, zero };
