import { add, minMoney, multiply, percentOf, subtract, sum, zero } from "./money.js";
//#region src/core/cart.ts
/** The kinds of discount a coupon can resolve to. */
const COUPON_KINDS = [
	"percent",
	"fixed",
	"free-shipping"
];
/** The smallest quantity a line keeps; setting below it removes the line. */
const MIN_QUANTITY = 1;
/** An empty cart in a currency, with no coupon. */
function emptyCart(currency) {
	return {
		currency,
		lines: [],
		coupon: null
	};
}
/** Clamp a requested quantity into [1, maxQuantity]; non-integers round down. */
function clampQuantity(line, quantity) {
	const q = Math.floor(Number.isFinite(quantity) ? quantity : 1);
	return Math.max(1, line.maxQuantity === void 0 ? q : Math.min(line.maxQuantity, q));
}
/** The pure cart reducer. Adding a line whose id is already in the cart adds to its quantity. */
function cartReducer(state, action) {
	switch (action.type) {
		case "add": {
			const existing = state.lines.find((l) => l.id === action.line.id);
			if (!existing) return {
				...state,
				lines: [...state.lines, {
					...action.line,
					quantity: clampQuantity(action.line, action.line.quantity)
				}]
			};
			return {
				...state,
				lines: state.lines.map((l) => l.id === existing.id ? {
					...l,
					quantity: clampQuantity(l, l.quantity + action.line.quantity)
				} : l)
			};
		}
		case "remove": return {
			...state,
			lines: state.lines.filter((l) => l.id !== action.id)
		};
		case "set-quantity":
			if (action.quantity < 1) return {
				...state,
				lines: state.lines.filter((l) => l.id !== action.id)
			};
			return {
				...state,
				lines: state.lines.map((l) => l.id === action.id ? {
					...l,
					quantity: clampQuantity(l, action.quantity)
				} : l)
			};
		case "apply-coupon": return {
			...state,
			coupon: action.coupon
		};
		case "remove-coupon": return {
			...state,
			coupon: null
		};
		case "clear": return emptyCart(state.currency);
	}
}
/** A line's unit price times its quantity. */
function lineTotal(line) {
	return multiply(line.unitPrice, line.quantity);
}
/** The number of items in the cart: the sum of every line's quantity. */
function itemCount(state) {
	return state.lines.reduce((n, l) => n + l.quantity, 0);
}
/** The sum of every line total, before discount, shipping and tax. */
function subtotal(state) {
	return sum(state.lines.map(lineTotal), state.currency);
}
/** Does anything in the cart ship? Digital-only carts skip the shipping step. */
function needsShipping(state) {
	return state.lines.some((l) => l.shippable !== false);
}
/** One rate everywhere, optionally per-country overrides, optionally taxing shipping. */
function flatTaxPolicy(ratePercent, options) {
	return { tax({ goods, shipping, country }) {
		const rate = (country !== void 0 ? options?.byCountry?.[country] : void 0) ?? ratePercent;
		const base = options?.taxShipping ? add(goods, shipping) : goods;
		return {
			amount: options?.inclusive ? inclusiveTaxOf(base, rate) : percentOf(base, rate),
			label: `${options?.label ?? "Tax"} (${rate} %)`,
			inclusive: options?.inclusive
		};
	} };
}
/** The tax already inside a tax-inclusive price: base − base / (1 + rate). */
function inclusiveTaxOf(base, rate) {
	return subtract(base, multiply(base, 1 / (1 + rate / 100)));
}
/** No tax at all (B2B reverse charge, tax shown later). */
const NO_TAX = { tax: ({ goods }) => ({
	amount: zero(goods.currency),
	label: "Tax"
}) };
/** The discount a coupon gives on a subtotal, never more than the subtotal. */
function couponDiscount(coupon, goods) {
	if (!coupon) return zero(goods.currency);
	switch (coupon.kind) {
		case "percent": return minMoney(percentOf(goods, coupon.value), goods);
		case "fixed": return minMoney({
			amount: coupon.value,
			currency: goods.currency
		}, goods);
		case "free-shipping": return zero(goods.currency);
	}
}
/**
* Every figure of the order summary. Order of operations (the one most shops
* use): subtotal → coupon discount on goods → shipping (zeroed by a
* free-shipping coupon) → tax on the discounted goods (and shipping if the
* policy says so) → total. Inclusive tax is reported but not added.
*/
function computeTotals(state, options) {
	const sub = subtotal(state);
	const discount = couponDiscount(state.coupon, sub);
	const goods = subtract(sub, discount);
	const quoted = options?.shipping ?? zero(state.currency);
	const shippingWaived = state.coupon?.kind === "free-shipping" && quoted.amount > 0;
	const shipping = state.coupon?.kind === "free-shipping" ? zero(state.currency) : quoted;
	const tax = (options?.tax ?? NO_TAX).tax({
		goods,
		shipping,
		country: options?.country,
		region: options?.region
	});
	return {
		subtotal: sub,
		discount,
		shipping,
		shippingWaived,
		tax,
		total: tax.inclusive ? add(goods, shipping) : add(add(goods, shipping), tax.amount),
		itemCount: itemCount(state)
	};
}
//#endregion
export { COUPON_KINDS, MIN_QUANTITY, NO_TAX, cartReducer, clampQuantity, computeTotals, couponDiscount, emptyCart, flatTaxPolicy, itemCount, lineTotal, needsShipping, subtotal };
