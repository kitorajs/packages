"use client";
import { COLOR_FORMATS, clamp, formatHex, hslaToHsva, hsvaToHsla, hsvaToRgba, parseColor, rgbaToHsva } from "../core/color.js";
import { usePickersMessages } from "./messages.js";
import { useId, useState } from "react";
import { cn } from "@kitora/ui/utils";
import { jsx, jsxs } from "react/jsx-runtime";
import { Input } from "@kitora/ui/input";
//#region src/ui/color-inputs.tsx
const PERCENT = 100;
const MAX_CHANNEL = 255;
const MAX_HUE = 360;
const INPUT = "h-7 px-1.5 text-[13px] tabular-nums md:text-[13px]";
/** A text box that edits a local draft and commits it on blur/Enter; invalid drafts and Escape revert. */
function DraftInput({ value, onCommit, label, id, disabled, className, inputMode = "numeric" }) {
	const [draft, setDraft] = useState(null);
	const commit = () => {
		if (draft !== null && draft !== value) onCommit(draft.trim());
		setDraft(null);
	};
	const onKeyDown = (e) => {
		if (e.key === "Enter") {
			e.preventDefault();
			commit();
		} else if (e.key === "Escape" && draft !== null) {
			e.stopPropagation();
			setDraft(null);
		}
	};
	return /* @__PURE__ */ jsx(Input, {
		id,
		"aria-label": label,
		value: draft ?? value,
		inputMode,
		spellCheck: false,
		autoComplete: "off",
		disabled,
		onChange: (e) => setDraft(e.currentTarget.value),
		onBlur: commit,
		onKeyDown,
		className: cn(INPUT, className)
	});
}
/** Parses a whole-number-ish channel; null when it is not a number. */
function parseChannel(text) {
	const n = Number(text.replace(/[%°]$/, ""));
	return text !== "" && Number.isFinite(n) ? n : null;
}
/** RGB → HSV that keeps the previous hue when the result is a grey or black (RGB has no hue there). */
function fromRgb(rgba, prev) {
	const next = rgbaToHsva(rgba);
	return next.s === 0 || next.v === 0 ? {
		...next,
		h: prev.h
	} : next;
}
/** Format switch plus per-channel inputs for typing an exact colour; commits on blur/Enter, invalid entries revert. */
function ColorInputs({ value, onChange, alpha = true, formats = COLOR_FORMATS, format, defaultFormat, onFormatChange, disabled, className }) {
	const msg = usePickersMessages();
	const idBase = useId();
	const fieldId = (key) => `${idBase}-${key}`;
	const [own, setOwn] = useState(defaultFormat ?? formats[0] ?? "hex");
	const current = format ?? own;
	const setFormat = (f) => {
		setOwn(f);
		onFormatChange?.(f);
	};
	const rgba = hsvaToRgba(value);
	const hsla = hsvaToHsla(value);
	const channels = current === "rgb" ? [
		{
			key: "r",
			label: msg.red,
			max: MAX_CHANNEL,
			value: rgba.r,
			apply: (n) => fromRgb({
				...rgba,
				r: n
			}, value)
		},
		{
			key: "g",
			label: msg.green,
			max: MAX_CHANNEL,
			value: rgba.g,
			apply: (n) => fromRgb({
				...rgba,
				g: n
			}, value)
		},
		{
			key: "b",
			label: msg.blue,
			max: MAX_CHANNEL,
			value: rgba.b,
			apply: (n) => fromRgb({
				...rgba,
				b: n
			}, value)
		}
	] : current === "hsl" ? [
		{
			key: "h",
			label: msg.hue,
			max: MAX_HUE,
			value: hsla.h,
			apply: (n) => hslaToHsva({
				...hsla,
				h: n % MAX_HUE
			})
		},
		{
			key: "s",
			label: msg.saturation,
			max: PERCENT,
			value: hsla.s,
			apply: (n) => hslaToHsva({
				...hsla,
				s: n
			})
		},
		{
			key: "l",
			label: msg.lightness,
			max: PERCENT,
			value: hsla.l,
			apply: (n) => hslaToHsva({
				...hsla,
				l: n
			})
		}
	] : [];
	const commitHex = (text) => {
		const digits = text.replace(/^#/, "");
		const parsed = parseColor(`#${digits}`);
		if (!parsed) return;
		const keepsAlpha = digits.length === 3 || digits.length === 6;
		onChange(fromRgb({
			...parsed,
			a: keepsAlpha ? value.a : parsed.a
		}, value));
	};
	return /* @__PURE__ */ jsxs("div", {
		className: cn("flex flex-col gap-1.5 text-[13px]", className),
		children: [formats.length > 1 ? /* @__PURE__ */ jsx("div", {
			role: "group",
			"aria-label": msg.colourFormat,
			className: "inline-flex h-6 w-fit items-center rounded-md bg-muted p-0.5",
			children: formats.map((f) => /* @__PURE__ */ jsx("button", {
				type: "button",
				"aria-pressed": f === current,
				disabled,
				onClick: () => setFormat(f),
				className: cn("h-5 rounded-sm px-2 text-[11px] font-medium uppercase tracking-wide outline-none focus-visible:ring-2 focus-visible:ring-ring", f === current ? "bg-background text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"),
				children: f
			}, f))
		}) : null, /* @__PURE__ */ jsxs("div", {
			className: "flex items-end gap-1",
			children: [current === "hex" ? /* @__PURE__ */ jsxs("label", {
				htmlFor: fieldId("hex"),
				className: "flex min-w-0 flex-1 flex-col gap-0.5",
				children: [/* @__PURE__ */ jsx("span", {
					className: "text-[11px] text-muted-foreground",
					children: "Hex"
				}), /* @__PURE__ */ jsx(DraftInput, {
					id: fieldId("hex"),
					label: msg.hex,
					inputMode: "text",
					value: formatHex({
						...rgba,
						a: 1
					}).slice(1),
					onCommit: commitHex,
					disabled,
					className: "font-mono"
				})]
			}) : channels.map((c) => /* @__PURE__ */ jsxs("label", {
				htmlFor: fieldId(c.key),
				className: "flex min-w-0 flex-1 flex-col gap-0.5",
				children: [/* @__PURE__ */ jsx("span", {
					className: "text-[11px] text-muted-foreground",
					"aria-hidden": true,
					children: c.key.toUpperCase()
				}), /* @__PURE__ */ jsx(DraftInput, {
					id: fieldId(c.key),
					label: c.label,
					value: String(Math.round(c.value)),
					disabled,
					onCommit: (text) => {
						const n = parseChannel(text);
						if (n !== null) onChange(c.apply(clamp(n, 0, c.max)));
					}
				})]
			}, c.key)), alpha ? /* @__PURE__ */ jsxs("label", {
				htmlFor: fieldId("alpha"),
				className: "flex w-14 shrink-0 flex-col gap-0.5",
				children: [/* @__PURE__ */ jsx("span", {
					className: "text-[11px] text-muted-foreground",
					"aria-hidden": true,
					children: "A%"
				}), /* @__PURE__ */ jsx(DraftInput, {
					id: fieldId("alpha"),
					label: msg.opacityPercent,
					value: String(Math.round(value.a * PERCENT)),
					disabled,
					onCommit: (text) => {
						const n = parseChannel(text);
						if (n !== null) onChange({
							...value,
							a: clamp(n, 0, PERCENT) / PERCENT
						});
					}
				})]
			}) : null]
		})]
	});
}
//#endregion
export { ColorInputs };
