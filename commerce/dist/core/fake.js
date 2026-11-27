import { money } from "./money.js";
import { needsShipping, subtotal } from "./cart.js";
import { addDays, isoDateIn, zonedToEpoch } from "./timezone.js";
import { weeklyHours } from "./booking.js";
import { CommerceError } from "./adapters.js";
//#region src/core/fake.ts
/** Default simulated round trip. */
const FAKE_LATENCY_MS = 350;
function wait(ms, value) {
	return new Promise((resolve, reject) => {
		setTimeout(() => {
			try {
				resolve(value());
			} catch (error) {
				reject(error);
			}
		}, ms);
	});
}
/** The codes the fake coupon service knows. */
const FAKE_COUPONS = [
	{
		code: "SAVE10",
		kind: "percent",
		value: 10,
		label: "10 % off"
	},
	{
		code: "WELCOME20",
		kind: "fixed",
		value: 2e3,
		label: "$20 off orders over $100",
		minSubtotal: 1e4
	},
	{
		code: "FREESHIP",
		kind: "free-shipping",
		value: 0,
		label: "Free shipping"
	},
	{
		code: "SUMMER23",
		kind: "percent",
		value: 25,
		label: "25 % off",
		expired: true
	}
];
/** A fake coupon service that knows {@link FAKE_COUPONS} and rejects unknown, expired and below-minimum codes. */
function fakeCoupons(latencyMs = 350) {
	return { validate: (raw, cart) => wait(latencyMs, () => {
		const code = raw.trim().toUpperCase();
		const found = FAKE_COUPONS.find((c) => c.code === code);
		if (!found) throw new CommerceError("coupon-invalid", `"${code}" is not a valid code`);
		if (found.expired) throw new CommerceError("coupon-expired", `${code} has expired`);
		if (found.minSubtotal !== void 0 && subtotal(cart).amount < found.minSubtotal) throw new CommerceError("coupon-minimum", `${code} needs a subtotal of $${found.minSubtotal / 100}`);
		return {
			code: found.code,
			kind: found.kind,
			value: found.value,
			label: found.label
		};
	}) };
}
/** Flat-rate carrier table; express is free over $200, international costs more. */
function fakeShipping(latencyMs = 350) {
	return { quote: (address, cart) => wait(latencyMs, () => {
		if (!needsShipping(cart)) return [];
		const usd = (cents) => money(cents, cart.currency);
		const intl = address.country !== "US";
		const big = subtotal(cart).amount >= 2e4;
		const options = [{
			id: "standard",
			label: "Standard",
			eta: intl ? "6–10 business days" : "3–5 business days",
			price: usd(intl ? 1500 : 500),
			carrier: "USPS"
		}, {
			id: "express",
			label: "Express",
			eta: intl ? "2–4 business days" : "1–2 business days",
			price: usd(big && !intl ? 0 : intl ? 3500 : 1500),
			carrier: "UPS"
		}];
		if (!intl) options.push({
			id: "overnight",
			label: "Overnight",
			eta: "Next business day",
			price: usd(3e3),
			carrier: "FedEx"
		});
		return options;
	}) };
}
/** Test numbers that decline, as with real payment sandboxes. */
const FAKE_DECLINED_CARDS = ["4000000000000002", "4000000000009995"];
function randomId(prefix) {
	return `${prefix}_${Math.random().toString(36).slice(2, 10)}`;
}
/** A fake payment service that returns a random token and declines {@link FAKE_DECLINED_CARDS}. */
function fakePayments(latencyMs = 350) {
	return { tokenize: (card) => wait(latencyMs, () => {
		if (FAKE_DECLINED_CARDS.includes(card.number)) throw new CommerceError("card-declined", "Your card was declined. Try another card.");
		return {
			token: randomId("tok"),
			card: {
				brand: card.brand,
				last4: card.number.slice(-4),
				expMonth: card.expMonth,
				expYear: card.expYear
			}
		};
	}) };
}
/** A fake order service that places orders as paid with rising numbers (from #1042 unless `firstNumber` is given). */
function fakeOrders(latencyMs = 350, options) {
	let next = options?.firstNumber ?? 1042;
	const clock = options?.clock ?? Date.now;
	return { place: (draft) => wait(latencyMs, () => ({
		id: randomId("ord"),
		number: `#${next++}`,
		placedAt: clock(),
		status: "paid",
		lines: draft.cart.lines,
		totals: draft.totals,
		address: draft.address,
		shipping: draft.shipping,
		payment: draft.card,
		couponCode: draft.cart.coupon?.code
	})) };
}
/** Every storefront adapter, faked. */
function createFakeCommerce(options) {
	const ms = options?.latencyMs ?? 350;
	return {
		coupons: fakeCoupons(ms),
		shipping: fakeShipping(ms),
		payments: fakePayments(ms),
		orders: fakeOrders(ms)
	};
}
/** A host in New York with weekday hours, a long lunch on Fridays, and a holiday override. */
const FAKE_AVAILABILITY = {
	timeZone: "America/New_York",
	weekly: weeklyHours({
		1: [["09:00", "12:00"], ["13:00", "17:00"]],
		2: [["09:00", "12:00"], ["13:00", "17:00"]],
		3: [["10:00", "18:00"]],
		4: [["09:00", "12:00"], ["13:00", "17:00"]],
		5: [["09:00", "11:30"], ["14:00", "16:00"]]
	})
};
/**
* A booking service with a deterministic busy pattern (some slots already
* taken each day, so the grid looks lived-in) that remembers what was booked
* and rejects a double booking with `slot-taken`.
*/
function fakeBooking(options) {
	const ms = options?.latencyMs ?? 350;
	const availability = options?.availability ?? FAKE_AVAILABILITY;
	const booked = [];
	const pattern = (date) => {
		const seed = Number(date.replaceAll("-", "")) % 5;
		const at = (h, len) => ({
			start: zonedToEpoch(date, h * 60, availability.timeZone),
			end: zonedToEpoch(date, h * 60 + len, availability.timeZone)
		});
		return [at(9 + seed, 60), at(14 + seed % 2, 30)];
	};
	return {
		availability: (range) => wait(ms, () => {
			const busy = [...booked];
			let date = addDays(isoDateIn(range.start, availability.timeZone), -1);
			const last = addDays(isoDateIn(range.end, availability.timeZone), 1);
			while (date <= last) {
				busy.push(...pattern(date));
				date = addDays(date, 1);
			}
			return {
				availability,
				busy
			};
		}),
		book: (request) => wait(ms, () => {
			if (booked.some((b) => b.start < request.slot.end && request.slot.start < b.end)) throw new CommerceError("slot-taken", "That time was just booked. Pick another slot.");
			booked.push(request.slot);
			return {
				...request,
				id: randomId("bkg"),
				location: `https://meet.example.com/${randomId("m")}`
			};
		})
	};
}
//#endregion
export { FAKE_AVAILABILITY, FAKE_COUPONS, FAKE_DECLINED_CARDS, FAKE_LATENCY_MS, createFakeCommerce, fakeBooking, fakeCoupons, fakeOrders, fakePayments, fakeShipping };
