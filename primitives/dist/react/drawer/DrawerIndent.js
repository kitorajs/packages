"use client";
import { useIsoLayoutEffect } from "../useIsoLayoutEffect.js";
import { omitRenderProps, useRenderElement } from "../useRenderElement.js";
import { useDrawerProviderActive, useDrawerProviderStore } from "./provider.js";
import * as React from "react";
//#region src/react/drawer/DrawerIndent.tsx
const indentMapping = { active(value) {
	return value ? { "data-active": "" } : { "data-inactive": "" };
} };
const PROGRESS_VARIABLE = "--drawer-swipe-progress";
const HEIGHT_VARIABLE = "--drawer-height";
/** A wrapper element intended to contain your app's main UI. Applies `data-active` when any drawer in the nearest provider is open. Renders a `<div>`. */
function DrawerIndent(componentProps) {
	const { ref, ...rest } = componentProps;
	const elementProps = omitRenderProps(rest);
	const store = useDrawerProviderStore();
	const active = useDrawerProviderActive(store);
	const element = React.useRef(null);
	useIsoLayoutEffect(() => {
		const node = element.current;
		if (!node || !store) return void 0;
		const sync = () => {
			const { swipeProgress, frontmostHeight } = store.visual.getSnapshot();
			node.style.setProperty(PROGRESS_VARIABLE, swipeProgress <= 0 ? "0" : `${swipeProgress}`);
			if (frontmostHeight <= 0) node.style.removeProperty(HEIGHT_VARIABLE);
			else node.style.setProperty(HEIGHT_VARIABLE, `${frontmostHeight}px`);
		};
		sync();
		const unsubscribe = store.visual.subscribe(sync);
		return () => {
			unsubscribe();
			node.style.setProperty(PROGRESS_VARIABLE, "0");
			node.style.removeProperty(HEIGHT_VARIABLE);
		};
	}, [store]);
	return useRenderElement("div", componentProps, {
		state: { active },
		ref: [ref, element],
		stateAttributesMapping: indentMapping,
		props: [{ style: { [PROGRESS_VARIABLE]: "0" } }, elementProps]
	});
}
if (process.env.NODE_ENV !== "production") DrawerIndent.displayName = "DrawerIndent";
/** An element placed before `Drawer.Indent` that draws a layer behind it, styled by whether any drawer is open. Renders a `<div>`. */
function DrawerIndentBackground(componentProps) {
	const store = useDrawerProviderStore();
	const active = useDrawerProviderActive(store);
	const { ref, ...rest } = componentProps;
	const elementProps = omitRenderProps(rest);
	return useRenderElement("div", componentProps, {
		state: { active },
		ref,
		stateAttributesMapping: indentMapping,
		props: elementProps
	});
}
if (process.env.NODE_ENV !== "production") DrawerIndentBackground.displayName = "DrawerIndentBackground";
//#endregion
export { DrawerIndent, DrawerIndentBackground };
