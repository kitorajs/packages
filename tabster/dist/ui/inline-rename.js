"use client";
import * as React from "react";
import { cn } from "@kitora/ui/utils";
import { jsx } from "react/jsx-runtime";
//#region src/ui/inline-rename.tsx
/**
* Inline-rename input. Renders an autofocused text input that commits
* on Enter / blur and cancels on Escape. Used by the outliner row and
* anywhere else a "double-click → rename" pattern fits.
*/
/** An autofocused rename input that commits on Enter or blur and cancels on Escape; used by the outliner rows. */
function TabsterInlineRename({ initial, onCommit, onCancel, className, selectOnMount = true, label }) {
	const [value, setValue] = React.useState(initial);
	const ref = React.useRef(null);
	React.useEffect(() => {
		ref.current?.focus();
		if (selectOnMount) ref.current?.select();
	}, [selectOnMount]);
	return /* @__PURE__ */ jsx("input", {
		ref,
		"aria-label": label ?? (initial.trim() ? `Rename ${initial}` : "Rename"),
		value,
		onChange: (e) => setValue(e.target.value),
		onClick: (e) => e.stopPropagation(),
		onBlur: () => onCommit(value),
		onKeyDown: (e) => {
			if (e.key === "Enter") {
				e.preventDefault();
				onCommit(value);
			} else if (e.key === "Escape") {
				e.preventDefault();
				onCancel();
			}
		},
		className: cn("flex-1 rounded bg-transparent px-1 text-[12px] outline-none ring-1 ring-primary/40", className)
	});
}
//#endregion
export { TabsterInlineRename };
