"use client";
import { zero } from "../core/money.js";
import { computeTotals, needsShipping } from "../core/cart.js";
import { validateAddress } from "../core/order.js";
import { activeSteps, canEnter, checkoutReducer, initialCheckout, isStepComplete, selectedShipping } from "../core/checkout.js";
import { errorMessage } from "../core/adapters.js";
import { useCallback, useEffect, useMemo, useReducer, useRef, useState } from "react";
//#region src/react/use-checkout.ts
/** The checkout flow: the step machine, shipping quotes, totals and `placeOrder()` through the order adapter. */
function useCheckout(options) {
	const { cart, adapters } = options;
	const [state, dispatch] = useReducer(checkoutReducer, void 0, () => initialCheckout({
		address: options.defaultAddress,
		skipShipping: !needsShipping(cart)
	}));
	const [busy, setBusy] = useState(null);
	const [error, setError] = useState(null);
	const [showAddressErrors, setShowAddressErrors] = useState(false);
	const validate = options.validateAddress ?? validateAddress;
	const addressErrors = useMemo(() => validate(state.address), [validate, state.address]);
	const shipping = selectedShipping(state);
	const onStepChangeRef = useRef(options.onStepChange);
	onStepChangeRef.current = options.onStepChange;
	const firstStep = useRef(state.step);
	useEffect(() => {
		if (firstStep.current === state.step) return;
		firstStep.current = state.step;
		onStepChangeRef.current?.(state.step);
	}, [state.step]);
	const totals = useMemo(() => computeTotals(cart, {
		tax: options.tax,
		shipping: shipping?.price ?? zero(cart.currency),
		country: state.address.country
	}), [
		cart,
		options.tax,
		shipping,
		state.address.country
	]);
	const submitAddress = useCallback(async () => {
		setShowAddressErrors(true);
		if (Object.keys(addressErrors).length > 0) return false;
		setError(null);
		if (!state.skipped.includes("shipping") && adapters.shipping) {
			setBusy("quoting");
			try {
				dispatch({
					type: "set-shipping-options",
					options: await adapters.shipping.quote(state.address, cart)
				});
			} catch (e) {
				setError(errorMessage(e));
				return false;
			} finally {
				setBusy(null);
			}
		}
		dispatch({ type: "next" });
		return true;
	}, [
		addressErrors,
		state.skipped,
		state.address,
		adapters.shipping,
		cart
	]);
	const setPayment = useCallback((payment) => {
		dispatch({
			type: "set-payment",
			payment
		});
		if (payment) dispatch({ type: "next" });
	}, []);
	const { onPlaced } = options;
	const placeOrder = useCallback(async () => {
		if (!state.payment) return null;
		setBusy("placing");
		setError(null);
		try {
			const order = await adapters.orders.place({
				cart,
				totals,
				address: state.address,
				shipping,
				paymentToken: state.payment.token,
				card: state.payment.card
			});
			dispatch({
				type: "placed",
				order
			});
			onPlaced?.(order);
			return order;
		} catch (e) {
			setError(errorMessage(e));
			return null;
		} finally {
			setBusy(null);
		}
	}, [
		state.payment,
		state.address,
		adapters.orders,
		cart,
		totals,
		shipping,
		onPlaced
	]);
	return {
		state,
		cart,
		step: state.step,
		steps: activeSteps(state),
		canEnter: (step) => canEnter(state, step),
		isComplete: (step) => isStepComplete(state, step),
		go: (step) => dispatch({
			type: "go",
			step
		}),
		next: () => dispatch({ type: "next" }),
		back: () => dispatch({ type: "back" }),
		reset: () => {
			setShowAddressErrors(false);
			dispatch({ type: "reset" });
		},
		setAddress: (address) => dispatch({
			type: "set-address",
			address
		}),
		addressErrors: showAddressErrors ? addressErrors : {},
		submitAddress,
		chooseShipping: (id) => dispatch({
			type: "choose-shipping",
			id
		}),
		shipping,
		setPayment,
		placeOrder,
		totals,
		busy,
		error,
		order: state.order,
		payments: adapters.payments
	};
}
//#endregion
export { useCheckout };
