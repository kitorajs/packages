//#region src/core/model.ts
/** Second-factor methods the challenge screen can offer. */
const MFA_METHODS = [
	"totp",
	"sms",
	"email",
	"backup"
];
/** Every `status` a `SignInOutcome` can have. */
const SIGN_IN_STATUSES = ["signed-in", "mfa-required"];
//#endregion
export { MFA_METHODS, SIGN_IN_STATUSES };
