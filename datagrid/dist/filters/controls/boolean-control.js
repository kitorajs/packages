"use client";
import { useListNavigation } from "../../keyboard/use-list-navigation.js";
import * as React from "react";
import { cn } from "@kitora/ui/utils";
import { jsx, jsxs } from "react/jsx-runtime";
import { TruncatedText } from "@kitora/ui/truncate";
import { Check } from "lucide-react";
//#region src/filters/controls/boolean-control.tsx
/**
* Vertical-list True/False picker — same nav pattern as Select/MultiSelect
* for uniform ↑/↓ + Enter behaviour.
*
* Hotkeys: T/Y → True, F/N → False (commit immediately).
*/
function BooleanControl({ value, onChange, onCommit, trueLabel = "True", falseLabel = "False" }) {
	const options = React.useMemo(() => [{
		value: true,
		label: trueLabel
	}, {
		value: false,
		label: falseLabel
	}], [trueLabel, falseLabel]);
	const containerRef = React.useRef(null);
	const commit = (v) => {
		onChange(v);
		onCommit?.(v);
	};
	const nav = useListNavigation({
		count: options.length,
		onSelect: (i) => commit(options[i].value),
		initialIndex: value === false ? 1 : 0
	});
	React.useEffect(() => {
		containerRef.current?.focus({ preventScroll: true });
	}, []);
	const onKeyDown = (e) => {
		const k = e.key.toLowerCase();
		if (k === "t" || k === "y") {
			e.preventDefault();
			commit(true);
			return;
		}
		if (k === "n" || k === "f") {
			e.preventDefault();
			commit(false);
			return;
		}
		nav.onKeyDown(e);
	};
	return /* @__PURE__ */ jsx("div", {
		ref: containerRef,
		role: "group",
		tabIndex: -1,
		onKeyDown,
		className: "flex flex-col outline-none",
		children: options.map((opt, i) => {
			const isSelected = value === opt.value;
			const isActive = nav.activeIndex === i;
			return /* @__PURE__ */ jsxs("button", {
				type: "button",
				tabIndex: -1,
				ref: nav.getItemRef(i),
				onMouseMove: () => nav.setActiveIndex(i),
				onClick: () => commit(opt.value),
				className: cn("flex h-7 w-full items-center gap-1.5 rounded-sm px-2 text-start text-xs outline-none hover:bg-accent", isActive && "bg-accent", isSelected && !isActive && "bg-accent/50"),
				children: [/* @__PURE__ */ jsx(TruncatedText, {
					className: "flex-1",
					side: "inline-end",
					children: opt.label
				}), isSelected && /* @__PURE__ */ jsx(Check, { className: "size-2.5" })]
			}, String(opt.value));
		})
	});
}
//#endregion
export { BooleanControl };
