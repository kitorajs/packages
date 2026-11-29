"use client";
import * as React from "react";
//#region src/defaults.ts
const EMPTY = /* @__PURE__ */ Object.freeze({});
const UIDefaultsContext = /* @__PURE__ */ React.createContext(EMPTY);
/** A plain data object (not an element, an array or a class instance): merged key by key. */
function isPlainObject(v) {
	if (v === null || typeof v !== "object" || Array.isArray(v) || React.isValidElement(v)) return false;
	const proto = Object.getPrototypeOf(v);
	return proto === Object.prototype || proto === null;
}
/**
* One part's defaults with `over` on top: unset (`undefined`) values of `over` keep `base`'s, plain-object values merge one
* level deeper, the rest replace. Returns `base` itself when `over` adds nothing, so a result stays stable.
*/
function mergeDefaults(base, over) {
	if (!over) return base;
	if (!base) return over;
	let out = null;
	for (const [key, value] of Object.entries(over)) {
		if (value === void 0) continue;
		const prev = base[key];
		const next = isPlainObject(prev) && isPlainObject(value) ? {
			...prev,
			...value
		} : value;
		if (next === prev) continue;
		out ??= { ...base };
		out[key] = next;
	}
	return out ?? base;
}
/**
* A part's props with its defaults filled in: every prop the caller left `undefined` takes the default, and a plain-object
* prop (`labels`, `classNames`) merges over the default's. Built-in defaults stay with the part (`size ?? "xs"`).
*/
function withDefaults(defaults, props) {
	return mergeDefaults(defaults, props) ?? props;
}
/** Two sets of defaults merged per part (see {@link mergeDefaults}); `inner` wins. */
function mergeUIDefaults(outer, inner) {
	let out = null;
	for (const [key, value] of Object.entries(inner)) {
		if (value === void 0) continue;
		const prev = outer[key];
		const next = mergeDefaults(prev, value);
		if (next === prev) continue;
		out ??= { ...outer };
		out[key] = next;
	}
	return out ?? outer;
}
/** Whether two sets of provider props hold the same values per part (so a re-render with inline props keeps the context). */
function sameParts(a, b) {
	const ka = Object.keys(a);
	const kb = Object.keys(b);
	return ka.length === kb.length && ka.every((k) => a[k] === b[k]);
}
/**
* Sets app-wide defaults for the ui parts below, one prop per part: `<UIDefaultsProvider contextualHelp={{ size: "sm",
* labels: { close: "Fermer" } }}>`. Nests and merges with the providers above (see the rules at the top of this file).
* Define each part's object once (module scope or `useMemo`), so the parts below re-render only when it changes.
*/
function UIDefaultsProvider({ children, ...own }) {
	const parent = React.useContext(UIDefaultsContext);
	const last = React.useRef(null);
	let value;
	if (last.current && last.current.parent === parent && sameParts(last.current.own, own)) value = last.current.value;
	else {
		value = mergeUIDefaults(parent, own);
		last.current = {
			parent,
			own,
			value
		};
	}
	return React.createElement(UIDefaultsContext, { value }, children);
}
/** Every part's defaults from the providers above (an empty object with none). */
function useAllUIDefaults() {
	return React.useContext(UIDefaultsContext);
}
/** One part's defaults from the providers above (an empty object with none); stable while the providers' values are. */
function useUIDefaults(part) {
	return React.useContext(UIDefaultsContext)[part] ?? EMPTY;
}
//#endregion
export { UIDefaultsProvider, mergeDefaults, mergeUIDefaults, useAllUIDefaults, useUIDefaults, withDefaults };
