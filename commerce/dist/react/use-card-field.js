"use client";
import { cvcLength, detectCardBrand, digitsOnly, formatCardNumber, formatExpiry, parseExpiry, validateCardNumber, validateCvc, validateExpiry } from "../core/card.js";
import { errorMessage } from "../core/adapters.js";
import { useCallback, useMemo, useState } from "react";
//#region src/react/use-card-field.ts
/** The card field's inputs, in form order. */
const CARD_FIELDS = [
	"number",
	"expiry",
	"cvc",
	"name"
];
const EMPTY = {
	number: "",
	expiry: "",
	cvc: "",
	name: ""
};
/** Default words for each error code; override through `messages`. */
const CARD_ERROR_MESSAGES = {
	"number-incomplete": "Card number is incomplete",
	"number-invalid": "Card number is invalid",
	"expiry-incomplete": "Expiry is incomplete",
	"expiry-invalid": "Expiry month is invalid",
	"expiry-past": "Card has expired",
	"cvc-incomplete": "Security code is incomplete",
	"name-missing": "Name on card is required"
};
/** The card field's state: typed values, brand, per-field errors and `tokenize()`, which sends the digits once and wipes them. */
function useCardField(options) {
	const [values, setValues] = useState(EMPTY);
	const [touched, setTouched] = useState(/* @__PURE__ */ new Set());
	const [pending, setPending] = useState(false);
	const [submitError, setSubmitError] = useState(null);
	const brand = detectCardBrand(digitsOnly(values.number));
	const now = options.now ?? Date.now;
	const messages = {
		...CARD_ERROR_MESSAGES,
		...options.messages
	};
	const codes = useMemo(() => ({
		number: validateCardNumber(values.number),
		expiry: validateExpiry(values.expiry, new Date(now())),
		cvc: validateCvc(values.cvc, brand),
		name: values.name.trim() ? null : "name-missing"
	}), [
		values,
		brand,
		now
	]);
	const errorFor = (field) => {
		const code = codes[field];
		return code && touched.has(field) ? messages[code] : null;
	};
	const valid = CARD_FIELDS.every((f) => codes[f] === null);
	const setField = useCallback((field, raw) => {
		setSubmitError(null);
		setValues((prev) => {
			switch (field) {
				case "number": return {
					...prev,
					number: formatCardNumber(raw)
				};
				case "expiry": return {
					...prev,
					expiry: formatExpiry(raw)
				};
				case "cvc": return {
					...prev,
					cvc: digitsOnly(raw).slice(0, cvcLength(detectCardBrand(digitsOnly(prev.number))))
				};
				case "name": return {
					...prev,
					name: raw
				};
			}
		});
	}, []);
	const touch = useCallback((field) => setTouched((prev) => new Set(prev).add(field)), []);
	const reset = useCallback(() => {
		setValues(EMPTY);
		setTouched(/* @__PURE__ */ new Set());
		setSubmitError(null);
	}, []);
	const { payments, onTokenized } = options;
	return {
		values,
		brand,
		setField,
		touch,
		errorFor,
		valid,
		pending,
		submitError,
		tokenize: useCallback(async () => {
			setTouched(new Set(CARD_FIELDS));
			const expiry = parseExpiry(values.expiry);
			if (!valid || !expiry) return null;
			setPending(true);
			setSubmitError(null);
			try {
				const result = await payments.tokenize({
					number: digitsOnly(values.number),
					expMonth: expiry.month,
					expYear: expiry.year,
					cvc: values.cvc,
					name: values.name.trim(),
					brand
				});
				setValues(EMPTY);
				setTouched(/* @__PURE__ */ new Set());
				const method = {
					token: result.token,
					card: result.card
				};
				onTokenized?.(method);
				return method;
			} catch (error) {
				setSubmitError(errorMessage(error));
				return null;
			} finally {
				setPending(false);
			}
		}, [
			values,
			valid,
			brand,
			payments,
			onTokenized
		]),
		reset
	};
}
//#endregion
export { CARD_ERROR_MESSAGES, CARD_FIELDS, useCardField };
