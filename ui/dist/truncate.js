"use client";
import { cn } from "./utils.js";
import { useUIDefaults } from "./defaults.js";
import { hideHoverTipFor, retainHoverTipKind } from "./hover-tip.js";
import { mergeProps, useTruncated } from "@kitora/primitives/react";
import * as React from "react";
import { Fragment, jsx, jsxs } from "react/jsx-runtime";
import { isTruncated } from "@kitora/primitives/dom";
//#region src/truncate.tsx
/** Kitora's tooltip anchored beside the text, loaded the first time a cut text shows one. */
const TextTip = /* @__PURE__ */ React.lazy(() => import("./icon-name-tooltip.js"));
/** The "show all" button and its bubble (`reveal="popover"`), loaded the first time a cut text draws one. */
const RevealButton = /* @__PURE__ */ React.lazy(() => import("./truncate-reveal.js"));
/** Literal class per line count, so Tailwind sees each class whole. */
const CLAMP_CLASS = {
	1: "truncate",
	2: "line-clamp-2",
	3: "line-clamp-3",
	4: "line-clamp-4",
	5: "line-clamp-5",
	6: "line-clamp-6"
};
/**
* The controls whose keyboard focus (or pointer rest) opens the tooltip of a cut text inside them. A roving item (a tree
* row, an option, a menu item) has `tabindex="-1"` until it is current and is still focused by the arrow keys, so any
* `tabindex` counts.
*/
const TRUNCATED_TEXT_FOCUS_HOST = "a[href],button,summary,[tabindex],[role=\"treeitem\"],[role=\"option\"],[role=\"menuitem\"],[role=\"menuitemcheckbox\"],[role=\"menuitemradio\"],[role=\"tab\"],[role=\"columnheader\"],[role=\"gridcell\"]";
/** Focusable containers that are not one control (a menu, a list box, a dialog): focus on them does not open the tooltip. */
const CONTAINER_ROLES = "[role=\"menu\"],[role=\"listbox\"],[role=\"dialog\"],[role=\"alertdialog\"],[role=\"tree\"],[role=\"grid\"],[role=\"treegrid\"],[role=\"tablist\"],[role=\"tooltip\"]";
/** Marks a text drawn by `TruncatedText` (its value is the measure); a `render` element cannot override it. */
const TEXT_ATTR = "data-truncate";
const TEXT_SELECTOR = `[${TEXT_ATTR}]`;
/** Marks the element a `host` selector named, so the pointer resting on it finds the text inside. */
const HOST_ATTR = "data-truncate-host";
/**
* Put on an element that shows the whole text of the cut texts inside it itself (a data grid's editable cell shows the
* text and its edit hint in one bubble): those texts show no tooltip of their own. The owner reads them with
* {@link readTruncatedText}.
*/
const TRUNCATED_TEXT_OWNER_ATTR = "data-truncate-owner";
/**
* Controls a "show all" button cannot sit inside (`reveal="popover"`): their children are presentational or a nested
* control is invalid. A grid cell, a column header or a plain focusable container is not one of them.
*/
const NO_NESTED_CONTROL = "a[href],button,summary,label,[role=\"button\"],[role=\"link\"],[role=\"option\"],[role=\"menuitem\"],[role=\"menuitemcheckbox\"],[role=\"menuitemradio\"],[role=\"tab\"],[role=\"treeitem\"],[role=\"combobox\"],[role=\"switch\"],[role=\"checkbox\"],[role=\"radio\"]";
/** The default words of the "show all" button. */
const REVEAL_LABEL = "Show full text";
const entries = /* @__PURE__ */ new WeakMap();
const axisOf = (lines) => lines > 1 ? "block" : "inline";
/** Whether `text` is cut: an observed text's last reading, a rest text measured now (and marked). */
function cutNow(text, entry) {
	if (entry.measure === "observe") return text.hasAttribute("data-truncated");
	const cut = isTruncated(text, axisOf(entry.lines));
	if (cut !== text.hasAttribute("data-truncated")) {
		text.toggleAttribute("data-truncated", cut);
		entry.notify?.(cut);
		entry.cut?.(cut);
	}
	return cut;
}
/** Whether `text` shows its own tooltip: `reveal` is `"tooltip"` and no owner around it shows the text itself. */
function tipsItself(text) {
	return entries.get(text)?.current.reveal === "tooltip" && text.closest(`[data-truncate-owner]`) === null;
}
/** The first text inside `root` (that shows its own tooltip, unless `any`) that is cut, else the first such one. */
function textIn(root, any = false) {
	let first = null;
	for (const text of root.querySelectorAll(TEXT_SELECTOR)) {
		const entry = entries.get(text)?.current;
		if (!entry || !any && !tipsItself(text)) continue;
		if (cutNow(text, entry)) return text;
		first ??= text;
	}
	return first;
}
/**
* The cut text in `root` (or `root` itself), measured now, with what its tooltip would show and how its rest is
* reached; null when `root` holds no `TruncatedText` that is cut. For a part that shows the whole text in a bubble of
* its own (with {@link TRUNCATED_TEXT_OWNER_ATTR} on `root`).
*/
function readTruncatedText(root) {
	const text = root.matches(TEXT_SELECTOR) ? root : textIn(root, true);
	const entry = text ? entries.get(text)?.current : void 0;
	if (!text || !entry || !cutNow(text, entry)) return null;
	return {
		element: text,
		content: entry.label,
		reveal: entry.reveal
	};
}
/** Cut texts as a hover-tip kind: the text itself, or the one in the control (a cell, a row) pointed at or focused. */
const TEXTS = {
	find(target, cause) {
		const text = target.closest(TEXT_SELECTOR);
		if (text) return tipsItself(text) ? text : null;
		if (cause === "focus") return target.matches(CONTAINER_ROLES) ? null : textIn(target);
		const control = target.closest(`[${HOST_ATTR}],${TRUNCATED_TEXT_FOCUS_HOST}`);
		return control && !control.matches(CONTAINER_ROLES) ? textIn(control) : null;
	},
	show(text) {
		const entry = entries.get(text)?.current;
		if (!entry || !tipsItself(text) || !cutNow(text, entry)) return false;
		entry.show(text);
		return true;
	},
	hide(text) {
		entries.get(text)?.current.show(null);
	}
};
const loose = /* @__PURE__ */ new Set();
let looseScheduled = false;
let looseResize = null;
function measureLoose() {
	looseScheduled = false;
	for (const text of loose) {
		const entry = entries.get(text)?.current;
		if (!entry || !text.isConnected) continue;
		const cut = isTruncated(text, axisOf(entry.lines));
		if (cut !== text.hasAttribute("data-truncated")) {
			entry.notify?.(cut);
			entry.cut?.(cut);
		}
		text.toggleAttribute("data-truncated", cut);
		if (cut && entry.reveal === "tooltip") text.tabIndex = 0;
		else text.removeAttribute("tabindex");
	}
}
function scheduleLoose() {
	if (looseScheduled) return;
	looseScheduled = true;
	const idle = globalThis.requestIdleCallback;
	if (idle) idle(measureLoose, { timeout: 500 });
	else setTimeout(measureLoose, 50);
}
function addLoose(text) {
	loose.add(text);
	if (looseResize === null && typeof window !== "undefined") {
		looseResize = scheduleLoose;
		window.addEventListener("resize", looseResize);
	}
	scheduleLoose();
	return () => {
		loose.delete(text);
		if (loose.size === 0 && looseResize !== null) {
			window.removeEventListener("resize", looseResize);
			looseResize = null;
		}
	};
}
/** Sets `ref` to `node`. */
function assignRef(ref, node) {
	if (typeof ref === "function") ref(node);
	else if (ref) ref.current = node;
}
/** The control around `text` that opens its tooltip: `hostSelector`'s match, else the nearest control that is not a container. */
function hostOf(text, hostSelector) {
	const control = text.parentElement?.closest(hostSelector ?? "a[href],button,summary,[tabindex],[role=\"treeitem\"],[role=\"option\"],[role=\"menuitem\"],[role=\"menuitemcheckbox\"],[role=\"menuitemradio\"],[role=\"tab\"],[role=\"columnheader\"],[role=\"gridcell\"]") ?? null;
	return control && (hostSelector !== void 0 || !control.matches(CONTAINER_ROLES)) ? control : null;
}
/** Whether a "show all" button fits beside `text`: it sits inside no control (a grid cell or a column header is fine). */
function revealFits(text) {
	return text.parentElement?.closest(NO_NESTED_CONTROL) == null;
}
/** The "show all" button after a cut text (`reveal="popover"`), loaded the first time one is drawn. */
function RevealAt({ show, label, content, side, align, tooltipClassName }) {
	if (!show) return null;
	return /* @__PURE__ */ jsx(React.Suspense, {
		fallback: null,
		children: /* @__PURE__ */ jsx(RevealButton, {
			label,
			side,
			align,
			className: tooltipClassName,
			children: content
		})
	});
}
/** The way the rest of a text is reached: `tooltip={false}` is `"none"`, then the prop, the provider, `"tooltip"`. */
function revealOf(props, d) {
	if (props.tooltip === false) return "none";
	return props.reveal ?? d.reveal ?? "tooltip";
}
/** The tooltip beside the text that shows one (mounted only then). */
function TextTipAt({ anchor, label, side, align, tooltipClassName }) {
	if (!anchor) return null;
	return /* @__PURE__ */ jsx(React.Suspense, {
		fallback: null,
		children: /* @__PURE__ */ jsx(TextTip, {
			anchor,
			label,
			side,
			align,
			className: cn("max-w-[min(32rem,calc(100vw-1rem))] [overflow-wrap:anywhere] whitespace-normal", tooltipClassName)
		})
	});
}
/** Draws the text element with `props`, through `render` when given. */
function draw(render, props, ref, children) {
	if (typeof render === "function") return render({
		...props,
		ref,
		children
	});
	if (render) return React.cloneElement(render, {
		...mergeProps(props, render.props),
		[TEXT_ATTR]: props[TEXT_ATTR],
		ref
	}, children);
	return /* @__PURE__ */ jsx("span", {
		...props,
		ref,
		children
	});
}
/**
* Text cut to one line (or clamped to `lines`) that shows its whole content in Kitora's tooltip on pointer rest and on
* keyboard focus, only while part of it is hidden. Carries `data-truncated` while it is cut.
*/
function TruncatedText(props) {
	const d = useUIDefaults("truncatedText");
	const own = props;
	const how = {
		reveal: revealOf(own, d),
		revealLabel: props.revealLabel ?? d.revealLabel ?? REVEAL_LABEL
	};
	return (props.measure ?? d.measure ?? "observe") === "rest" ? /* @__PURE__ */ jsx(RestText, {
		...own,
		...how
	}) : /* @__PURE__ */ jsx(ObservedText, {
		...own,
		...how
	});
}
/**
* The rest way: no observer and no effect, for the rows of a long list. One state (the tooltip's anchor) and a ref
* callback that registers the text, finds its control and, for a text in none, adds it to the idle measure.
*/
function RestText({ children, lines = 1, tooltip: _tooltip, reveal, revealLabel, content, side = "top", align = "start", focusable = "auto", host: hostSelector, measure: _measure, onTruncatedChange, tooltipClassName, render, className, ref: refProp, ...rest }) {
	const [anchor, setAnchor] = React.useState(null);
	const [revealed, setRevealed] = React.useState(false);
	const fits = React.useRef(false);
	const entry = React.useRef(null);
	const label = content ?? children;
	entry.current = {
		measure: "rest",
		lines,
		reveal,
		label,
		show: setAnchor,
		notify: onTruncatedChange,
		cut: reveal === "popover" ? (cut) => setRevealed(cut && fits.current) : void 0
	};
	const outer = React.useRef(refProp);
	outer.current = refProp;
	const ref = React.useCallback((node) => {
		if (!node) return void 0;
		entries.set(node, entry);
		assignRef(outer.current, node);
		const release = retainHoverTipKind(TEXTS);
		const found = hostOf(node, hostSelector);
		if (hostSelector !== void 0) found?.setAttribute(HOST_ATTR, "");
		fits.current = reveal === "popover" && revealFits(node);
		const dropLoose = (reveal === "tooltip" ? !found && focusable !== false : fits.current) ? addLoose(node) : void 0;
		return () => {
			entries.delete(node);
			assignRef(outer.current, null);
			if (hostSelector !== void 0) found?.removeAttribute(HOST_ATTR);
			dropLoose?.();
			hideHoverTipFor(node);
			release();
		};
	}, [
		hostSelector,
		focusable,
		reveal
	]);
	const props = {
		"data-slot": "truncated-text",
		...rest,
		[TEXT_ATTR]: "rest",
		className: cn(CLAMP_CLASS[lines], "min-w-0", focusable !== false && reveal === "tooltip" && "rounded-[2px] outline-none focus-visible:ring-2 focus-visible:ring-ring/50", className)
	};
	return /* @__PURE__ */ jsxs(Fragment, { children: [
		draw(render, props, ref, children),
		/* @__PURE__ */ jsx(TextTipAt, {
			anchor,
			label,
			side,
			align,
			tooltipClassName
		}),
		/* @__PURE__ */ jsx(RevealAt, {
			show: reveal === "popover" && revealed,
			label: revealLabel,
			content: label,
			side,
			align,
			tooltipClassName
		})
	] });
}
/** The observe way: the text keeps itself measured (`useTruncated`), so its state and its own tab stop are always current. */
function ObservedText({ children, lines = 1, tooltip: _tooltip, reveal, revealLabel, content, side = "top", align = "start", focusable = "auto", host: hostSelector, measure: _measure, onTruncatedChange, tooltipClassName, render, className, ref: refProp, ...rest }) {
	const observed = useTruncated({ axis: axisOf(lines) });
	const [anchor, setAnchor] = React.useState(null);
	const [hasHost, setHasHost] = React.useState(true);
	const [fits, setFits] = React.useState(false);
	const entry = React.useRef(null);
	const label = content ?? children;
	entry.current = {
		measure: "observe",
		lines,
		reveal,
		label,
		show: setAnchor,
		notify: onTruncatedChange
	};
	const outer = React.useRef(refProp);
	outer.current = refProp;
	const observedRef = observed.ref;
	const ref = React.useCallback((node) => {
		observedRef(node);
		if (!node) return void 0;
		entries.set(node, entry);
		assignRef(outer.current, node);
		const release = retainHoverTipKind(TEXTS);
		const found = hostOf(node, hostSelector);
		setHasHost(found !== null);
		setFits(revealFits(node));
		if (hostSelector !== void 0) found?.setAttribute(HOST_ATTR, "");
		return () => {
			observedRef(null);
			entries.delete(node);
			assignRef(outer.current, null);
			if (hostSelector !== void 0) found?.removeAttribute(HOST_ATTR);
			hideHoverTipFor(node);
			release();
		};
	}, [observedRef, hostSelector]);
	const truncated = observed.truncated;
	const notify = React.useRef(onTruncatedChange);
	notify.current = onTruncatedChange;
	React.useEffect(() => {
		notify.current?.(truncated);
	}, [truncated]);
	const ownFocus = reveal === "tooltip" && truncated && focusable === "auto" && !hasHost;
	const props = {
		"data-slot": "truncated-text",
		...rest,
		[TEXT_ATTR]: "observe",
		"data-truncated": truncated ? "" : void 0,
		tabIndex: ownFocus ? 0 : rest.tabIndex,
		className: cn(CLAMP_CLASS[lines], "min-w-0", ownFocus && "rounded-[2px] outline-none focus-visible:ring-2 focus-visible:ring-ring/50", className)
	};
	return /* @__PURE__ */ jsxs(Fragment, { children: [
		draw(render, props, ref, children),
		/* @__PURE__ */ jsx(TextTipAt, {
			anchor,
			label,
			side,
			align,
			tooltipClassName
		}),
		/* @__PURE__ */ jsx(RevealAt, {
			show: reveal === "popover" && truncated && fits,
			label: revealLabel,
			content: label,
			side,
			align,
			tooltipClassName
		})
	] });
}
//#endregion
export { TRUNCATED_TEXT_FOCUS_HOST, TRUNCATED_TEXT_OWNER_ATTR, TruncatedText, readTruncatedText };
