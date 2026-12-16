"use client";
import { useProviderEditHint } from "../ui-provider.js";
import * as React from "react";
import { Fragment, jsx, jsxs } from "react/jsx-runtime";
import { AnchoredTooltip } from "@kitora/ui/tooltip";
import { isTruncated, matchesFocusVisible } from "@kitora/primitives/dom";
import { useUIDefaults } from "@kitora/ui/defaults";
//#region src/ui/edit-hint.tsx
/** What a grid's body cells read for their cut texts (`UIDefaultsProvider truncatedText`): measured on rest, no observer per row. One object, so the provider's value never changes. */
const BODY_TRUNCATED_TEXT = { measure: "rest" };
/** The attribute every editable cell's display control carries (the element the hint points at). */
const EDIT_DISPLAY_ATTR = "data-dg-edit-display";
/** The attribute on the hint's tooltip popup. */
const EDIT_HINT_ATTR = "data-dg-edit-hint";
/** How long the pointer rests on an editable cell before the hint shows, in ms (a tooltip's rest delay). */
const REST_DELAY_MS = 600;
const DISPLAY_SELECTOR = `[${EDIT_DISPLAY_ATTR}]`;
/** A grid with `cellSelection` focuses the cell, not its display button. */
const CELL_SELECTOR = "[data-dg-cell]";
/** The hint's description id for the editable cells under it; null when the hint is off. */
const EditHintIdContext = /* @__PURE__ */ React.createContext(null);
/** Gives the rows under it the grid's hint id (`useDataGridEditHint().id`). */
const EditHintIdProvider = EditHintIdContext.Provider;
/** The id an editable cell names in `aria-describedby`, or null when the grid's hint is off. */
function useEditHintId() {
	return React.useContext(EditHintIdContext);
}
/** Whether `display` holds a cut `TruncatedText`, whose own tooltip then shows instead of the hint. */
function holdsCutText(display) {
	if (display.querySelector("[data-truncated]")) return true;
	for (const text of display.querySelectorAll("[data-truncate]")) if (isTruncated(text, "inline") || isTruncated(text, "block")) return true;
	return false;
}
/** The editable display a pointer over `target` means (the display itself, or the one in the cell it is over). */
function displayAt(root, target) {
	const own = target.closest(DISPLAY_SELECTOR);
	if (own && root.contains(own)) return own;
	const cell = target.closest(CELL_SELECTOR);
	return cell && root.contains(cell) ? cell.querySelector(DISPLAY_SELECTOR) : null;
}
/** The editable display a focus on `target` means: the display button, or the display inside a focused cell. */
function displayFocused(target) {
	if (target.matches(DISPLAY_SELECTOR)) return target;
	if (target.matches(CELL_SELECTOR)) return target.querySelector(DISPLAY_SELECTOR);
	return null;
}
/**
* The edit hint in effect, as `useDataGridEditHint` takes it: the grid's `editHint`, else `DataGridUIProvider editHint`,
* else `"description"` when the app turned tooltips off (`UIDefaultsProvider iconButton={{ name: "label" }}`), else `true`.
*/
function useDataGridEditHintSetting(gridEditHint) {
	const provider = useProviderEditHint();
	const iconName = useUIDefaults("iconButton").name;
	const setting = gridEditHint ?? provider ?? (iconName === "label" ? "description" : true);
	return {
		enabled: setting !== false,
		tooltip: setting === true
	};
}
/**
* The grid's edit hint: `root` is the grid's outer element (its pointer and focus events drive the one tooltip).
* Returns the description id for the cells (null when off; give it to the rows with `EditHintIdProvider`) and the hint's two elements
* (the hidden description and the tooltip) to render inside the grid.
*/
function useDataGridEditHint({ root, enabled, tooltip = true, text }) {
	const autoId = React.useId();
	const id = enabled ? `${autoId.replace(/[^\w-]/g, "_")}-edit-hint` : null;
	const [anchor, setAnchor] = React.useState(null);
	const shows = enabled && tooltip;
	React.useEffect(() => {
		if (!root || !shows) {
			setAnchor(null);
			return;
		}
		let timer;
		let current = null;
		let pending = null;
		let by = null;
		const hide = () => {
			clearTimeout(timer);
			pending = null;
			if (current === null) return;
			current = null;
			by = null;
			setAnchor(null);
		};
		const show = (display, how) => {
			if (!display.isConnected || holdsCutText(display)) {
				hide();
				return;
			}
			current = display;
			by = how;
			setAnchor(display);
		};
		const onOver = (event) => {
			if (event.pointerType === "touch" || !(event.target instanceof Element)) return;
			const display = displayAt(root, event.target);
			if (display !== null && (display === current || display === pending)) return;
			clearTimeout(timer);
			pending = display;
			if (display === null) {
				if (by === "pointer") hide();
				return;
			}
			timer = setTimeout(() => {
				pending = null;
				show(display, "pointer");
			}, current !== null ? 0 : REST_DELAY_MS);
		};
		const onLeave = () => {
			clearTimeout(timer);
			pending = null;
			if (by === "pointer") hide();
		};
		const onFocusIn = (event) => {
			const target = event.target;
			if (!(target instanceof Element)) return;
			const display = displayFocused(target);
			if (display && matchesFocusVisible(target)) show(display, "focus");
			else if (by === "focus") hide();
		};
		const onFocusOut = () => {
			if (by === "focus") hide();
		};
		const onKey = (event) => {
			if (event.key === "Escape" || event.key === "Enter" || event.key === "F2") hide();
		};
		root.addEventListener("pointerover", onOver);
		root.addEventListener("pointerleave", onLeave);
		root.addEventListener("pointerdown", hide);
		root.addEventListener("dblclick", hide);
		root.addEventListener("focusin", onFocusIn);
		root.addEventListener("focusout", onFocusOut);
		root.addEventListener("keydown", onKey);
		root.addEventListener("scroll", hide, true);
		return () => {
			clearTimeout(timer);
			root.removeEventListener("pointerover", onOver);
			root.removeEventListener("pointerleave", onLeave);
			root.removeEventListener("pointerdown", hide);
			root.removeEventListener("dblclick", hide);
			root.removeEventListener("focusin", onFocusIn);
			root.removeEventListener("focusout", onFocusOut);
			root.removeEventListener("keydown", onKey);
			root.removeEventListener("scroll", hide, true);
			setAnchor(null);
		};
	}, [root, shows]);
	return {
		id,
		node: id ? /* @__PURE__ */ jsxs(Fragment, { children: [/* @__PURE__ */ jsx("span", {
			hidden: true,
			id,
			"data-slot": "edit-hint-description",
			children: text
		}), shows ? /* @__PURE__ */ jsx(AnchoredTooltip, {
			anchor,
			open: anchor !== null && anchor.isConnected,
			[EDIT_HINT_ATTR]: "",
			children: text
		}) : null] }) : null
	};
}
//#endregion
export { BODY_TRUNCATED_TEXT, EDIT_DISPLAY_ATTR, EDIT_HINT_ATTR, EditHintIdProvider, useDataGridEditHint, useDataGridEditHintSetting, useEditHintId };
