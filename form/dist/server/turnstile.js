//#region src/server/turnstile.ts
/** Cloudflare Turnstile's verification endpoint. */
const TURNSTILE_VERIFY_URL = "https://challenges.cloudflare.com/turnstile/v0/siteverify";
/**
* Cloudflare's published TEST secret keys (they work on any hostname and are
* not secrets): `pass` always succeeds, `fail` always fails, `spent` reports
* the token as already used. Pair them with the test site keys on the client.
*/
const TURNSTILE_TEST_SECRETS = {
	pass: "1x0000000000000000000000000000000AA",
	fail: "2x0000000000000000000000000000000AA",
	spent: "3x0000000000000000000000000000000AA"
};
const isRecord = (v) => typeof v === "object" && v !== null && !Array.isArray(v);
/** Narrow a siteverify JSON body; anything unexpected is a failed verdict, never a pass. */
function verdictOf(body) {
	if (!isRecord(body)) return {
		success: false,
		errorCodes: ["invalid-response"]
	};
	const codes = Array.isArray(body["error-codes"]) ? body["error-codes"].filter((c) => typeof c === "string") : [];
	return {
		success: body.success === true,
		errorCodes: codes,
		...typeof body.hostname === "string" ? { hostname: body.hostname } : {}
	};
}
/** A {@link CaptchaVerifier} over Cloudflare Turnstile's siteverify endpoint. */
function turnstileVerifier({ secret, fetch: doFetch, url = TURNSTILE_VERIFY_URL }) {
	return async (token, ctx) => {
		const send = doFetch ?? (typeof fetch === "function" ? fetch : void 0);
		if (!send) throw new Error("turnstileVerifier: no fetch available — pass `fetch`");
		const body = new URLSearchParams({
			secret,
			response: token
		});
		if (ctx.remoteIp) body.set("remoteip", ctx.remoteIp);
		const res = await send(url, {
			method: "POST",
			body,
			signal: ctx.signal
		});
		if (!res.ok) throw new Error(`turnstileVerifier: siteverify answered ${res.status}`);
		return verdictOf(await res.json());
	};
}
//#endregion
export { TURNSTILE_TEST_SECRETS, TURNSTILE_VERIFY_URL, turnstileVerifier };
