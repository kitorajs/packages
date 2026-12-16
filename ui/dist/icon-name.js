"use client";
import { useUIDefaults } from "./defaults.js";
import { mergeProps } from "@kitora/primitives/react";
import * as React from "react";
//#region src/icon-name.ts
/** Kitora's tooltip around the control, loaded on first use. */
const NameTooltip = /* @__PURE__ */ React.lazy(() => import("./icon-name-tooltip.js"));
/**
* Shows an icon-only control's name the app's way (`UIDefaultsProvider iconButton.name`): the browser's `title` (the
* default), Kitora's `Tooltip` on hover and keyboard focus, or nothing. For a kit's own icon button that is not an
* `IconButton`; the child keeps its own `aria-label`.
*/
function IconName({ label, side, display, hint = false, children, ...passed }) {
	const d = useUIDefaults("iconButton");
	const how = display ?? d.name ?? "title";
	const own = children.props;
	const named = hint || own["aria-label"] !== void 0 || own["aria-labelledby"] !== void 0 || typeof label !== "string" || label === "" ? {} : { "aria-label": label };
	const merged = Object.keys(passed).length === 0 ? named : {
		...mergeProps(passed, children.props),
		...named
	};
	if (how === "none" || label === void 0 || label === null || label === false || label === "") return Object.keys(merged).length === 0 ? children : React.cloneElement(children, merged);
	if (how === "title") return React.cloneElement(children, {
		...merged,
		title: typeof label === "string" ? label : void 0
	});
	const trigger = Object.keys(merged).length === 0 ? children : React.cloneElement(children, merged);
	return React.createElement(React.Suspense, { fallback: trigger }, React.createElement(NameTooltip, {
		trigger,
		label,
		side: side ?? d.tooltipSide ?? "top"
	}));
}
//#endregion
export { IconName };
