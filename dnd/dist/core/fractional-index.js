//#region src/core/fractional-index.ts
/** Base-62 digits in ASCII order, so string order is numeric order. */
const BASE_62_DIGITS = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz";
const ZERO = "0";
const LAST_DIGIT = "z";
/** The first non-negative integer key head: `a` + one digit. */
const FIRST_POSITIVE_HEAD = "a";
const LAST_POSITIVE_HEAD = "z";
const FIRST_NEGATIVE_HEAD = "A";
const LAST_NEGATIVE_HEAD = "Z";
/** An integer part with head `a` has one digit; each later letter adds one. */
const INTEGER_LENGTH_OFFSET = 2;
const SMALLEST_INTEGER = FIRST_NEGATIVE_HEAD + ZERO.repeat(26);
/** Midpoint rounding factor. */
const HALF = .5;
/** Thrown for a key that is not in this format, or for `a >= b`. */
var FractionalIndexError = class extends Error {
	name = "FractionalIndexError";
};
function integerLength(head) {
	if (head >= FIRST_POSITIVE_HEAD && head <= LAST_POSITIVE_HEAD) return head.charCodeAt(0) - FIRST_POSITIVE_HEAD.charCodeAt(0) + INTEGER_LENGTH_OFFSET;
	if (head >= FIRST_NEGATIVE_HEAD && head <= LAST_NEGATIVE_HEAD) return LAST_NEGATIVE_HEAD.charCodeAt(0) - head.charCodeAt(0) + INTEGER_LENGTH_OFFSET;
	throw new FractionalIndexError(`invalid order key head: ${head}`);
}
function integerPart(key) {
	const length = integerLength(key.charAt(0));
	if (length > key.length) throw new FractionalIndexError(`invalid order key: ${key}`);
	return key.slice(0, length);
}
function validate(key) {
	if (key === SMALLEST_INTEGER) throw new FractionalIndexError(`invalid order key: ${key}`);
	for (const ch of key) if (!"0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz".includes(ch)) throw new FractionalIndexError(`invalid order key: ${key}`);
	const int = integerPart(key);
	if (key.slice(int.length).endsWith(ZERO)) throw new FractionalIndexError(`invalid order key: ${key}`);
}
/** A key strictly between fractions `a` and `b` (`b` null = 1). Neither ends in 0; `a < b`. */
function midpoint(a, b) {
	if (b !== null) {
		let n = 0;
		while ((a.charAt(n) || ZERO) === b.charAt(n)) n++;
		if (n > 0) return b.slice(0, n) + midpoint(a.slice(n), b.slice(n));
	}
	const digitA = a ? BASE_62_DIGITS.indexOf(a.charAt(0)) : 0;
	const digitB = b !== null ? BASE_62_DIGITS.indexOf(b.charAt(0)) : 62;
	if (digitB - digitA > 1) return BASE_62_DIGITS.charAt(Math.round(HALF * (digitA + digitB)));
	if (b !== null && b.length > 1) return b.slice(0, 1);
	return BASE_62_DIGITS.charAt(digitA) + midpoint(a.slice(1), null);
}
function incrementInteger(int) {
	const head = int.charAt(0);
	const digits = int.slice(1).split("");
	let carry = true;
	for (let i = digits.length - 1; carry && i >= 0; i--) {
		const d = BASE_62_DIGITS.indexOf(digits[i] ?? ZERO) + 1;
		if (d === 62) digits[i] = ZERO;
		else {
			digits[i] = BASE_62_DIGITS.charAt(d);
			carry = false;
		}
	}
	if (!carry) return head + digits.join("");
	if (head === LAST_NEGATIVE_HEAD) return "a0";
	if (head === LAST_POSITIVE_HEAD) return null;
	const next = String.fromCharCode(head.charCodeAt(0) + 1);
	if (next > FIRST_POSITIVE_HEAD) digits.push(ZERO);
	else digits.pop();
	return next + digits.join("");
}
function decrementInteger(int) {
	const head = int.charAt(0);
	const digits = int.slice(1).split("");
	let borrow = true;
	for (let i = digits.length - 1; borrow && i >= 0; i--) {
		const d = BASE_62_DIGITS.indexOf(digits[i] ?? ZERO) - 1;
		if (d === -1) digits[i] = LAST_DIGIT;
		else {
			digits[i] = BASE_62_DIGITS.charAt(d);
			borrow = false;
		}
	}
	if (!borrow) return head + digits.join("");
	if (head === FIRST_POSITIVE_HEAD) return "Zz";
	if (head === FIRST_NEGATIVE_HEAD) return null;
	const prev = String.fromCharCode(head.charCodeAt(0) - 1);
	if (prev < LAST_NEGATIVE_HEAD) digits.push(LAST_DIGIT);
	else digits.pop();
	return prev + digits.join("");
}
/**
* An order key strictly between `before` and `after` (D91). `null` means "no
* neighbour": `keyBetween(null, null)` is the first key of an empty list,
* `keyBetween(last, null)` appends, `keyBetween(null, first)` prepends. Throws
* `FractionalIndexError` for a malformed key or when `before >= after`.
* Deterministic: two peers inserting at the same gap get the same key, so a
* CRDT should break ties by appending a peer id or by its own ordering.
*/
function keyBetween(before, after) {
	if (before !== null) validate(before);
	if (after !== null) validate(after);
	if (before !== null && after !== null && before >= after) throw new FractionalIndexError(`keyBetween: ${before} >= ${after}`);
	if (before === null) {
		if (after === null) return "a0";
		const intB = integerPart(after);
		const fracB = after.slice(intB.length);
		if (intB === SMALLEST_INTEGER) return intB + midpoint("", fracB);
		if (intB < after) return intB;
		const prev = decrementInteger(intB);
		if (prev === null) throw new FractionalIndexError("keyBetween: cannot prepend before the smallest key");
		return prev;
	}
	const intA = integerPart(before);
	const fracA = before.slice(intA.length);
	if (after === null) {
		const next = incrementInteger(intA);
		return next === null ? intA + midpoint(fracA, null) : next;
	}
	const intB = integerPart(after);
	const fracB = after.slice(intB.length);
	if (intA === intB) return intA + midpoint(fracA, fracB);
	const next = incrementInteger(intA);
	if (next === null) throw new FractionalIndexError("keyBetween: integer overflow");
	return next < after ? next : intA + midpoint(fracA, null);
}
/**
* `count` ascending keys strictly between `before` and `after`, for a
* multi-item drop (D96) or seeding a list. Splits the gap recursively so the
* keys stay short instead of chaining one after another.
*/
function keysBetween(before, after, count) {
	if (count <= 0) return [];
	if (count === 1) return [keyBetween(before, after)];
	if (after === null) {
		const keys = [];
		let prev = before;
		for (let i = 0; i < count; i++) {
			prev = keyBetween(prev, null);
			keys.push(prev);
		}
		return keys;
	}
	if (before === null) {
		const keys = [];
		let next = after;
		for (let i = 0; i < count; i++) {
			next = keyBetween(null, next);
			keys.push(next);
		}
		return keys.toReversed();
	}
	const half = Math.floor(count * HALF);
	const mid = keyBetween(before, after);
	return [
		...keysBetween(before, mid, half),
		mid,
		...keysBetween(mid, after, count - half - 1)
	];
}
//#endregion
export { BASE_62_DIGITS, FractionalIndexError, keyBetween, keysBetween };
