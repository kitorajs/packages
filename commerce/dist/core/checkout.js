import { EMPTY_ADDRESS, hasErrors, validateAddress } from "./order.js";
//#region src/core/checkout.ts
/** The checkout steps, in order. */
const CHECKOUT_STEPS = [
	"address",
	"shipping",
	"payment",
	"review",
	"confirmation"
];
/** A fresh checkout on the address step, optionally with a prefilled address and the shipping step skipped. */
function initialCheckout(options) {
	return {
		step: "address",
		skipped: options?.skipShipping ? ["shipping"] : [],
		address: options?.address ?? EMPTY_ADDRESS,
		shippingOptionId: null,
		shippingOptions: [],
		payment: null,
		order: null
	};
}
/** The steps this checkout walks, in order. */
function activeSteps(state) {
	return CHECKOUT_STEPS.filter((s) => !state.skipped.includes(s));
}
/** Is a step's own data complete? */
function isStepComplete(state, step) {
	switch (step) {
		case "address": return !hasErrors(validateAddress(state.address));
		case "shipping": return state.skipped.includes("shipping") || state.shippingOptions.some((o) => o.id === state.shippingOptionId);
		case "payment": return state.payment !== null;
		case "review": return state.order !== null;
		case "confirmation": return state.order !== null;
	}
}
/** A step is enterable when every active step before it is complete; nothing but confirmation once placed. */
function canEnter(state, step) {
	if (state.skipped.includes(step)) return false;
	if (state.order) return step === "confirmation";
	if (step === "confirmation") return false;
	const steps = activeSteps(state);
	return steps.slice(0, steps.indexOf(step)).every((s) => isStepComplete(state, s));
}
function neighbour(state, delta) {
	const steps = activeSteps(state);
	return steps[steps.indexOf(state.step) + delta] ?? null;
}
/** The pure checkout reducer. Step moves that would skip an incomplete step are ignored. */
function checkoutReducer(state, action) {
	switch (action.type) {
		case "set-address": return {
			...state,
			address: action.address
		};
		case "set-shipping-options": {
			const keep = action.options.some((o) => o.id === state.shippingOptionId);
			return {
				...state,
				shippingOptions: action.options,
				shippingOptionId: keep ? state.shippingOptionId : action.options[0]?.id ?? null
			};
		}
		case "choose-shipping": return {
			...state,
			shippingOptionId: action.id
		};
		case "set-payment": return {
			...state,
			payment: action.payment
		};
		case "placed": return {
			...state,
			order: action.order,
			step: "confirmation",
			payment: null
		};
		case "go": return canEnter(state, action.step) ? {
			...state,
			step: action.step
		} : state;
		case "next": {
			const to = neighbour(state, 1);
			return to && canEnter(state, to) ? {
				...state,
				step: to
			} : state;
		}
		case "back": {
			const to = neighbour(state, -1);
			return to && !state.order ? {
				...state,
				step: to
			} : state;
		}
		case "reset": return initialCheckout({ skipShipping: state.skipped.includes("shipping") });
	}
}
/** The chosen shipping option, or null when none is chosen. */
function selectedShipping(state) {
	return state.shippingOptions.find((o) => o.id === state.shippingOptionId) ?? null;
}
//#endregion
export { CHECKOUT_STEPS, activeSteps, canEnter, checkoutReducer, initialCheckout, isStepComplete, selectedShipping };
