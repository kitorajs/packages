"use client";
import { useUIDefaults } from "./defaults.js";
import { hideHoverTipFor, shownHoverTip, useHoverTipKind } from "./hover-tip.js";
import { IconNameShownContext } from "./icon-name-context.js";
import { mergeProps } from "@kitora/primitives/react";
import * as React from "react";
//#region src/icon-name.ts
/** Whether a display shows no name of the library's own (`"label"` or `"none"`). */
function isLabelOnly(display) {
	return display === "label" || display === "none";
}
/** The display an icon name uses when nothing chooses one. */
const DEFAULT_ICON_NAME_DISPLAY = "tooltip";
/** The tooltip shown beside a control, loaded the first time a name shows. */
const NameTip = /* @__PURE__ */ React.lazy(() => import("./icon-name-tooltip.js"));
const NAME_ATTR = "data-icon-name";
const owners = /* @__PURE__ */ new Map();
const NAMES = {
	find(target, cause) {
		if (cause === "focus") return target instanceof HTMLElement && target.hasAttribute(NAME_ATTR) ? target : null;
		return target.closest(`[${NAME_ATTR}]`);
	},
	show(control) {
		const owner = owners.get(control.getAttribute(NAME_ATTR) ?? "");
		if (!owner) return false;
		owner.current(control);
		return true;
	},
	hide(control) {
		owners.get(control.getAttribute(NAME_ATTR) ?? "")?.current(null);
	}
};
/**
* A name in Kitora's tooltip for one control: the attribute to put on it, and the tooltip to render beside it (null
* until the pointer rests on the control or it gets keyboard focus). `enabled` false registers nothing. For a kit part
* that draws its own icon control (`IconName` and `IconButton` are built on it).
*/
function useNameTooltip(label, side, enabled = true) {
	const id = React.useId();
	const [anchor, setAnchor] = React.useState(null);
	useHoverTipKind(NAMES, enabled);
	React.useEffect(() => {
		if (!enabled) return void 0;
		owners.set(id, { current: setAnchor });
		return () => {
			const shown = shownHoverTip();
			if (shown?.getAttribute(NAME_ATTR) === id) hideHoverTipFor(shown);
			owners.delete(id);
		};
	}, [id, enabled]);
	if (!enabled) return {
		attributes: null,
		tooltip: null
	};
	return {
		attributes: { [NAME_ATTR]: id },
		tooltip: anchor ? React.createElement(React.Suspense, { fallback: null }, React.createElement(NameTip, {
			anchor,
			label,
			side
		})) : null
	};
}
/**
* Shows an icon-only control's name the app's way (`UIDefaultsProvider iconButton.name`): Kitora's `Tooltip` on hover
* and keyboard focus (the default, loaded on first use), the browser's `title`, or nothing visible (`"label"`). For a kit's own icon button
* that is not an `IconButton`; the child keeps its own `aria-label`.
*/
function IconName({ label, side, display, hint = false, children, ...passed }) {
	const d = useUIDefaults("iconButton");
	const shown = React.useContext(IconNameShownContext);
	const how = display ?? (shown ? "label" : d.name ?? "tooltip");
	const own = children.props;
	const named = hint || own["aria-label"] !== void 0 || own["aria-labelledby"] !== void 0 || typeof label !== "string" || label === "" ? {} : { "aria-label": label };
	const merged = Object.keys(passed).length === 0 ? named : {
		...mergeProps(passed, children.props),
		...named
	};
	const empty = label === void 0 || label === null || label === false || label === "";
	const tip = useNameTooltip(label, side ?? d.tooltipSide ?? "top", how === "tooltip" && !empty);
	if (isLabelOnly(how) || empty) return Object.keys(merged).length === 0 ? children : React.cloneElement(children, merged);
	if (how === "title") return React.cloneElement(children, {
		...merged,
		title: typeof label === "string" ? label : void 0
	});
	return React.createElement(React.Fragment, null, React.cloneElement(children, {
		...merged,
		...tip.attributes
	}), tip.tooltip);
}
//#endregion
export { DEFAULT_ICON_NAME_DISPLAY, IconName, IconNameShownContext, isLabelOnly, useNameTooltip };
