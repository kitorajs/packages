//#region src/react/focus-props.ts
function isRef(value) {
	return typeof value === "object" && value !== null && "current" in value;
}
/**
* Where focus goes on open. `byDefault` is the part's own default (the first tab stop, or the popup itself for a
* touch open or a drawer): used when the host said nothing, and what `true` or a ref with no element mean is the
* first tab stop.
*/
function resolveInitialFocus(wanted, openMethod, byDefault) {
	if (wanted === void 0) return byDefault;
	if (typeof wanted === "boolean") return wanted;
	if (isRef(wanted)) return wanted.current ?? true;
	const picked = wanted(openMethod);
	if (picked === void 0 || picked === false) return false;
	if (picked === true || picked === null) return true;
	return picked;
}
/**
* Where focus goes on close, or `undefined` for the trap's own default, or `false` for nowhere. `byDefault` is
* what the part returns to when the host said nothing (a popover's trigger); a dialog leaves it out, so focus
* goes back to the element that had it when the dialog opened, then to the trigger.
*/
function resolveFinalFocus(wanted, closeMethod, byDefault) {
	if (wanted === void 0 || wanted === true) return byDefault ?? void 0;
	if (wanted === false) return false;
	if (isRef(wanted)) return wanted.current ?? byDefault ?? void 0;
	const picked = wanted(closeMethod);
	if (picked === void 0 || picked === false) return false;
	if (picked === true || picked === null) return byDefault ?? void 0;
	return picked;
}
//#endregion
export { resolveFinalFocus, resolveInitialFocus };
