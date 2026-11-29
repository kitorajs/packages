"use client";
import { useMessages } from "../react/messages.js";
import { useField } from "../react/hooks.js";
import { ReadOnlyValue } from "./field-config.js";
import { labelSlotsOf } from "./field-help.js";
import { FieldShell, describedBy } from "./field-shell.js";
import { fieldOptions } from "./field-options.js";
import { useRef, useState } from "react";
import { Fragment, jsx, jsxs } from "react/jsx-runtime";
import { cn } from "@kitora/ui/utils";
import { KeyValueEditor } from "@kitora/collections/ui";
import { Input } from "@kitora/ui/input";
import { Textarea } from "@kitora/ui/textarea";
import { Button } from "@kitora/ui/button";
//#region src/fields/advanced.tsx
/** A text field with one value per locale, edited through locale tabs; the value is a `{ [localeCode]: string }` map. */
function LocalizedField({ name, locales, ...rest }) {
	const msg = useMessages();
	const [active, setActive] = useState(locales[0]?.code ?? "en");
	const f = useField(name, fieldOptions(rest, "localized"));
	const map = f.value ?? {};
	const filledCount = locales.filter((l) => (map[l.code] ?? "").trim() !== "").length;
	return /* @__PURE__ */ jsx(FieldShell, {
		hidden: !f.active,
		readOnly: f.readOnly,
		htmlFor: `${f.id}.${active}`,
		error: f.error,
		warning: f.warning,
		validating: f.validating,
		label: rest.label,
		...labelSlotsOf(rest),
		description: rest.description ?? msg.t("advanced.localesFilled", {
			filled: filledCount,
			total: locales.length
		}),
		required: f.required,
		span: rest.span,
		readOnlyContent: /* @__PURE__ */ jsx(ReadOnlyValue, { value: locales.map((l) => `${l.code}: ${map[l.code] || "—"}`).join("  ·  ") }),
		submitAs: {
			name: f.name,
			value: map
		},
		children: /* @__PURE__ */ jsxs("div", {
			className: "space-y-1.5",
			children: [/* @__PURE__ */ jsx("div", {
				className: "flex gap-1",
				role: "tablist",
				"aria-label": msg.t("advanced.locale"),
				children: locales.map((l) => /* @__PURE__ */ jsx("button", {
					type: "button",
					role: "tab",
					"aria-selected": active === l.code,
					onClick: () => setActive(l.code),
					className: cn("rounded px-2 py-0.5 text-xs", active === l.code ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground", (map[l.code] ?? "").trim() !== "" && active !== l.code && "ring-1 ring-primary/40"),
					children: l.label
				}, l.code))
			}), /* @__PURE__ */ jsx(Input, {
				id: `${f.id}.${active}`,
				value: map[active] ?? "",
				placeholder: rest.placeholder,
				"aria-invalid": f.error ? true : void 0,
				"aria-describedby": describedBy(f.id, f.error, rest.description),
				onChange: (e) => f.setValue({
					...map,
					[active]: e.target.value
				}),
				onBlur: f.onBlur,
				onFocus: f.onFocus
			})]
		})
	});
}
/** A textarea with buttons that insert `{{merge-variable}}` tokens at the caret, for templates such as emails. */
function MergeField({ name, variables, rows = 4, ...rest }) {
	const f = useField(name, fieldOptions(rest, "merge"));
	const ref = useRef(null);
	const insert = (token) => {
		const ins = `{{${token}}}`;
		const el = ref.current;
		const cur = f.value ?? "";
		if (!el) {
			f.setValue(cur + ins);
			return;
		}
		const start = el.selectionStart ?? cur.length;
		const end = el.selectionEnd ?? start;
		const next = cur.slice(0, start) + ins + cur.slice(end);
		f.setValue(next);
		requestAnimationFrame(() => {
			el.focus();
			const pos = start + ins.length;
			el.setSelectionRange(pos, pos);
		});
	};
	return /* @__PURE__ */ jsx(FieldShell, {
		hidden: !f.active,
		readOnly: f.readOnly,
		htmlFor: f.id,
		error: f.error,
		warning: f.warning,
		validating: f.validating,
		label: rest.label,
		...labelSlotsOf(rest),
		description: rest.description,
		required: f.required,
		span: rest.span,
		readOnlyContent: /* @__PURE__ */ jsx(ReadOnlyValue, { value: f.value }),
		submitAs: {
			name: f.name,
			value: f.value,
			native: true
		},
		children: /* @__PURE__ */ jsxs("div", {
			className: "space-y-1.5",
			children: [/* @__PURE__ */ jsx("div", {
				className: "flex flex-wrap gap-1",
				children: variables.map((v) => /* @__PURE__ */ jsxs("button", {
					type: "button",
					onClick: () => insert(v.token),
					className: "rounded bg-primary/10 px-2 py-0.5 text-xs text-primary hover:bg-primary/20",
					children: ["+ ", v.label]
				}, v.token))
			}), /* @__PURE__ */ jsx(Textarea, {
				id: f.id,
				"aria-labelledby": f.labelledBy,
				ref,
				name: f.name,
				rows,
				value: f.value ?? "",
				placeholder: rest.placeholder,
				"aria-invalid": f.error ? true : void 0,
				"aria-describedby": describedBy(f.id, f.error, rest.description),
				onChange: (e) => f.setValue(e.target.value),
				onBlur: f.onBlur,
				onFocus: f.onFocus
			})]
		})
	});
}
/** An editable list of `{ key, value }` pairs bound to the form; blank rows are not submitted. */
function KeyValueField({ name, ...rest }) {
	const msg = useMessages();
	const f = useField(name, fieldOptions(rest, "keyValue"));
	return /* @__PURE__ */ jsx(FieldShell, {
		hidden: !f.active,
		readOnly: f.readOnly,
		htmlFor: f.id,
		error: f.error,
		warning: f.warning,
		validating: f.validating,
		label: rest.label,
		...labelSlotsOf(rest),
		description: rest.description,
		required: f.required,
		span: rest.span,
		readOnlyContent: /* @__PURE__ */ jsx(ReadOnlyValue, { value: (f.value ?? []).map((p) => `${p.key}=${p.value}`).join(", ") }),
		submitAs: {
			name: f.name,
			value: f.value
		},
		children: /* @__PURE__ */ jsx("div", {
			id: f.id,
			role: "group",
			"aria-labelledby": f.labelledBy,
			"aria-describedby": describedBy(f.id, f.error, rest.description),
			onFocus: f.onFocus,
			onBlur: (e) => {
				if (e.relatedTarget instanceof Node && e.currentTarget.contains(e.relatedTarget)) return;
				f.onBlur();
			},
			children: /* @__PURE__ */ jsx(KeyValueEditor, {
				label: typeof rest.label === "string" ? rest.label : f.name,
				value: f.value ?? [],
				disabled: rest.disabled || f.disabled,
				onValueChange: (pairs) => f.setValue(pairs),
				messages: {
					keyPlaceholder: msg.t("advanced.keyPlaceholder"),
					valuePlaceholder: msg.t("advanced.valuePlaceholder"),
					add: msg.t("advanced.addPair"),
					remove: (label) => msg.t("advanced.removePair", { n: label })
				}
			})
		})
	});
}
/** An OAuth-style connect action whose value is the connection token (`""` when not connected), with optional test and disconnect. */
function ConnectionField({ name, connect, test, children, ...rest }) {
	const msg = useMessages();
	const f = useField(name, fieldOptions(rest, "connection"));
	const [busy, setBusy] = useState(null);
	const [tested, setTested] = useState(null);
	const connected = !!f.value;
	return /* @__PURE__ */ jsx(FieldShell, {
		hidden: !f.active,
		readOnly: f.readOnly,
		htmlFor: f.id,
		error: f.error,
		warning: f.warning,
		validating: f.validating,
		label: rest.label,
		...labelSlotsOf(rest),
		description: rest.description,
		required: f.required,
		span: rest.span,
		readOnlyContent: /* @__PURE__ */ jsx(ReadOnlyValue, { value: connected ? msg.t("connect.connected") : void 0 }),
		submitAs: {
			name: f.name,
			value: f.value
		},
		children: /* @__PURE__ */ jsxs("div", {
			className: "flex items-center gap-2",
			children: [/* @__PURE__ */ jsx("span", {
				id: f.id,
				"aria-labelledby": f.labelledBy,
				className: cn("rounded-full px-2.5 py-0.5 text-xs font-medium", connected ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-400" : "bg-muted text-muted-foreground"),
				children: msg.t(connected ? "connect.connected" : "connect.notConnected")
			}), connected ? /* @__PURE__ */ jsxs(Fragment, { children: [test ? /* @__PURE__ */ jsx(Button, {
				type: "button",
				size: "sm",
				variant: "outline",
				disabled: busy !== null,
				onClick: async () => {
					setBusy("test");
					setTested(await test(f.value) ? "ok" : "fail");
					setBusy(null);
				},
				children: msg.t(busy === "test" ? "connect.testing" : tested === "ok" ? "connect.ok" : tested === "fail" ? "connect.failed" : "connect.test")
			}) : null, /* @__PURE__ */ jsx(Button, {
				type: "button",
				size: "sm",
				variant: "outline",
				onClick: () => {
					f.setValue("");
					setTested(null);
				},
				children: msg.t("connect.disconnect")
			})] }) : /* @__PURE__ */ jsx(Button, {
				type: "button",
				size: "sm",
				disabled: busy !== null,
				onClick: async () => {
					setBusy("connect");
					f.setValue(await connect());
					setBusy(null);
				},
				children: busy === "connect" ? msg.t("connect.connecting") : children ?? msg.t("connect.connect")
			})]
		})
	});
}
//#endregion
export { ConnectionField, KeyValueField, LocalizedField, MergeField };
