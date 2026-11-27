//#region src/core/field.ts
/** The keys of a `ValidityState` (plus `valid`), in the order Base UI lists them. */
const VALIDITY_KEYS = [
	"badInput",
	"customError",
	"patternMismatch",
	"rangeOverflow",
	"rangeUnderflow",
	"stepMismatch",
	"tooLong",
	"tooShort",
	"typeMismatch",
	"valid",
	"valueMissing"
];
/** A field that has not been validated: every flag off and `valid` unknown. */
const DEFAULT_VALIDITY_STATE = /* @__PURE__ */ Object.freeze({
	badInput: false,
	customError: false,
	patternMismatch: false,
	rangeOverflow: false,
	rangeUnderflow: false,
	stepMismatch: false,
	tooLong: false,
	tooShort: false,
	typeMismatch: false,
	valid: null,
	valueMissing: false
});
/** The state of a field with nothing known about it: what a control outside any `Field` reads. */
const DEFAULT_FIELD_STATE = /* @__PURE__ */ Object.freeze({
	disabled: false,
	touched: false,
	dirty: false,
	valid: null,
	filled: false,
	focused: false
});
/** `data-valid` or `data-invalid` for a known validity, nothing while it is `null`. (The other flags are plain booleans: `data-touched`, `data-dirty`, `data-filled`, `data-focused`, `data-disabled`.) */
function fieldValidityAttributes(valid) {
	if (valid === null) return null;
	return valid ? { "data-valid": "" } : { "data-invalid": "" };
}
/** Every state attribute a field's state writes, for a part that has no renderer of its own (the form kit's field shell, a native target). */
function fieldStateAttributes(state) {
	const attributes = {};
	if (state.disabled) attributes["data-disabled"] = "";
	if (state.touched) attributes["data-touched"] = "";
	if (state.dirty) attributes["data-dirty"] = "";
	if (state.filled) attributes["data-filled"] = "";
	if (state.focused) attributes["data-focused"] = "";
	return {
		...attributes,
		...fieldValidityAttributes(state.valid ?? null)
	};
}
/** A field is valid unless something external marks it invalid; `null` stays `null` (not validated yet). */
function resolveFieldValid(invalid, state) {
	return invalid ? false : state.valid;
}
/** The validity data with the external `invalid` flag folded into `state.valid`. */
function combineValidity(data, invalid) {
	return {
		...data,
		state: {
			...data.state,
			valid: !invalid && data.state.valid
		}
	};
}
/** True when `valueMissing` is the only constraint that fails (an empty required field). */
function isOnlyValueMissing(state) {
	if (!state || state.valid || !state.valueMissing) return false;
	for (const key of VALIDITY_KEYS) {
		if (key === "valid" || key === "valueMissing") continue;
		if (state[key]) return false;
	}
	return true;
}
/**
* Whether a change validates: always in `onChange` mode; in `onSubmit` mode once a submit was attempted (a field the
* user is fixing after a failed submit clears its error as they type).
*/
function shouldValidateOnChange(mode, submitAttempted) {
	return mode === "onChange" || mode === "onSubmit" && submitAttempted;
}
/** A copy of a constraint's validity flags. */
function snapshotValidity(validity) {
	return {
		badInput: validity.badInput,
		customError: validity.customError,
		patternMismatch: validity.patternMismatch,
		rangeOverflow: validity.rangeOverflow,
		rangeUnderflow: validity.rangeUnderflow,
		stepMismatch: validity.stepMismatch,
		tooLong: validity.tooLong,
		tooShort: validity.tooShort,
		typeMismatch: validity.typeMismatch,
		valid: validity.valid,
		valueMissing: validity.valueMissing
	};
}
/**
* The validity a field reports for a native snapshot. A lone `valueMissing` (an empty required field) only counts
* once the field was marked dirty (the user changed it, or a submit validated it), so a form does not shout at
* fields nobody has touched.
*/
function nativeValidityState(native, markedDirty) {
	const state = { ...native };
	let onlyValueMissing = false;
	for (const key of VALIDITY_KEYS) {
		if (key === "valid") continue;
		if (key === "valueMissing" && state[key]) onlyValueMissing = true;
		else if (state[key]) return state;
	}
	if (onlyValueMissing && !markedDirty) {
		state.valid = true;
		state.valueMissing = false;
	}
	return state;
}
/** The messages a `validate` result stands for. */
function resultMessages(result) {
	if (Array.isArray(result)) return result;
	return result ? [result] : [];
}
/**
* Validate one field: the browser's constraints first, then (when they pass, or on change) the caller's `validate`
* function. It sets the control's custom validity to the message(s) so the browser agrees with the state. Returns the
* outcome, or `null` when the pass changes nothing (a revalidation that has nothing to say). The result is
* synchronous unless `validate` returned a promise: a form reads it synchronously on submit, so a field whose
* `validate` is synchronous must settle in the same call.
*/
function validateField(request) {
	const { control, value, initialValue, revalidate, currentValid, markedDirty, validateOnChange, validate, formValues, isStale } = request;
	if (revalidate) {
		if (currentValid !== false) return null;
		if (!control.validity.valueMissing) {
			control.setCustomValidity("");
			return {
				data: {
					value,
					state: {
						...DEFAULT_VALIDITY_STATE,
						valid: true
					},
					error: "",
					errors: [],
					initialValue
				},
				cleared: true
			};
		}
		const current = snapshotValidity(control.validity);
		if (!current.valid && !isOnlyValueMissing(current)) return null;
	}
	const state = nativeValidityState(snapshotValidity(control.validity), markedDirty);
	const finish = (result) => {
		let errors = [];
		let defaultMessage;
		if (result === void 0) {
			defaultMessage = control.validationMessage;
			errors = [control.validationMessage];
		} else if (result !== null) {
			state.valid = false;
			state.customError = true;
			if (Array.isArray(result)) {
				errors = result;
				control.setCustomValidity(result.join("\n"));
			} else if (result) {
				errors = [result];
				control.setCustomValidity(result);
			}
		} else if (validateOnChange) {
			control.setCustomValidity("");
			state.customError = false;
			if (control.validationMessage) {
				defaultMessage = control.validationMessage;
				errors = [control.validationMessage];
			} else if (control.validity.valid && !state.valid) state.valid = true;
		}
		const first = result === void 0 || result === null ? "" : Array.isArray(result) ? result[0] ?? "" : result;
		return {
			data: {
				value,
				state,
				error: defaultMessage ?? first,
				errors,
				initialValue
			},
			cleared: false
		};
	};
	if (control.validationMessage && !validateOnChange) return finish(void 0);
	const outcome = validate(value, formValues());
	return isPromise(outcome) ? outcome.then((result) => isStale?.() ? null : finish(result)) : finish(outcome);
}
function isPromise(value) {
	return typeof value === "object" && value !== null && "then" in value;
}
/** Whether `errors` (a form's external errors) holds an entry for `name`. */
function hasFormError(errors, name) {
	return !!name && Object.hasOwn(errors, name) && errors[name] !== void 0;
}
/** The ids a control is described by: the enclosing fields' messages first, then its own. `undefined` when there are none. */
function describedByIds(parentIds, ownIds) {
	return parentIds.concat(ownIds).join(" ") || void 0;
}
/** The named fields' values, by name. */
function collectFormValues(entries) {
	const values = {};
	for (const entry of entries) if (entry.name) values[entry.name] = entry.getValue();
	return values;
}
/**
* The fields that block a submit, in registration order: every one not known to be valid. That includes a field whose
* (asynchronous) validation is still pending (`null`): the submit waits for it, as in Base UI, and the user submits again
* once it has settled.
*/
function blockingFields(entries) {
	return [...entries].filter((entry) => entry.valid !== true);
}
/** The fields known to be invalid, in registration order (a pending one, `null`, is not): where focus goes when new errors arrive. */
function invalidFields(entries) {
	return [...entries].filter((entry) => entry.valid === false);
}
/** A form's external errors without `name`, or the same object when it held none for it. */
function clearFormError(errors, name) {
	if (!name || !Object.hasOwn(errors, name)) return errors;
	const next = { ...errors };
	delete next[name];
	return next;
}
//#endregion
export { DEFAULT_FIELD_STATE, DEFAULT_VALIDITY_STATE, VALIDITY_KEYS, blockingFields, clearFormError, collectFormValues, combineValidity, describedByIds, fieldStateAttributes, fieldValidityAttributes, hasFormError, invalidFields, isOnlyValueMissing, nativeValidityState, resolveFieldValid, resultMessages, shouldValidateOnChange, snapshotValidity, validateField };
