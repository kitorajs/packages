"use client";
import { createDismissLayers } from "../core/dismiss-layers.js";
import { sanitizeId } from "../core/ids.js";
import { attachLayerDom, isEventInsideLayer, isInsideLayer } from "../dom/dismiss-layers-dom.js";
import { useIsoLayoutEffect } from "./useIsoLayoutEffect.js";
import { createContext, createElement, useContext, useId, useMemo, useRef } from "react";
//#region src/react/dismiss-layer.tsx
/** The model standalone parts share when no provider is above them. */
const defaultLayers = createDismissLayers();
/** The dismiss-layer model the parts below register in; the shared default model when no provider is above. */
const DismissLayersContext = /* @__PURE__ */ createContext(defaultLayers);
/** The nearest enclosing layer in the REACT tree, which crosses portals: the parent of a layer that mounts below it. */
const DismissLayerContext = /* @__PURE__ */ createContext(null);
/** Supplies the model the parts below register in (an `OverlayProvider` passes its stack's). */
function DismissLayersProvider({ layers, children }) {
	return createElement(DismissLayersContext.Provider, { value: layers }, children);
}
/** Registers a popup as a layer of the dismiss-layer model and routes Escape, outside presses, focus-out and close requests to its `onDismiss` when it is the top-most layer. */
function useDismissLayer(options) {
	const contextLayers = useContext(DismissLayersContext);
	const layers = options.layers ?? contextLayers;
	const generated = `dismiss-${sanitizeId(useId())}`;
	const id = options.id ?? generated;
	const contextParent = useContext(DismissLayerContext);
	const parentId = options.parentId === void 0 ? contextParent : options.parentId;
	const latest = useRef(options);
	const parentRef = useRef(parentId);
	const owned = useRef(false);
	useIsoLayoutEffect(() => {
		latest.current = options;
		parentRef.current = parentId;
	});
	useIsoLayoutEffect(() => {
		owned.current = !layers.has(id);
		if (owned.current) layers.add(id, {
			parentId: parentRef.current,
			active: latest.current.open && latest.current.passive !== true
		});
		return () => {
			if (owned.current) layers.remove(id);
		};
	}, [layers, id]);
	useIsoLayoutEffect(() => {
		if (owned.current) layers.setParent(id, parentId);
	}, [
		layers,
		id,
		parentId
	]);
	const marks = useRef(/* @__PURE__ */ new WeakSet());
	const doc = options.document;
	const closeWatcher = options.closeWatcher === true;
	useIsoLayoutEffect(() => attachLayerDom(layers, id, {
		regions: () => latest.current.elements(),
		onEscape: (event) => {
			if (latest.current.escapeKey !== false) latest.current.onDismiss?.("escape", event);
		},
		onCloseRequest: closeWatcher ? (event) => latest.current.onDismiss?.("close-watcher", event) : void 0,
		onOutsidePress: (event) => {
			if (latest.current.outsidePress !== false) latest.current.onDismiss?.("outside-press", event);
		},
		onFocusOut: (event) => {
			if (latest.current.focusOut === true) latest.current.onDismiss?.("focus-out", event);
		},
		ignoreOutside: (target) => latest.current.ignoreOutside?.(target) ?? false,
		insideReactTree: (event) => marks.current.has(event),
		document: doc
	}), [
		layers,
		id,
		doc,
		closeWatcher
	]);
	useIsoLayoutEffect(() => {
		if (owned.current) layers.setActive(id, options.open && options.passive !== true);
	}, [
		layers,
		id,
		options.open,
		options.passive
	]);
	const reactTreeProps = useMemo(() => {
		const mark = (event) => {
			marks.current.add(event.nativeEvent);
		};
		return {
			onPointerDownCapture: mark,
			onClickCapture: mark,
			onFocusCapture: mark
		};
	}, []);
	const handle = useRef(null);
	if (handle.current === null || handle.current.id !== id || handle.current.layers !== layers || handle.current.reactTreeProps !== reactTreeProps) handle.current = {
		id,
		layers,
		isTop: () => layers.isTop(id),
		contains: (node) => isInsideLayer(layers, id, node),
		containsEvent: (event) => isEventInsideLayer(layers, id, event),
		reactTreeProps
	};
	return handle.current;
}
/** Makes `layer` the parent of every layer that mounts below it in the React tree, portals included. */
function LayerParentProvider({ layer, children }) {
	return createElement(DismissLayerContext.Provider, { value: layer.id }, children);
}
//#endregion
export { DismissLayerContext, DismissLayersContext, DismissLayersProvider, LayerParentProvider, useDismissLayer };
