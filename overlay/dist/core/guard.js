//#region src/core/guard.ts
/** Narrows a verdict to the confirm branch. */
function isConfirmVerdict(verdict) {
	return typeof verdict === "object";
}
//#endregion
export { isConfirmVerdict };
