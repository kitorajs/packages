"use client";
import { Portal, portalAttributes } from "../portal.js";
import { KeepMountedContext } from "./positioner.js";
import "react";
import { jsx } from "react/jsx-runtime";
//#region src/react/popup/portal.tsx
function PopupPortalImpl({ root, props, preserveTabOrder }) {
	const { keepMounted = false, container, children, preserveTabOrder: _own, ...rest } = props;
	const attributes = portalAttributes(rest);
	if (!root.mounted && !keepMounted) return null;
	return /* @__PURE__ */ jsx(KeepMountedContext.Provider, {
		value: keepMounted,
		children: /* @__PURE__ */ jsx(Portal, {
			container,
			preserveTabOrder,
			attributes,
			children
		})
	});
}
//#endregion
export { PopupPortalImpl };
