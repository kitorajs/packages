//#region src/core/adapters.ts
/** Every code a `CommerceError` can carry, so the ui maps each to its own words. */
const COMMERCE_ERROR_CODES = [
	"coupon-invalid",
	"coupon-expired",
	"coupon-minimum",
	"card-declined",
	"card-invalid",
	"slot-taken",
	"network"
];
/** The one error type adapters throw; `code` is a closed set, `message` is for the user. */
var CommerceError = class extends Error {
	code;
	constructor(code, message) {
		super(message);
		this.name = "CommerceError";
		this.code = code;
	}
};
/** Whether a thrown value is a `CommerceError`, so a catch block can read its `code`. */
function isCommerceError(error) {
	return error instanceof CommerceError;
}
/** A message for any thrown value. */
function errorMessage(error) {
	return error instanceof Error ? error.message : "Something went wrong";
}
//#endregion
export { COMMERCE_ERROR_CODES, CommerceError, errorMessage, isCommerceError };
