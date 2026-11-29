"use client";
import { useMessages } from "../react/messages.js";
import { useField, useIsClient } from "../react/hooks.js";
import { ReadOnlyValue } from "./field-config.js";
import { labelSlotsOf } from "./field-help.js";
import { FieldShell, labelIdOf } from "./field-shell.js";
import { fieldOptions } from "./field-options.js";
import { useColorScheme } from "./color-scheme.js";
import { useEffect, useRef, useState } from "react";
import { Fragment, jsx, jsxs } from "react/jsx-runtime";
import { RotateCw } from "lucide-react";
//#region src/fields/captcha.tsx
/** Why the challenge is not showing; canonical list. */
const CAPTCHA_PROBLEMS = {
	vendor: "vendor",
	load: "load"
};
function problemText(p, msg) {
	if (p.kind === CAPTCHA_PROBLEMS.load) return p.detail ?? msg.t("captcha.loadFailed");
	return p.code === void 0 ? msg.t("captcha.error") : msg.t("captcha.errorCode", { code: p.code });
}
/** A provider-agnostic CAPTCHA slot whose value is the provider's token; required by default, verify it on the server with `verifyCaptcha`. */
function CaptchaField({ name, provider, verifiedText, required = true, ...rest }) {
	const msg = useMessages();
	const label = rest.label ?? msg.t("captcha.label");
	const f = useField(name, fieldOptions({
		...rest,
		label,
		required
	}, "captcha", { props: { provider: provider.id } }));
	const client = useIsClient();
	const theme = useColorScheme();
	const container = useRef(null);
	const widget = useRef(null);
	const [problem, setProblem] = useState(null);
	const error = problem === null ? null : problemText(problem, msg);
	const [attempt, setAttempt] = useState(0);
	const setValue = useRef(f.setValue);
	setValue.current = f.setValue;
	const token = typeof f.value === "string" ? f.value : "";
	useEffect(() => {
		const root = container.current;
		if (!client || !root) return;
		const el = document.createElement("div");
		root.appendChild(el);
		let live = true;
		setProblem(null);
		provider.render(el, {
			onToken: (t) => {
				if (!live) return;
				setProblem(null);
				setValue.current(t);
			},
			onExpire: () => {
				if (live) setValue.current("");
			},
			onError: (code) => {
				if (!live) return;
				setProblem({
					kind: CAPTCHA_PROBLEMS.vendor,
					code
				});
				setValue.current("");
			}
		}, { theme }).then((w) => {
			if (live) widget.current = w;
			else w.remove();
		}).catch((e) => {
			if (live) setProblem({
				kind: CAPTCHA_PROBLEMS.load,
				detail: e instanceof Error ? e.message : void 0
			});
		});
		return () => {
			live = false;
			widget.current?.remove();
			widget.current = null;
			el.remove();
		};
	}, [
		client,
		provider,
		theme,
		attempt
	]);
	useEffect(() => {
		if (token === "" && widget.current?.getToken()) widget.current.reset();
	}, [token]);
	return /* @__PURE__ */ jsx(FieldShell, {
		hidden: !f.active,
		readOnly: f.readOnly,
		htmlFor: f.id,
		error: f.error,
		warning: f.warning,
		label,
		...labelSlotsOf(rest),
		description: rest.description,
		required: f.required,
		span: rest.span,
		readOnlyContent: /* @__PURE__ */ jsx(ReadOnlyValue, { value: token ? verifiedText ?? msg.t("captcha.verified") : null }),
		submitAs: {
			name: f.name,
			value: token
		},
		children: /* @__PURE__ */ jsxs("div", {
			id: f.id,
			role: "group",
			"aria-labelledby": f.labelledBy ?? labelIdOf(f.id),
			className: "flex flex-col gap-1",
			children: [/* @__PURE__ */ jsx("div", {
				ref: container,
				className: "min-h-[65px] max-w-[300px]",
				"data-captcha-provider": provider.id
			}), /* @__PURE__ */ jsx("div", {
				role: "status",
				className: "flex min-h-4 items-center gap-1.5 text-xs",
				children: error ? /* @__PURE__ */ jsxs(Fragment, { children: [/* @__PURE__ */ jsx("span", {
					className: "text-destructive",
					children: error
				}), /* @__PURE__ */ jsxs("button", {
					type: "button",
					onClick: () => setAttempt((n) => n + 1),
					className: "inline-flex items-center gap-1 rounded px-1 font-medium hover:bg-accent",
					children: [/* @__PURE__ */ jsx(RotateCw, { className: "size-3" }), msg.t("action.retry")]
				})] }) : token ? /* @__PURE__ */ jsx("span", {
					className: "text-emerald-700 dark:text-emerald-400",
					children: verifiedText ?? msg.t("captcha.verified")
				}) : null
			})]
		})
	});
}
//#endregion
export { CaptchaField };
