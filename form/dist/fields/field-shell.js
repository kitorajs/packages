"use client";
import { formEntries } from "../core/form-data.js";
import { CellLabelContext } from "../react/context.js";
import { useMessages } from "../react/messages.js";
import { useFieldSave, useFieldStateFlags, useFormLoading, useFormState, useIsoLayoutEffect } from "../react/hooks.js";
import { Cell } from "./layout.js";
import { densityClasses, useFieldConfig } from "./field-config.js";
import { useResolvedHelp } from "./field-help.js";
import { fieldStateAttributes } from "@kitora/primitives/core";
import { useContext } from "react";
import { Fragment, jsx, jsxs } from "react/jsx-runtime";
import { cn } from "@kitora/ui/utils";
import { Label } from "@kitora/ui/label";
//#region src/fields/field-shell.tsx
/**
* The chrome around every field: label, required marker, description, error,
* warning and validating state, with the a11y wiring, the layout span, the
* read-only view and the hidden inputs for a native submit.
*/
function FieldShell({ htmlFor, label, labelAddon, labelEnd, help, renderHelp, helpDisplay, description: descriptionProp, required, error, warning, validating, span, inlineLabel, labelPlacement, readOnlyContent, hidden, readOnly, submitAs, group, children }) {
	const cfg = useFieldConfig();
	const msg = useMessages();
	const resolvedHelp = useResolvedHelp({
		name: submitAs?.name ?? htmlFor,
		label,
		help,
		renderHelp,
		helpDisplay
	});
	const helpNode = resolvedHelp.node;
	const inlineHelp = resolvedHelp.display === "inline" && present(helpNode) ? helpNode : null;
	const description = inlineHelp === null ? descriptionProp : present(descriptionProp) ? /* @__PURE__ */ jsxs(Fragment, { children: [/* @__PURE__ */ jsx("span", {
		className: "block",
		children: descriptionProp
	}), inlineHelp] }) : inlineHelp;
	const addon = resolvedHelp.display === "popover" && present(helpNode) ? present(labelAddon) ? /* @__PURE__ */ jsxs(Fragment, { children: [helpNode, labelAddon] }) : helpNode : labelAddon;
	const loading = useFormLoading();
	const inCell = useContext(CellLabelContext) !== null;
	const place = labelPlacement ?? cfg.labelPlacement;
	const d = densityClasses(cfg.density);
	const cls = cfg.classNames;
	const flags = useFieldStateFlags(submitAs?.name);
	const stateAttrs = fieldStateAttributes({
		...flags,
		valid: error ? false : !validating && (flags.touched || flags.dirty) ? true : null
	});
	const ro = (cfg.readOnly || readOnly === true) && readOnlyContent !== void 0;
	useIsoLayoutEffect(() => {
		const el = htmlFor && typeof document !== "undefined" ? document.getElementById(htmlFor) : null;
		if (!el) return;
		if (validating) el.setAttribute("aria-busy", "true");
		else el.removeAttribute("aria-busy");
	}, [htmlFor, validating]);
	const describeHelp = inlineHelp !== null && !present(descriptionProp) && !error && !group;
	useIsoLayoutEffect(() => {
		const el = describeHelp && htmlFor && typeof document !== "undefined" ? document.getElementById(htmlFor) : null;
		if (!el) return;
		const id = `${htmlFor}-desc`;
		const ids = (el.getAttribute("aria-describedby") ?? "").split(/\s+/).filter(Boolean);
		if (!ids.includes(id)) el.setAttribute("aria-describedby", [...ids, id].join(" "));
	});
	const control = loading ? /* @__PURE__ */ jsx("div", {
		"aria-hidden": true,
		className: "h-7 w-full animate-pulse rounded-[var(--dk-input-radius,calc(var(--radius)*0.75))] bg-muted",
		"data-field-skeleton": ""
	}) : ro ? readOnlyContent : children;
	if (hidden) return null;
	const post = submitAs && (!submitAs.native || ro) ? /* @__PURE__ */ jsx(NativeValue, {
		name: submitAs.name,
		value: submitAs.value
	}) : null;
	const mark = required ? /* @__PURE__ */ jsx("span", {
		"aria-hidden": true,
		"data-required-mark": "",
		className: "ms-0.5 text-destructive",
		children: msg.t("field.requiredMark")
	}) : null;
	const hasAddon = present(addon);
	const hasEnd = present(labelEnd);
	const labelEl = label && !inCell ? /* @__PURE__ */ jsxs(Label, {
		id: labelIdOf(htmlFor),
		htmlFor,
		className: cn("gap-0", d.label, cls.label),
		children: [label, mark]
	}) : null;
	const labelNode = labelEl && (hasAddon || hasEnd) ? /* @__PURE__ */ jsxs("div", {
		"data-field-label-row": "",
		className: "flex min-w-0 items-center gap-1",
		children: [
			labelEl,
			hasAddon ? /* @__PURE__ */ jsx("span", {
				"data-label-addon": "",
				className: "-my-1.5 inline-flex shrink-0 items-center gap-1",
				children: addon
			}) : null,
			hasEnd ? /* @__PURE__ */ jsx("span", {
				"data-label-end": "",
				className: "-my-1.5 ms-auto inline-flex shrink-0 items-center gap-1 ps-2 text-xs font-normal",
				children: labelEnd
			}) : null
		]
	}) : labelEl;
	const save = /* @__PURE__ */ jsx(SaveIndicator, { path: submitAs?.name });
	const messages = /* @__PURE__ */ jsxs(Fragment, { children: [
		save,
		validating && !ro ? /* @__PURE__ */ jsx("span", {
			id: `${htmlFor}-validating`,
			role: "status",
			className: "text-xs text-muted-foreground",
			children: msg.t("field.validating")
		}) : null,
		description && !error ? inlineHelp !== null ? /* @__PURE__ */ jsx("div", {
			id: `${htmlFor}-desc`,
			"data-field-description": "",
			className: cn("flex flex-col gap-1 text-xs text-muted-foreground", cls.description),
			children: description
		}) : /* @__PURE__ */ jsx("p", {
			id: `${htmlFor}-desc`,
			className: cn("text-xs text-muted-foreground", cls.description),
			children: description
		}) : null,
		warning && !error ? /* @__PURE__ */ jsx("p", {
			role: "status",
			className: cn("text-xs text-amber-700 dark:text-amber-500", cls.warning),
			children: warning
		}) : null,
		error ? /* @__PURE__ */ jsx("p", {
			id: `${htmlFor}-error`,
			role: "alert",
			className: cn("text-xs text-destructive", cls.error),
			children: error
		}) : null
	] });
	if (group && !inCell) return /* @__PURE__ */ jsxs(Cell, {
		span,
		className: cn("flex min-w-0 flex-col", d.gap, d.control),
		children: [/* @__PURE__ */ jsxs("fieldset", {
			id: htmlFor,
			className: cn("flex min-w-0 flex-col", d.gap, cls.root),
			...stateAttrs,
			"aria-busy": loading || void 0,
			"aria-describedby": describedBy(htmlFor, error, description),
			"aria-labelledby": label && (hasAddon || hasEnd) ? `${htmlFor}-legend` : void 0,
			children: [
				label ? /* @__PURE__ */ jsx("legend", {
					id: hasAddon || hasEnd ? void 0 : `${htmlFor}-legend`,
					className: cn("mb-1 text-[13px] font-medium", d.label, cls.label),
					children: hasAddon || hasEnd ? /* @__PURE__ */ jsxs(LegendWithAddon, {
						textId: `${htmlFor}-legend`,
						addon: hasAddon ? addon : null,
						end: labelEnd,
						children: [label, mark]
					}) : /* @__PURE__ */ jsxs(Fragment, { children: [label, mark] })
				}) : null,
				control,
				messages
			]
		}), post]
	});
	if (place === "left" && !inlineLabel) return /* @__PURE__ */ jsxs(Cell, {
		span,
		className: cn("flex min-w-0 flex-col", d.gap, d.control),
		children: [/* @__PURE__ */ jsxs("div", {
			className: cn("grid grid-cols-[10rem_minmax(0,1fr)] items-start gap-x-4", d.gap, cls.root),
			...stateAttrs,
			"aria-busy": loading || void 0,
			"data-label-placement": "left",
			children: [/* @__PURE__ */ jsx("div", {
				className: "pt-2",
				children: labelNode
			}), /* @__PURE__ */ jsxs("div", {
				className: cn("flex flex-col", d.gap),
				children: [control, messages]
			})]
		}), post]
	});
	if (inlineLabel) return /* @__PURE__ */ jsxs(Cell, {
		span,
		className: cn("flex min-w-0 flex-col", d.gap, d.control),
		children: [/* @__PURE__ */ jsxs("div", {
			className: cn("grid grid-cols-[auto_minmax(0,1fr)] items-center", d.gap, "gap-x-2", cls.root),
			...stateAttrs,
			"aria-busy": loading || void 0,
			children: [
				control,
				labelNode,
				/* @__PURE__ */ jsx("div", {
					"data-field-messages": "",
					className: cn("col-start-2 flex flex-col empty:hidden", d.gap),
					children: messages
				})
			]
		}), post]
	});
	return /* @__PURE__ */ jsxs(Cell, {
		span,
		className: cn("flex min-w-0 flex-col", d.gap, d.control),
		children: [
			/* @__PURE__ */ jsxs("div", {
				className: cn("flex flex-col", d.gap, cls.root),
				...stateAttrs,
				"aria-busy": loading || void 0,
				children: [labelNode, control]
			}),
			messages,
			post
		]
	});
}
/**
* A group title with an addon on its line: the title text in a span the fieldset points `aria-labelledby` at, so the
* group's name stays the title alone, and the addon (a help button) after it. Goes inside the `<legend>`.
*/
function LegendWithAddon({ textId, addon, end, children }) {
	return /* @__PURE__ */ jsxs("span", {
		"data-field-label-row": "",
		className: cn("items-center gap-1 align-middle", present(end) ? "flex w-full" : "inline-flex max-w-full"),
		children: [
			/* @__PURE__ */ jsx("span", {
				id: textId,
				children
			}),
			present(addon) ? /* @__PURE__ */ jsx("span", {
				"data-label-addon": "",
				className: "-my-1.5 inline-flex shrink-0 items-center gap-1 font-normal",
				children: addon
			}) : null,
			present(end) ? /* @__PURE__ */ jsx("span", {
				"data-label-end": "",
				className: "-my-1.5 ms-auto inline-flex shrink-0 items-center gap-1 ps-2 text-xs font-normal",
				children: end
			}) : null
		]
	});
}
/** Whether a slot holds something to draw. */
function present(n) {
	return n !== void 0 && n !== null && n !== false && n !== "";
}
/**
* The field's autosave status (only once it has been saved; forms
* without `autosave` never show it). Polite live region, so "Saved" is
* announced without stealing focus; the error offers a Retry button.
*/
function SaveIndicator({ path }) {
	const { state, retry } = useFieldSave(path);
	const msg = useMessages();
	if (!state) return null;
	return /* @__PURE__ */ jsxs("span", {
		role: "status",
		"aria-live": "polite",
		"data-save-status": state.status,
		className: cn("inline-flex items-center gap-1 text-[11px]", state.status === "error" ? "text-destructive" : "text-muted-foreground"),
		children: [
			state.status === "saving" ? msg.t("save.saving") : null,
			state.status === "saved" ? msg.t("save.saved") : null,
			state.status === "error" ? /* @__PURE__ */ jsxs(Fragment, { children: [
				msg.t("save.failed"),
				state.error ? ` (${state.error})` : null,
				" ·",
				/* @__PURE__ */ jsx("button", {
					type: "button",
					className: "underline underline-offset-2",
					onClick: retry,
					children: msg.t("action.retry")
				})
			] }) : null
		]
	});
}
/**
* Id of the visible label FieldShell renders for control `id`. A control that
* is not a labelable element (a contenteditable editor, a map) cannot be named
* by `<label for>`; it points `aria-labelledby` here instead.
*/
function labelIdOf(id) {
	return `${id}-label`;
}
/** aria-describedby target id for a field (error wins over description). `id` is the field DOM id (`FieldApi.id`), not the bare name. */
function describedBy(id, error, description) {
	if (error) return `${id}-error`;
	if (description) return `${id}-desc`;
}
/**
* Hidden inputs posting `value` under `name` with the shared encoding
* (`formEntries`: `price.amount`, `tags.0`, booleans as `"true"`), so a native
* submit decodes to the same nested value the store holds. Blobs cannot be put
* in a hidden input and are skipped (a file needs a real file input).
*/
function NativeValue({ name, value }) {
	const entries = formEntries(name, value);
	return /* @__PURE__ */ jsx(Fragment, { children: entries.map(([k, v]) => typeof v === "string" ? /* @__PURE__ */ jsx("input", {
		type: "hidden",
		name: k,
		value: v
	}, k) : null) });
}
/**
* Resolve a field's `prefix` / `suffix` (N11). A function adornment never
* resolves to `undefined`: `TextChrome` would drop the slot and remount the
* input mid-typing, so "nothing" is `null` and the slot stays.
*/
function useAdornments(path, value, prefix, suffix) {
	const state = {
		valid: !useFormState((s) => s.getIssues().some((i) => i.path === path)) && value !== void 0 && value !== null && value !== "",
		value
	};
	const resolve = (a) => typeof a === "function" ? a(state) ?? null : a;
	return {
		prefix: resolve(prefix),
		suffix: resolve(suffix)
	};
}
/** Share of `maxLength` from which the character counter is announced to screen readers (at 90% and at the limit). */
const COUNTER_ANNOUNCE_RATIO = .9;
/**
* Presentation around a text-like control: prefix/suffix adornments
* and a character counter. The visible counter is `aria-hidden`; a separate
* polite live region speaks only from {@link COUNTER_ANNOUNCE_RATIO} of the
* limit, so typing is not narrated on every keystroke.
*/
function TextChrome({ prefix, suffix, counter, length, maxLength, children }) {
	const msg = useMessages();
	const adorned = prefix !== void 0 || suffix !== void 0 ? /* @__PURE__ */ jsxs("div", {
		className: "flex items-stretch",
		"data-field-adorned": "",
		children: [
			prefix !== void 0 ? /* @__PURE__ */ jsx("span", {
				className: "inline-flex items-center rounded-s-lg border border-e-0 border-input bg-muted/40 px-2 text-xs text-muted-foreground",
				children: prefix
			}) : null,
			/* @__PURE__ */ jsx("div", {
				className: cn("min-w-0 flex-1", prefix !== void 0 && "[&_input]:rounded-s-none", suffix !== void 0 && "[&_input]:rounded-e-none"),
				children
			}),
			suffix !== void 0 ? /* @__PURE__ */ jsx("span", {
				className: "inline-flex items-center rounded-e-lg border border-s-0 border-input bg-muted/40 px-2 text-xs text-muted-foreground",
				children: suffix
			}) : null
		]
	}) : children;
	if (!counter) return /* @__PURE__ */ jsx(Fragment, { children: adorned });
	let announce = "";
	if (maxLength !== void 0) {
		const left = maxLength - length;
		if (left <= 0) announce = msg.t("field.counterReached");
		else if (length >= maxLength * .9) announce = msg.t("field.counterLeft", { n: left });
	}
	return /* @__PURE__ */ jsxs("div", {
		className: "flex flex-col gap-0.5",
		children: [
			adorned,
			/* @__PURE__ */ jsx("span", {
				"aria-hidden": true,
				className: "self-end text-[11px] tabular-nums text-muted-foreground",
				children: maxLength === void 0 ? length : `${length} / ${maxLength}`
			}),
			/* @__PURE__ */ jsx("span", {
				role: "status",
				"aria-live": "polite",
				className: "sr-only",
				"data-field-counter-live": "",
				children: announce
			})
		]
	});
}
/**
* ARIA 1.2 combobox: announces how many options a search produced, politely,
* in a visually hidden status region — a sighted user sees the list, a screen-reader
* user hears "4 results". Empty while loading (the loading line speaks then).
*/
function ResultCount({ count, loading = false }) {
	const msg = useMessages();
	return /* @__PURE__ */ jsx("span", {
		role: "status",
		"aria-live": "polite",
		className: "sr-only",
		"data-result-count": "",
		children: loading ? "" : count === 0 ? msg.t("picker.noResults") : msg.t("picker.resultCount", { n: count })
	});
}
//#endregion
export { COUNTER_ANNOUNCE_RATIO, FieldShell, LegendWithAddon, NativeValue, ResultCount, TextChrome, describedBy, labelIdOf, useAdornments };
