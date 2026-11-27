//#region src/fields/captcha-provider.ts
/** Turnstile's script, explicit-render mode (the adapter decides where and when a widget appears). */
const TURNSTILE_SCRIPT_URL = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
/** Marker on the script tag the adapter injects, so a second field finds the same load. */
const TURNSTILE_SCRIPT_MARKER = "turnstile";
/**
* Cloudflare's published TEST site keys (work on any hostname, incl.
* localhost): `pass` always passes (visible widget), `block` always fails,
* `interactive` forces an interactive challenge. Pair with the matching test
* secret on the server (`TURNSTILE_TEST_SECRETS`).
*/
const TURNSTILE_TEST_SITE_KEYS = {
	pass: "1x00000000000000000000AA",
	block: "2x00000000000000000000AB",
	interactive: "3x00000000000000000000FF"
};
/** Turnstile widget sizes. Canonical list. */
const TURNSTILE_SIZES = [
	"normal",
	"compact",
	"flexible"
];
const isTurnstileApi = (v) => typeof v === "object" && v !== null && [
	"render",
	"reset",
	"remove",
	"getResponse"
].every((k) => typeof Reflect.get(v, k) === "function");
/** `window.turnstile` once the script has run; `undefined` before (or on the server). */
function turnstileApi() {
	if (typeof window === "undefined") return void 0;
	const api = Reflect.get(window, "turnstile");
	return isTurnstileApi(api) ? api : void 0;
}
/**
* Load Turnstile's script once per page (reusing a tag another field added)
* and resolve with its API. Rejects when the script fails to load (blocked by
* an extension or CSP) — the field shows that as an error with a retry.
*/
function loadTurnstile(scriptUrl = TURNSTILE_SCRIPT_URL) {
	const ready = turnstileApi();
	if (ready) return Promise.resolve(ready);
	return new Promise((resolve, reject) => {
		const existing = document.querySelector(`script[data-captcha-script="${TURNSTILE_SCRIPT_MARKER}"]`);
		const script = existing ?? document.createElement("script");
		const done = () => {
			const api = turnstileApi();
			if (api) resolve(api);
			else reject(/* @__PURE__ */ new Error("Turnstile script loaded without its API"));
		};
		script.addEventListener("load", done, { once: true });
		script.addEventListener("error", () => reject(/* @__PURE__ */ new Error("Turnstile script could not load")), { once: true });
		if (!existing) {
			script.src = scriptUrl;
			script.async = true;
			script.defer = true;
			script.dataset.captchaScript = TURNSTILE_SCRIPT_MARKER;
			document.head.appendChild(script);
		}
	});
}
/** A {@link CaptchaProvider} for Cloudflare Turnstile. */
function turnstileProvider({ siteKey, size = "flexible", action, load = loadTurnstile }) {
	return {
		id: "turnstile",
		async render(container, callbacks, options) {
			const api = await load();
			const widgetId = api.render(container, {
				sitekey: siteKey,
				theme: options.theme,
				size,
				action,
				"response-field": false,
				callback: (token) => typeof token === "string" ? callbacks.onToken(token) : void 0,
				"expired-callback": () => callbacks.onExpire(),
				"error-callback": (code) => callbacks.onError(typeof code === "string" || typeof code === "number" ? String(code) : void 0)
			});
			if (widgetId === void 0) throw new Error("Turnstile did not render");
			return {
				getToken: () => api.getResponse(widgetId) || void 0,
				reset: () => api.reset(widgetId),
				remove: () => api.remove(widgetId)
			};
		}
	};
}
//#endregion
export { TURNSTILE_SCRIPT_MARKER, TURNSTILE_SCRIPT_URL, TURNSTILE_SIZES, TURNSTILE_TEST_SITE_KEYS, loadTurnstile, turnstileProvider };
