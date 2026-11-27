//#region src/core/result.ts
/** Builds the resolved branch. */
function resolvedResult(value) {
	return {
		status: "resolved",
		value
	};
}
/** Builds the dismissed branch. */
function dismissedResult(reason) {
	return {
		status: "dismissed",
		reason
	};
}
/** Narrows to the resolved branch. */
function isResolved(result) {
	return result.status === "resolved";
}
/**
* The `.value()` sugar as a plain function: the value when resolved, else
* `undefined`. Callers that need the dismiss reason use the result itself;
* callers whose `R` itself admits `undefined` should too, since the sugar
* cannot tell "resolved with undefined" from "dismissed".
*/
function resultValue(result) {
	return result.status === "resolved" ? result.value : void 0;
}
//#endregion
export { dismissedResult, isResolved, resolvedResult, resultValue };
