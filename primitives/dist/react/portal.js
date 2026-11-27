"use client";
import { isPortalHost, resolvePortalPlacement } from "../dom/portal-container.js";
import { bridgeTabOrder } from "../dom/tab-order-bridge.js";
import { useIsoLayoutEffect } from "./useIsoLayoutEffect.js";
import { mergePortalAttributes, usePortalScope } from "./portal-container.js";
import { ToolbarContextReset } from "./toolbar/context.js";
import { Fragment, createElement, useRef, useState } from "react";
import { createPortal } from "react-dom";
//#region src/react/portal.tsx
/** Marks the node a portal creates, so an owner can find the portal of a popup (`closest`) and keep it out of `inert`. */
const PORTAL_ATTRIBUTE = "data-kitora-portal";
/** Marks the inert element a bridged portal leaves where it sits in the React tree. */
const PORTAL_MARKER_ATTRIBUTE = "data-kitora-portal-marker";
/** The attributes to write on the portal node for a part's props: `className` becomes `class`; only `data-*`, `aria-*`, `id` and `role` pass. */
function portalAttributes(props) {
	const out = {};
	for (const [name, value] of Object.entries(props)) {
		if (value === void 0 || value === null) continue;
		if (name === "className") out.class = String(value);
		else if (name.startsWith("data-") || name.startsWith("aria-") || name === "id" || name === "role") out[name] = String(value);
	}
	return out;
}
/** Renders `children` into a node appended to the container (the nearest scope's, else `document.body`); renders nothing on the server and the first client render. */
function Portal({ children, container, fixed = false, near, preserveTabOrder = false, attributes: own }) {
	const [node, setNode] = useState(null);
	const marker = useRef(null);
	const scope = usePortalScope();
	const inherited = fixed ? scope?.fixedContainer : scope?.container;
	const [placement, setPlacement] = useState(null);
	useIsoLayoutEffect(() => {
		const next = resolvePortalPlacement({
			own: container,
			inherited,
			near: fixed ? null : near
		});
		setPlacement((current) => current?.target === next?.target && current?.from === next?.from ? current : next);
	});
	const target = placement?.target ?? null;
	const from = placement?.from ?? null;
	useIsoLayoutEffect(() => {
		if (!target) return void 0;
		const el = target.ownerDocument.createElement("div");
		el.setAttribute(PORTAL_ATTRIBUTE, "");
		target.appendChild(el);
		setNode(el);
		return () => {
			el.remove();
			setNode(null);
		};
	}, [target, from]);
	useIsoLayoutEffect(() => {
		if (!preserveTabOrder || !node || !marker.current) return void 0;
		return bridgeTabOrder(marker.current, node, { skipFromOutside: target !== null && isPortalHost(target) });
	}, [
		preserveTabOrder,
		node,
		target
	]);
	const wears = from !== null && from !== "own" && target !== null && !isPortalHost(target);
	const attributes = mergePortalAttributes(wears ? scope?.attributes : void 0, own);
	const attributeKey = JSON.stringify(attributes ?? {});
	const written = useRef([]);
	useIsoLayoutEffect(() => {
		if (!node) return;
		const next = JSON.parse(attributeKey);
		for (const name of written.current) if (!(name in next)) node.removeAttribute(name);
		for (const [name, value] of Object.entries(next)) node.setAttribute(name, value);
		if (from === "scope") node.style.display = "contents";
		written.current = Object.keys(next);
	}, [
		node,
		attributeKey,
		from
	]);
	if (!node) return null;
	const content = createPortal(createElement(ToolbarContextReset, null, children), node);
	if (!preserveTabOrder) return content;
	return createElement(Fragment, null, createElement("span", {
		[PORTAL_MARKER_ATTRIBUTE]: "",
		hidden: true,
		ref: marker
	}), content);
}
//#endregion
export { PORTAL_ATTRIBUTE, PORTAL_MARKER_ATTRIBUTE, Portal, portalAttributes };
