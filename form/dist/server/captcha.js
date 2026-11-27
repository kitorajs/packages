import { getIn } from "../core/path.js";
//#region src/server/captcha.ts
/** Messages {@link verifyCaptcha} returns (localize by passing your own). */
const CAPTCHA_MESSAGES = {
	missing: "Complete the verification",
	rejected: "Verification failed, please try again",
	unavailable: "Verification is unavailable right now, please try again"
};
/**
* Verify the CAPTCHA token at `path` of `values` (decoded posted values or a
* typed submit payload) and answer issues in the shape
* every server check uses: `[]` when the provider accepts it, one issue on the
* field otherwise (`missing` / `rejected`, or `unavailable` when the provider
* could not be reached — the submit fails closed, never open).
*/
async function verifyCaptcha(values, path, verifier, opts = {}) {
	const messages = {
		...CAPTCHA_MESSAGES,
		...opts.messages
	};
	const token = getIn(values, path);
	if (typeof token !== "string" || token.trim() === "") return [{
		path,
		message: messages.missing
	}];
	try {
		return (await verifier(token, {
			remoteIp: opts.remoteIp,
			signal: opts.signal
		})).success ? [] : [{
			path,
			message: messages.rejected
		}];
	} catch {
		return [{
			path,
			message: messages.unavailable
		}];
	}
}
//#endregion
export { CAPTCHA_MESSAGES, verifyCaptcha };
