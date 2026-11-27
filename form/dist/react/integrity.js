"use client";
import { SUBMIT_ERROR_CODES, SubmitError } from "../core/submit-error.js";
import { INTEGRITY_REASONS, judgeTraps } from "../core/submit-integrity.js";
import { useMessages } from "./messages.js";
import { useCallback, useRef } from "react";
import { jsx, jsxs } from "react/jsx-runtime";
//#region src/react/integrity.tsx
/** Keeps the trap off-screen but in the DOM (bots read the DOM; `display: none` fields are skipped by many). */
const TRAP_STYLE = {
	position: "absolute",
	left: "-9999px",
	width: 1,
	height: 1,
	overflow: "hidden"
};
/**
* Honeypot + timing trap. Returns a visually-hidden field and a check to
* call in your submit handler. `minMs` is the minimum plausible fill time (a
* sub-second submit is almost always a bot); `0` turns the timing trap off.
*/
function useHoneypot(opts) {
	const minMs = opts?.minMs ?? 1200;
	const name = opts?.name ?? "company_url";
	const valueRef = useRef("");
	const msg = useMessages();
	const mountedAtRef = useRef(null);
	if (mountedAtRef.current === null) mountedAtRef.current = Date.now();
	const HoneypotField = useCallback(() => /* @__PURE__ */ jsx("div", {
		"aria-hidden": "true",
		style: TRAP_STYLE,
		"data-honeypot": "",
		children: /* @__PURE__ */ jsxs("label", { children: [msg.t("honeypot.label"), /* @__PURE__ */ jsx("input", {
			type: "text",
			name,
			tabIndex: -1,
			autoComplete: "off",
			defaultValue: "",
			onChange: (e) => {
				valueRef.current = e.target.value;
			}
		})] })
	}), [name, msg]);
	const verdict = useCallback(() => judgeTraps({
		trapValue: valueRef.current,
		elapsedMs: Date.now() - (mountedAtRef.current ?? 0),
		minFillMs: minMs
	}), [minMs]);
	return {
		HoneypotField,
		isLikelyBot: useCallback(() => verdict() !== void 0, [verdict]),
		verdict
	};
}
/** Resolves `<Form integrity>` to a trap + a submit gate. Hooks always run; with no integrity it returns nothing to do. */
function useIntegrityGate(integrity) {
	const msg = useMessages();
	const opts = integrity === true ? {} : integrity === false ? void 0 : integrity;
	const honeypot = useHoneypot({
		minMs: opts?.minFillMs,
		name: typeof opts?.honeypot === "string" ? opts.honeypot : void 0
	});
	const latest = useRef(opts);
	latest.current = opts;
	const gate = useCallback(async () => {
		const o = latest.current;
		if (!o) return void 0;
		const trapped = honeypot.verdict();
		if (trapped) {
			o.onReject?.(trapped);
			return new SubmitError({
				message: msg.t("integrity.rejected"),
				code: SUBMIT_ERROR_CODES.integrity
			});
		}
		const refusal = o.check ? await o.check() : void 0;
		if (refusal === void 0) return void 0;
		o.onReject?.(INTEGRITY_REASONS.check);
		return new SubmitError({
			message: refusal,
			code: SUBMIT_ERROR_CODES.integrity
		});
	}, [honeypot, msg]);
	if (!opts) return {
		trap: null,
		gate: void 0
	};
	return {
		trap: opts.honeypot === false ? null : /* @__PURE__ */ jsx(honeypot.HoneypotField, {}),
		gate
	};
}
//#endregion
export { useHoneypot, useIntegrityGate };
