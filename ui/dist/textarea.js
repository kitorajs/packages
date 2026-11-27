"use client";
import { cn } from "./utils.js";
import "./input.js";
import { Field, useIsoLayoutEffect, useMergedRefs } from "@kitora/primitives/react";
import * as React from "react";
import { jsx } from "react/jsx-runtime";
//#region src/textarea.tsx
const textareaClassName = "flex field-sizing-content min-h-[var(--dk-textarea-min-h,calc(var(--spacing)*16))] w-full rounded-[var(--dk-textarea-radius,calc(var(--radius)*0.75))] border border-input bg-[color:var(--dk-textarea-bg,transparent)] shadow-[shadow:var(--dk-textarea-shadow,0_0_#0000)] px-2.5 py-2 text-base transition-colors outline-none placeholder:text-muted-foreground focus-visible:border-[color:var(--dk-textarea-focus-border,var(--ring))] focus-visible:ring-[length:var(--dk-textarea-ring-w,3px)] focus-visible:inset-shadow-[var(--dk-textarea-focus-line,0_0_#0000)] focus-visible:outline-hidden focus-visible:ring-[color:var(--dk-textarea-ring,var(--ring))] disabled:cursor-not-allowed disabled:bg-input/50 disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 md:text-sm dark:bg-[color:var(--dk-textarea-bg,color-mix(in_oklab,var(--input)_30%,transparent))] dark:disabled:bg-input/80 dark:aria-invalid:border-destructive/50 dark:aria-invalid:ring-destructive/40";
/**
* `Field.Control` is typed for its default `<input>`. Rendered as a `<textarea>` (Base UI's documented way, and what the
* primitives' own field suite covers) it takes the textarea's props: the control only reads `id`, `name`, `value`,
* `defaultValue`, `disabled` and the event handlers, which a textarea has with the same meaning.
*/
const TextareaControl = Field.Control;
/**
* Whether the browser grows a textarea to its content by itself (`field-sizing: content`: Chromium 123+, Safari 26+).
* Read lazily and only in the browser, so server rendering never touches `CSS`; jsdom has no `CSS.supports`, which
* counts as "no" (the fallback then runs, which is what the tests exercise).
*/
function supportsFieldSizing() {
	return typeof CSS !== "undefined" && typeof CSS.supports === "function" && CSS.supports("field-sizing", "content");
}
/**
* The auto-grow fallback for browsers without `field-sizing: content`: on every input (and on a controlled value change)
* set the height to `auto`, then to the content's `scrollHeight` plus the borders (the box is `border-box`). The CSS
* `min-height` / `max-height` from `minRows` / `maxRows` still clamp it, and past `maxRows` the textarea scrolls. Runs only
* when `enabled` (a row clamp was asked for), so a textarea sized by a caller's own height class is never overridden.
*/
function useAutoGrowFallback(ref, enabled, value) {
	const resize = React.useCallback(() => {
		const el = ref.current;
		if (!el) return;
		el.style.height = "auto";
		const style = el.ownerDocument.defaultView?.getComputedStyle(el);
		const borders = style ? (parseFloat(style.borderTopWidth) || 0) + (parseFloat(style.borderBottomWidth) || 0) : 0;
		el.style.height = `${el.scrollHeight + borders}px`;
	}, [ref]);
	useIsoLayoutEffect(() => {
		const el = ref.current;
		if (!enabled || !el || supportsFieldSizing()) return;
		resize();
		el.addEventListener("input", resize);
		return () => {
			el.removeEventListener("input", resize);
			el.style.height = "";
		};
	}, [
		enabled,
		ref,
		resize
	]);
	useIsoLayoutEffect(() => {
		if (enabled && !supportsFieldSizing()) resize();
	}, [
		enabled,
		resize,
		value
	]);
}
/**
* The CSS length of `rows` lines of text in this textarea: `lh` is one line of its own line height, plus the vertical
* padding (`py-2`) and the 1px borders, because `min-height` / `max-height` measure the border box.
*/
const rowsToHeight = (rows) => `calc(${rows}lh + var(--spacing) * 4 + 2px)`;
/**
* A multi-line text field that grows with its content (`field-sizing: content`, with a small script fallback when a row
* clamp is set and the browser lacks it). Rendered through the primitives' `Field.Control`, so inside a `Field` the label
* names it, the description and error are announced with it, and it reports focus, change and validity like `Input`
* (`data-valid` / `data-invalid`, `data-touched`, `data-dirty`, `data-filled`, `data-focused`). Read-only draws the input's
* muted fill (`data-readonly`).
*/
function Textarea({ className, minRows, maxRows, readOnly, style, ref, ...props }) {
	const innerRef = React.useRef(null);
	const mergedRef = useMergedRefs(ref, innerRef);
	const clamped = minRows !== void 0 || maxRows !== void 0;
	useAutoGrowFallback(innerRef, clamped, props.value);
	const clampStyle = clamped ? {
		...minRows !== void 0 ? { minHeight: rowsToHeight(minRows) } : null,
		...maxRows !== void 0 ? { maxHeight: rowsToHeight(maxRows) } : null,
		...style
	} : style;
	return /* @__PURE__ */ jsx(TextareaControl, {
		render: /* @__PURE__ */ jsx("textarea", {}),
		"data-slot": "textarea",
		"data-readonly": readOnly ? "" : void 0,
		className: cn(textareaClassName, readOnly && "bg-[color:var(--dk-input-readonly-bg,color-mix(in_oklab,var(--muted)_40%,transparent))] dark:bg-[color:var(--dk-input-readonly-bg,color-mix(in_oklab,var(--muted)_40%,transparent))]", className),
		readOnly,
		style: clampStyle,
		ref: mergedRef,
		...props
	});
}
//#endregion
export { Textarea };
