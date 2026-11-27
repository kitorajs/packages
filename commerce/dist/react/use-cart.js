"use client";
import { cartReducer, computeTotals, emptyCart } from "../core/cart.js";
import { errorMessage } from "../core/adapters.js";
import { useControllableState } from "./controllable.js";
import { useCallback, useMemo, useState } from "react";
//#region src/react/use-cart.ts
/** Cart state with its totals, line actions and the async coupon flow. */
function useCart(options = {}) {
	const [cart, setCart] = useControllableState({
		value: options.value,
		defaultValue: options.defaultValue ?? emptyCart(options.currency ?? "USD"),
		onChange: options.onChange
	});
	const [couponPending, setCouponPending] = useState(false);
	const [couponError, setCouponError] = useState(null);
	const dispatch = useCallback((action) => setCart((prev) => cartReducer(prev, action)), [setCart]);
	const totals = useMemo(() => computeTotals(cart, {
		tax: options.tax,
		shipping: options.shipping,
		country: options.country
	}), [
		cart,
		options.tax,
		options.shipping,
		options.country
	]);
	const { coupons } = options;
	return {
		cart,
		totals,
		dispatch,
		add: (line) => dispatch({
			type: "add",
			line
		}),
		remove: (id) => dispatch({
			type: "remove",
			id
		}),
		setQuantity: (id, quantity) => dispatch({
			type: "set-quantity",
			id,
			quantity
		}),
		removeCoupon: () => dispatch({ type: "remove-coupon" }),
		clear: () => dispatch({ type: "clear" }),
		applyCoupon: useCallback(async (code) => {
			if (!coupons || !code.trim()) return false;
			setCouponPending(true);
			setCouponError(null);
			try {
				const coupon = await coupons.validate(code, cart);
				dispatch({
					type: "apply-coupon",
					coupon
				});
				return true;
			} catch (error) {
				setCouponError(errorMessage(error));
				return false;
			} finally {
				setCouponPending(false);
			}
		}, [
			coupons,
			cart,
			dispatch
		]),
		couponPending,
		couponError,
		clearCouponError: () => setCouponError(null),
		canApplyCoupons: coupons !== void 0
	};
}
//#endregion
export { useCart };
