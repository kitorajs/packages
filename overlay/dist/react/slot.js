"use client";
import { cloneElement } from "react";
import { jsx } from "react/jsx-runtime";
//#region src/react/slot.tsx
function assignRef(ref, value) {
	if (typeof ref === "function") ref(value);
	else if (ref) ref.current = value;
}
function renderSlot(render, own) {
	if (!render) return /* @__PURE__ */ jsx("button", {
		type: "button",
		...own.attrs,
		onClick: own.onClick,
		ref: own.ref,
		children: own.children
	});
	const theirs = render.props;
	return cloneElement(render, {
		...own.attrs,
		onClick: (event) => {
			theirs.onClick?.(event);
			if (!event.defaultPrevented) own.onClick(event);
		},
		ref: (el) => {
			assignRef(theirs.ref, el);
			own.ref?.(el);
		},
		children: own.children ?? theirs.children
	});
}
//#endregion
export { renderSlot };
