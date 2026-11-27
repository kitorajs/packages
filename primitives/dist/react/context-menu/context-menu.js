"use client";
import "../../core/menu.js";
import { isElementNode, isHtmlElementNode } from "../../dom/node-type.js";
import { omitRenderProps, useRenderElement } from "../useRenderElement.js";
import { createChangeEventDetails } from "../eventDetails.js";
import "../shield.js";
import { pressableTriggerOpenStateMapping } from "../state-mappings.js";
import { MenuRootImpl, useMenuPartsContext as useMenuContext } from "../menu/menu.js";
import * as React from "react";
import { jsx } from "react/jsx-runtime";
//#region src/react/context-menu/context-menu.tsx
const ContextMenuSettersContext = /* @__PURE__ */ React.createContext(null);
function pointAnchor(x, y, size, contextElement) {
	return {
		getBoundingClientRect: () => ({
			x,
			y,
			width: size,
			height: size,
			top: y,
			left: x,
			right: x + size,
			bottom: y + size
		}),
		contextElement
	};
}
/** Groups all parts of the context menu. Renders no element of its own. */
function ContextMenuRoot(props) {
	const [anchor, setAnchor] = React.useState(() => pointAnchor(0, 0, 0, null));
	const initialPoint = React.useRef(null);
	const allowMouseUp = React.useRef(false);
	const restoreFocus = React.useRef(null);
	const openEvent = React.useRef(null);
	const backdropRef = React.useRef(null);
	const binding = React.useMemo(() => ({
		anchor,
		initialPoint,
		allowMouseUp,
		restoreFocus,
		openEvent,
		backdropRef
	}), [anchor]);
	const parent = React.useMemo(() => ({
		type: "context-menu",
		context: binding
	}), [binding]);
	const setters = React.useMemo(() => ({
		setAnchor,
		binding
	}), [binding]);
	return /* @__PURE__ */ jsx(ContextMenuSettersContext.Provider, {
		value: setters,
		children: /* @__PURE__ */ jsx(MenuRootImpl, {
			props,
			parent
		})
	});
}
if (process.env.NODE_ENV !== "production") ContextMenuRoot.displayName = "ContextMenuRoot";
/** The area that opens the menu on a right-click or a long press. Renders a `<div>`. */
function ContextMenuTrigger(componentProps) {
	const { ref, ...rest } = componentProps;
	const setters = React.useContext(ContextMenuSettersContext);
	if (!setters) throw new Error("kitora: <ContextMenu.Trigger> must be used within <ContextMenu.Root>.");
	const menu = useMenuContext("ContextMenu.Trigger");
	const { root } = menu;
	const { binding, setAnchor } = setters;
	const triggerRef = React.useRef(null);
	const longPress = React.useRef(void 0);
	const touchStart = React.useRef(null);
	const latest = React.useRef(root);
	latest.current = root;
	/** Stops watching the release of the right-click that opened the menu. */
	const release = React.useRef(null);
	React.useEffect(() => () => {
		clearTimeout(longPress.current);
		release.current?.();
	}, []);
	const open = (x, y, event, touch) => {
		binding.initialPoint.current = {
			x,
			y
		};
		const active = triggerRef.current?.ownerDocument.activeElement;
		if (!latest.current.open) binding.restoreFocus.current = isHtmlElementNode(active) && active !== active.ownerDocument.body ? active : null;
		binding.openEvent.current = event;
		setAnchor(pointAnchor(x, y, touch ? 10 : 0, triggerRef.current));
		menu.openWith(createChangeEventDetails("trigger-press", event), "popup");
	};
	React.useEffect(() => {
		const doc = triggerRef.current?.ownerDocument;
		if (!doc) return void 0;
		const onContextMenu = (event) => {
			if (menu.disabled) return;
			const target = event.target;
			if (!isElementNode(target)) return;
			if (triggerRef.current?.contains(target) || target.closest(`[data-kitora-shield]`) || binding.backdropRef.current?.contains(target)) event.preventDefault();
		};
		doc.addEventListener("contextmenu", onContextMenu);
		return () => doc.removeEventListener("contextmenu", onContextMenu);
	}, [menu.disabled, binding]);
	const state = { open: root.open };
	return useRenderElement("div", componentProps, {
		state,
		ref: [ref, triggerRef],
		props: [{
			onContextMenu(event) {
				if (menu.disabled) return;
				event.preventDefault();
				event.stopPropagation();
				binding.allowMouseUp.current = true;
				open(event.clientX, event.clientY, event.nativeEvent, false);
				release.current?.();
				const doc = event.currentTarget.ownerDocument;
				let late = false;
				const timer = setTimeout(() => {
					late = true;
				}, 500);
				const onMouseUp = (up) => {
					stop();
					binding.allowMouseUp.current = false;
					if (!late) return;
					const target = up.target;
					if (isElementNode(target) && (latest.current.positionerElement?.contains(target) || target.closest("[role=menu]"))) return;
					menu.closeTree(createChangeEventDetails("cancel-open", up));
				};
				const stop = () => {
					clearTimeout(timer);
					doc.removeEventListener("mouseup", onMouseUp);
					release.current = null;
				};
				doc.addEventListener("mouseup", onMouseUp);
				release.current = stop;
			},
			onTouchStart(event) {
				if (menu.disabled || event.touches.length !== 1) return;
				binding.allowMouseUp.current = false;
				event.stopPropagation();
				const touch = event.touches[0];
				touchStart.current = {
					x: touch.clientX,
					y: touch.clientY
				};
				const native = event.nativeEvent;
				clearTimeout(longPress.current);
				longPress.current = setTimeout(() => {
					const at = touchStart.current;
					if (at) open(at.x, at.y, native, true);
				}, 500);
			},
			onTouchMove(event) {
				const at = touchStart.current;
				const touch = event.touches[0];
				if (!at || !touch || event.touches.length !== 1) return;
				if (Math.abs(touch.clientX - at.x) > 10 || Math.abs(touch.clientY - at.y) > 10) clearTimeout(longPress.current);
			},
			onTouchEnd() {
				clearTimeout(longPress.current);
				touchStart.current = null;
			},
			onTouchCancel() {
				clearTimeout(longPress.current);
				touchStart.current = null;
			},
			style: { WebkitTouchCallout: "none" }
		}, omitRenderProps(rest)],
		stateAttributesMapping: pressableTriggerOpenStateMapping
	});
}
if (process.env.NODE_ENV !== "production") ContextMenuTrigger.displayName = "ContextMenuTrigger";
//#endregion
export { ContextMenuRoot, ContextMenuTrigger };
