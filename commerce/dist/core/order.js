import { lineTotal } from "./cart.js";
//#region src/core/order.ts
/** A blank address with the country set to `"US"`, the checkout's starting value. */
const EMPTY_ADDRESS = {
	name: "",
	email: "",
	line1: "",
	line2: "",
	city: "",
	region: "",
	postalCode: "",
	country: "US",
	phone: ""
};
/** Required address fields, in form order. */
const REQUIRED_ADDRESS_FIELDS = [
	"name",
	"email",
	"line1",
	"city",
	"region",
	"postalCode",
	"country"
];
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
/** Field-level errors for an address; empty object when valid. Swap through `useCheckout validateAddress`. */
function validateAddress(address) {
	const errors = {};
	for (const field of REQUIRED_ADDRESS_FIELDS) if (!address[field]?.trim()) errors[field] = "Required";
	if (address.email.trim() && !EMAIL.test(address.email.trim())) errors.email = "Enter a valid email";
	if (address.country === "US" && address.postalCode.trim() && !/^\d{5}(-\d{4})?$/.test(address.postalCode.trim())) errors.postalCode = "Enter a 5-digit ZIP";
	return errors;
}
/** Whether an address error object has any error. */
function hasErrors(errors) {
	return Object.keys(errors).length > 0;
}
/** One-line address for review rows ("1 Main St, Austin TX 78701, US"). */
function formatAddressLine(a) {
	return [
		a.line1,
		a.line2,
		`${a.city} ${a.region} ${a.postalCode}`.trim(),
		a.country
	].filter((p) => p && p.trim()).join(", ");
}
/** The states an order moves through. */
const ORDER_STATUSES = [
	"placed",
	"paid",
	"fulfilled",
	"refunded",
	"cancelled"
];
/** Days until an unpaid invoice is due. */
const DEFAULT_DUE_DAYS = 14;
const DAY_MS = 864e5;
/** An invoice from an order. Paid orders produce a paid invoice due on issue. */
function buildInvoice(order, seller, options) {
	const paid = order.status === "paid" || order.status === "fulfilled";
	return {
		number: options?.number ?? `INV-${order.number.replace(/\D/g, "").padStart(5, "0")}`,
		issuedAt: order.placedAt,
		dueAt: paid ? order.placedAt : order.placedAt + (options?.dueDays ?? 14) * DAY_MS,
		seller,
		billTo: order.address,
		lines: order.lines.map((l) => ({
			description: l.variant ? `${l.name} — ${l.variant}` : l.name,
			quantity: l.quantity,
			unitPrice: l.unitPrice,
			amount: lineTotal(l)
		})),
		totals: order.totals,
		status: paid ? "paid" : "due",
		orderNumber: order.number,
		couponCode: order.couponCode
	};
}
//#endregion
export { DEFAULT_DUE_DAYS, EMPTY_ADDRESS, ORDER_STATUSES, REQUIRED_ADDRESS_FIELDS, buildInvoice, formatAddressLine, hasErrors, validateAddress };
