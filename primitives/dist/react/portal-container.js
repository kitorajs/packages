"use client";
import { PORTAL_HOST_ATTRIBUTE, isPortalHost, resolvePortalPlacement } from "../dom/portal-container.js";
import { createContext, useContext, useMemo, useState } from "react";
import { jsx, jsxs } from "react/jsx-runtime";
//#region src/react/portal-container.tsx
const PortalContainerContext = /* @__PURE__ */ createContext(void 0);
if (process.env.NODE_ENV !== "production") PortalContainerContext.displayName = "PortalContainerContext";
/** Parent attributes, then the child's on top (an undefined value is skipped); `class` accumulates, every other name is overridden. */
function mergePortalAttributes(parent, own) {
	const out = { ...parent };
	for (const [name, value] of Object.entries(own ?? {})) if (value !== void 0) out[name] = value;
	const classes = [parent?.class, own?.class].filter(Boolean).join(" ");
	if (classes) out.class = classes;
	const styles = [parent?.style, own?.style].filter((s) => Boolean(s)).map((s) => s.trim().replace(/;$/, "")).join("; ");
	if (styles) out.style = styles;
	return Object.keys(out).length > 0 ? out : void 0;
}
function useScopeValue(container, fixedContainer, attributes) {
	const parent = useContext(PortalContainerContext);
	const attributeKey = JSON.stringify(attributes ?? null);
	return useMemo(() => {
		return {
			container: container === void 0 ? parent?.container : container,
			fixedContainer: fixedContainer !== "inherit" ? fixedContainer : container === void 0 ? parent?.fixedContainer : container,
			attributes: mergePortalAttributes(parent?.attributes, attributeKey === "null" ? void 0 : JSON.parse(attributeKey))
		};
	}, [
		parent,
		container,
		fixedContainer,
		attributeKey
	]);
}
/** Names the container every `Portal` below uses when its own `container` prop is not set. The nearest provider wins. */
function PortalContainerProvider({ container, attributes, children }) {
	const value = useScopeValue(container, "inherit", attributes);
	return /* @__PURE__ */ jsx(PortalContainerContext.Provider, {
		value,
		children
	});
}
if (process.env.NODE_ENV !== "production") PortalContainerProvider.displayName = "PortalContainerProvider";
/** The nearest provider's container option for anchored popups, or `undefined` outside any provider (portals then go to the body). */
function usePortalContainer() {
	return useContext(PortalContainerContext)?.container;
}
/** What a `Portal` reads: the scope's container for an anchored or a fixed popup, and the attributes a fixed one wears. */
function usePortalScope() {
	return useContext(PortalContainerContext);
}
/**
* Gives its subtree its own place for popups: renders `children` and, after them, an empty host element that every anchored portal below
* goes to. The host is `display: contents` (and so is the portal node in it): no box, no grid or flex item, no clipping, no containing
* block, no stacking context, so a popup inside it is laid out and stacked as it would be in the body, only inside the subtree's own
* CSS variables. It is the last child of the element it is rendered in, which a `:last-child` rule or `space-y-*` utility on that element
* sees; use `gap` there. Fixed popups (dialogs, sheets, drawers) are not moved into it, see the file header.
*/
function PortalHost({ children, attributes }) {
	const [host, setHost] = useState(null);
	const value = useScopeValue(host, useContext(PortalContainerContext)?.fixedContainer, attributes);
	return /* @__PURE__ */ jsxs(PortalContainerContext.Provider, {
		value,
		children: [children, /* @__PURE__ */ jsx("div", {
			ref: setHost,
			[PORTAL_HOST_ATTRIBUTE]: "",
			style: { display: "contents" }
		})]
	});
}
if (process.env.NODE_ENV !== "production") PortalHost.displayName = "PortalHost";
/** The scope's attributes as React props: `class` becomes `className`, a `style` string an object (`color-scheme: dark` becomes `{ colorScheme: "dark" }`). */
function portalAttributeProps(attributes) {
	const out = {};
	for (const [name, value] of Object.entries(attributes ?? {})) if (name === "class") out.className = value;
	else if (name === "style") {
		const style = {};
		for (const declaration of value.split(";")) {
			const colon = declaration.indexOf(":");
			if (colon < 0) continue;
			const property = declaration.slice(0, colon).trim();
			const key = property.startsWith("--") ? property : property.replace(/-([a-z])/g, (_, letter) => letter.toUpperCase());
			if (property) style[key] = declaration.slice(colon + 1).trim();
		}
		out.style = style;
	} else out[name] = value;
	return out;
}
/**
* For code that portals by itself (`createPortal`) instead of through `Portal`: where its content should go under the same rules, and what
* the scope wants on it. Resolved at render, so it follows the scope's element as soon as there is one.
*/
function usePortalTarget(options = {}) {
	const scope = useContext(PortalContainerContext);
	const { container, fixed = false, near } = options;
	const placement = typeof document === "undefined" ? null : resolvePortalPlacement({
		own: container,
		inherited: fixed ? scope?.fixedContainer : scope?.container,
		near: fixed ? null : near
	});
	if (!placement) return {
		container: null,
		attributes: void 0,
		props: {}
	};
	const attributes = placement.from !== "own" && !isPortalHost(placement.target) ? scope?.attributes : void 0;
	return {
		container: placement.target,
		attributes,
		props: portalAttributeProps(attributes)
	};
}
//#endregion
export { PortalContainerProvider, PortalHost, mergePortalAttributes, portalAttributeProps, usePortalContainer, usePortalScope, usePortalTarget };
