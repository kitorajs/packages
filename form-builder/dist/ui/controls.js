"use client";
import { useId, useRef } from "react";
import { Fragment, jsx, jsxs } from "react/jsx-runtime";
import { cn } from "@kitora/ui/utils";
import { Textarea } from "@kitora/ui/textarea";
import { Select } from "@kitora/collections/ui";
import { Checkbox } from "@kitora/ui/checkbox";
import { Input } from "@kitora/ui/input";
import { ToggleGroup, ToggleGroupItem } from "@kitora/ui/toggle-group";
//#region src/ui/controls.tsx
function PanelSection({ title, children, action }) {
	return /* @__PURE__ */ jsxs("section", {
		className: "border-b px-3 py-2.5 last:border-b-0",
		"aria-label": title,
		children: [/* @__PURE__ */ jsxs("div", {
			className: "mb-1.5 flex h-5 items-center justify-between",
			children: [/* @__PURE__ */ jsx("h3", {
				className: "text-[11px] font-medium tracking-wide text-muted-foreground uppercase",
				children: title
			}), action]
		}), /* @__PURE__ */ jsx("div", {
			className: "flex flex-col gap-2",
			children
		})]
	});
}
/** A label above a control; `id` ties them together. */
function Row({ label, children, hint, id }) {
	return /* @__PURE__ */ jsxs("div", {
		className: "flex flex-col gap-1",
		children: [
			/* @__PURE__ */ jsx("label", {
				htmlFor: id,
				className: "text-[12px] text-muted-foreground",
				children: label
			}),
			children,
			hint ? /* @__PURE__ */ jsx("p", {
				className: "text-[11px] text-muted-foreground",
				children: hint
			}) : null
		]
	});
}
/** The ui kit's Input / Textarea at the panel's compact density (h-7, 13px). */
const INPUT = "h-7 rounded-md px-2 text-[13px] md:text-[13px] focus-visible:ring-2";
function TextInput({ label, value, onChange, placeholder, mono, invalid, hint, type = "text" }) {
	const id = useId();
	return /* @__PURE__ */ jsx(Row, {
		label,
		id,
		hint,
		children: /* @__PURE__ */ jsx(Input, {
			id,
			type,
			value,
			placeholder,
			"aria-invalid": invalid || void 0,
			onChange: (e) => onChange(e.target.value),
			className: cn(INPUT, mono && "font-mono text-[12px]", type === "number" && "tabular-nums")
		})
	});
}
/** A bare input (no label row), for table-like editors that label by column. */
function BareInput({ value, onChange, label, placeholder, mono, type = "text", className }) {
	return /* @__PURE__ */ jsx(Input, {
		"aria-label": label,
		type,
		value,
		placeholder,
		onChange: (e) => onChange(e.target.value),
		className: cn(INPUT, mono && "font-mono text-[12px]", type === "number" && "tabular-nums", className)
	});
}
function TextArea({ label, value, onChange, rows = 2 }) {
	const id = useId();
	return /* @__PURE__ */ jsx(Row, {
		label,
		id,
		children: /* @__PURE__ */ jsx(Textarea, {
			id,
			rows,
			value,
			onChange: (e) => onChange(e.target.value),
			className: cn(INPUT, "min-h-0 h-auto resize-y py-1 leading-snug field-sizing-fixed")
		})
	});
}
/** Keys that move focus inside a Segmented; the option they land on becomes the value (APG radio group: selection follows focus). */
const SEGMENT_NAV_KEYS = /* @__PURE__ */ new Set([
	"ArrowLeft",
	"ArrowRight",
	"ArrowUp",
	"ArrowDown",
	"Home",
	"End"
]);
/**
* A one-of-few choice as a row of buttons (radio semantics), composed on `@kitora/ui`'s
* ToggleGroup: Base UI moves focus (arrows, looping, Home, End); the group is `role="radiogroup"`
* and each item `role="radio"` with `aria-checked` (never `aria-pressed`). A keyboard move selects
* the option it lands on; the same value again is not an edit (no empty undo step).
*/
function Segmented({ label, value, options, onChange }) {
	const keyboardMove = useRef(false);
	const pick = (next) => {
		if (next !== void 0 && next !== value) onChange(next);
	};
	return /* @__PURE__ */ jsx(ToggleGroup, {
		role: "radiogroup",
		"aria-label": label,
		value: [value],
		onValueChange: (next) => pick(options.find((o) => next.includes(o.value))?.value),
		onKeyDownCapture: (e) => {
			keyboardMove.current = SEGMENT_NAV_KEYS.has(e.key);
		},
		className: "inline-flex h-7 w-full items-center rounded-md border bg-muted/50 p-0.5",
		children: options.map((o) => /* @__PURE__ */ jsx(ToggleGroupItem, {
			value: o.value,
			render: ({ "aria-pressed": _pressed, ...props }) => /* @__PURE__ */ jsx("button", {
				...props,
				type: "button",
				role: "radio",
				"aria-checked": value === o.value
			}),
			onFocus: () => {
				if (!keyboardMove.current) return;
				keyboardMove.current = false;
				pick(o.value);
			},
			className: cn("h-full min-w-0 flex-1 rounded! border-0 bg-transparent px-2 text-[12px] font-normal text-muted-foreground hover:bg-transparent focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none", value === o.value && "bg-background! font-medium text-foreground shadow-xs"),
			children: o.label
		}, o.value))
	});
}
/** A menu select over string values. */
function MenuSelect({ label, value, options, onChange, placeholder, hideLabel }) {
	const id = useId();
	const control = /* @__PURE__ */ jsx(Select.Root, {
		id,
		items: options.map((o) => ({
			id: o.value,
			label: o.label
		})),
		value: value === "" ? null : value,
		onChange: (v) => onChange(v ?? ""),
		placeholder: placeholder ?? "Choose…",
		"aria-label": label,
		children: ({ rows }) => /* @__PURE__ */ jsxs(Fragment, { children: [/* @__PURE__ */ jsxs(Select.Trigger, {
			className: "h-7 w-full min-w-0 text-[13px]",
			children: [/* @__PURE__ */ jsx(Select.Value, {}), /* @__PURE__ */ jsx(Select.Icon, {})]
		}), /* @__PURE__ */ jsx(Select.Popup, { children: /* @__PURE__ */ jsx(Select.Options, { rows }) })] })
	});
	if (hideLabel) return control;
	return /* @__PURE__ */ jsx(Row, {
		label,
		id,
		children: control
	});
}
/** A checkbox with its label on the right. */
function Check({ label, checked, onChange }) {
	return /* @__PURE__ */ jsxs("label", {
		className: "flex h-6 cursor-pointer items-center gap-2 text-[13px]",
		children: [/* @__PURE__ */ jsx(Checkbox, {
			checked,
			onCheckedChange: (v) => onChange(v === true),
			className: "size-3.5"
		}), label]
	});
}
//#endregion
export { BareInput, Check, MenuSelect, PanelSection, Row, Segmented, TextArea, TextInput };
