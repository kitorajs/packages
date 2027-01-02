"use client";
import { createTypeahead } from "../../core/roving/nav.js";
import "../../core/open-change.js";
import { closesOnActivate, menuFocusOnOpen, menuKeyCommand, menuMoveIndex, menuTriggerKey } from "../../core/menu.js";
import { menubarHoverOpens, menubarTriggerKey } from "../../core/menubar.js";
import { isElementNode, isHtmlElementNode } from "../../dom/node-type.js";
import { dismissNewestTransientPopup, hasTransientPopup } from "../../dom/transient-popups.js";
import { useIsoLayoutEffect } from "../useIsoLayoutEffect.js";
import { LayerParentProvider, useDismissLayer } from "../dismiss-layer.js";
import { useFocusTrap } from "../focus-trap.js";
import { useInertOutside } from "../inert-outside.js";
import { useToolbarRootContext } from "../toolbar/context.js";
import "../portal.js";
import { usePresence } from "../presence.js";
import { useScrollLock } from "../scroll-lock.js";
import { omitRenderProps, useRenderElement } from "../useRenderElement.js";
import { transitionStatusMapping, transitionStatusOfPresence } from "../transition-status.js";
import { useStableCallback } from "../useStableCallback.js";
import { useDirection } from "../direction.js";
import { useId as useId$1 } from "../useId.js";
import { createChangeEventDetails } from "../eventDetails.js";
import { useButton } from "../useButton.js";
import { useControlled } from "../useControlled.js";
import { useItemRegistry } from "../useItemRegistry.js";
import { useRovingItem } from "../rovingGroup.js";
import "../separator.js";
import { Shield } from "../shield.js";
import { PopupHandle, renderPayloadChildren, usePublishPopupHost, useResolvedTrigger, useTriggerRegistration } from "../popup/handle.js";
import { resolveFinalFocus } from "../focus-props.js";
import { pressableTriggerOpenStateMapping, triggerOpenStateMapping } from "../state-mappings.js";
import { popupMapping, startingStyle } from "../popup/mappings.js";
import { PositionerContext, usePositioner, usePositionerContext } from "../popup/positioner.js";
import { useArrow } from "../popup/arrow.js";
import { usePopupBackdrop } from "../popup/backdrop.js";
import { usePopupViewportElement } from "../popup/viewport.js";
import { useHoverBinding, usePopupHover, useTriggerHover } from "../popup/hover.js";
import { PopupPortalImpl } from "../popup/portal.js";
import { PopupRootProvider, usePopupRoot } from "../popup/root.js";
import { MenubarContext, useMenubarContext } from "../menubar/context.js";
import { MenuFilterProviderContext, MenuFilterSlotsContext } from "./filter-context.js";
import * as React from "react";
import { Fragment as Fragment$1, jsx, jsxs } from "react/jsx-runtime";
//#region src/react/menu/menu.tsx
/** Connects a `Menu.Root` with `Menu.Trigger`s that sit elsewhere in the tree, and opens it from code. Create it with `Menu.createHandle()`. */
var MenuHandle = class extends PopupHandle {
	constructor() {
		super("menu");
	}
};
/** Creates a handle to connect a `Menu.Root` with detached `Menu.Trigger`s. */
function createMenuHandle() {
	return new MenuHandle();
}
/** A trigger's edge counts as the trigger for a release this close to it (px), as Base UI's. */
const TRIGGER_RELEASE_SLOP = 2;
const MenuContext = /* @__PURE__ */ React.createContext(null);
if (process.env.NODE_ENV !== "production") MenuContext.displayName = "MenuContext";
function useMenuContext(part) {
	const value = React.useContext(MenuContext);
	if (!value) throw new Error(`kitora: <${part}> must be used within <Menu.Root>.`);
	return value;
}
/** The parent menu a `SubmenuRoot` hands its submenu, so the submenu's trigger is an item of the parent. */
const SubmenuParentContext = /* @__PURE__ */ React.createContext(null);
/** True when `target` is the popup or a trigger of `menu` or of a menu above it. */
function isAncestorMenuElement(menu, target) {
	for (let current = menu; current; current = current.parent.type === "menu" ? current.parent.menu : null) if (target === current.root.popupElement || current.root.triggers.includes(target)) return true;
	return false;
}
/** The top menu of a tree (the one with no menu parent). */
function topMenu(menu) {
	return menu.parent.type === "menu" ? topMenu(menu.parent.menu) : menu;
}
const isMac = () => typeof navigator !== "undefined" && /mac/i.test(navigator.userAgentData?.platform ?? navigator.platform ?? "");
/** Groups all parts of the menu. Renders no element of its own. Inside a `Menubar` it is one menu of the bar. */
function MenuRoot(props) {
	const menubar = useMenubarContext();
	const parent = React.useMemo(() => menubar ? {
		type: "menubar",
		menubar
	} : NO_PARENT, [menubar]);
	return /* @__PURE__ */ jsx(MenuRootImpl, {
		props,
		parent
	});
}
if (process.env.NODE_ENV !== "production") MenuRoot.displayName = "MenuRoot";
const NO_PARENT = { type: void 0 };
/** The Root of every kind of menu: a menu button's, a submenu's (`parent.type === "menu"`) and a context menu's. */
function MenuRootImpl({ props, parent }) {
	const { open, defaultOpen, onOpenChange, onOpenChangeComplete, disabled: disabledProp = false, modal: modalProp = true, loopFocus = true, orientation = "vertical", highlightItemOnHover = true, closeParentOnEsc = false, triggerId, defaultTriggerId, actionsRef, handle, children } = props;
	const contextMenu = parent.type === "context-menu" ? parent.context : null;
	const menubar = parent.type === "menubar" ? parent.menubar : null;
	const disabled = disabledProp || (menubar?.disabled ?? false);
	const filter = React.useContext(MenuFilterProviderContext);
	const filterRef = React.useRef(filter);
	filterRef.current = filter;
	const root = usePopupRoot({
		kind: "menu",
		open,
		defaultOpen,
		onOpenChange,
		onOpenChangeComplete,
		disabled,
		handle,
		triggerId,
		defaultTriggerId,
		actionsRef
	});
	const latest = React.useRef(root);
	useIsoLayoutEffect(() => {
		latest.current = root;
	});
	const registry = useItemRegistry();
	const [highlighted, setHighlighted] = React.useState(null);
	const highlightedRef = React.useRef(null);
	const pendingFocus = React.useRef(null);
	const allowMouseUp = React.useRef(false);
	const typeahead = React.useRef(createTypeahead());
	/** Focus has been in the menu (its popup, a submenu, a trigger) since it opened: only then can it leave. */
	const focusEntered = React.useRef(false);
	const markFocus = React.useCallback(() => {
		if (latest.current.open) focusEntered.current = true;
	}, []);
	const highlight = React.useCallback((element, focus = true) => {
		highlightedRef.current = element;
		setHighlighted(element);
		if (!focus || filterRef.current?.virtual.current) return;
		const target = element ?? latest.current.popupElement;
		if (target && target.ownerDocument.activeElement !== target) target.focus({ preventScroll: true });
	}, []);
	const hoverCommitted = React.useRef(false);
	const [hoverLive, setHoverLive] = React.useState(true);
	const hoverTrigger = React.useRef(false);
	const commitHover = React.useCallback(() => {
		hoverCommitted.current = true;
		setHoverLive(false);
	}, []);
	/**
	* A hover open is "sticky" for a moment: a click on the trigger right after it keeps the menu open (Base UI's patient click). The moment
	* starts again each time the menu moves to another trigger (several triggers, one menu): the press that follows is on THAT trigger's open.
	*/
	const stickIfOpen = React.useRef(true);
	const stickTriggerId = root.triggerId;
	useIsoLayoutEffect(() => {
		if (!root.open || root.openReason !== "trigger-hover") {
			stickIfOpen.current = true;
			return;
		}
		stickIfOpen.current = true;
		const timer = setTimeout(() => {
			stickIfOpen.current = false;
		}, 500);
		return () => clearTimeout(timer);
	}, [
		root.open,
		root.openReason,
		stickTriggerId
	]);
	const wasOpen = React.useRef(root.open);
	useIsoLayoutEffect(() => {
		const closing = wasOpen.current && !root.open;
		wasOpen.current = root.open;
		if (root.open) return;
		highlightedRef.current = null;
		setHighlighted(null);
		typeahead.current.reset();
		focusEntered.current = false;
		hoverCommitted.current = false;
		setHoverLive(true);
		const currentFilter = filterRef.current;
		if (closing && currentFilter && currentFilter.query !== "") currentFilter.setQuery("", "popup-close");
	}, [root.open]);
	const { triggerId: activeTriggerId } = root;
	useIsoLayoutEffect(() => {
		if (!latest.current.open) return;
		highlightedRef.current = null;
		setHighlighted(null);
	}, [activeTriggerId]);
	/**
	* The state this menu was just asked into, until the end of the task: React commits it later, and a second request in
	* the same task (a hover closing a submenu as `sibling-open`, then the focus that hover moves reporting `focus-out`)
	* must see the first one.
	*/
	const requested = React.useRef(null);
	const setOpen = useStableCallback((next, details) => {
		const toOtherTrigger = next && latest.current.open && isHtmlElementNode(details.trigger) && details.trigger !== latest.current.triggerElement;
		if (next === (requested.current ?? latest.current.open) && details.reason !== "trigger-press" && !toOtherTrigger) return;
		latest.current.setOpen(next, details);
		if (details.isCanceled) return;
		requested.current = next;
		queueMicrotask(() => {
			requested.current = null;
		});
	});
	const openWith = useStableCallback((details, focus) => {
		pendingFocus.current = focus ?? null;
		setOpen(true, details);
	});
	const setOpenClosed = useStableCallback((details) => setOpen(false, details));
	const parentMenu = parent.type === "menu" ? parent.menu : null;
	const closeTree = useStableCallback((details) => {
		setOpen(false, details);
		parentMenu?.closeTree(details);
	});
	const listeners = React.useRef(/* @__PURE__ */ new Set());
	const signal = React.useCallback((message) => {
		for (const listener of listeners.current) listener(message);
	}, []);
	const subscribe = React.useCallback((listener) => {
		listeners.current.add(listener);
		return () => {
			listeners.current.delete(listener);
		};
	}, []);
	const probes = React.useRef(/* @__PURE__ */ new Set());
	const registerTransit = React.useCallback((probe) => {
		probes.current.add(probe);
		return () => probes.current.delete(probe);
	}, []);
	const childInTransit = React.useCallback(() => [...probes.current].some((probe) => probe()), []);
	React.useEffect(() => {
		if (!parentMenu) return void 0;
		return parentMenu.subscribe((message) => {
			const current = latest.current;
			if (!current.open) return;
			const own = current.triggerElement;
			if (message.type === "item-hover" && own && message.target !== own && !own.contains(message.target)) setOpen(false, createChangeEventDetails("sibling-open"));
			if (message.type === "child-open" && message.trigger !== own) setOpen(false, createChangeEventDetails("sibling-open"));
		});
	}, [parentMenu, setOpen]);
	useIsoLayoutEffect(() => {
		if (root.open && parentMenu) parentMenu.signal({
			type: "child-open",
			trigger: root.triggerElement
		});
	}, [root.open, parentMenu]);
	useIsoLayoutEffect(() => root.open ? parentMenu?.registerOpenChild() : void 0, [root.open, parentMenu]);
	const barMember = React.useRef({});
	const reportedOpen = React.useRef(false);
	const reportBarOpen = menubar?.reportOpen;
	const announceBarOpen = menubar?.announceOpen;
	const subscribeToBar = menubar?.subscribe;
	useIsoLayoutEffect(() => {
		if (!reportBarOpen || !announceBarOpen) return;
		if (root.open) {
			reportedOpen.current = true;
			reportBarOpen(barMember.current, true, root.openReason);
			announceBarOpen(barMember.current);
		} else if (reportedOpen.current) {
			reportedOpen.current = false;
			reportBarOpen(barMember.current, false, root.openReason);
		}
	}, [
		reportBarOpen,
		announceBarOpen,
		root.open,
		root.openReason
	]);
	useIsoLayoutEffect(() => () => {
		if (reportedOpen.current) reportBarOpen?.(barMember.current, false, null);
	}, [reportBarOpen]);
	React.useEffect(() => {
		if (!subscribeToBar) return void 0;
		return subscribeToBar((opener) => {
			if (opener !== barMember.current && latest.current.open) setOpen(false, createChangeEventDetails("sibling-open"));
		});
	}, [subscribeToBar, setOpen]);
	const graceOver = React.useRef(true);
	React.useEffect(() => {
		if (!contextMenu || !root.open) return void 0;
		graceOver.current = contextMenu.openEvent.current?.type === "contextmenu";
		if (graceOver.current) return void 0;
		const timer = setTimeout(() => {
			graceOver.current = true;
		}, 500);
		return () => clearTimeout(timer);
	}, [contextMenu, root.open]);
	const escapes = React.useRef(/* @__PURE__ */ new WeakSet());
	const layerRef = React.useRef(null);
	const layer = useDismissLayer({
		open: root.open,
		document: root.popupElement?.ownerDocument,
		elements: () => latest.current.regions(),
		focusOut: contextMenu === null,
		onDismiss: (reason, event) => {
			if (reason === "escape") {
				if (escapes.current.has(event)) return;
				escapes.current.add(event);
			}
			if (reason === "outside-press" && !graceOver.current) return;
			if (reason === "focus-out" && !focusEntered.current) {
				const from = event.relatedTarget;
				if (!isElementNode(from) || !latest.current.regions().some((region) => region.contains(from))) return;
			}
			if (reason === "focus-out" && parentMenu && isAncestorMenuElement(parentMenu, event.target)) return;
			const details = createChangeEventDetails(reason === "escape" ? "escape-key" : reason === "focus-out" ? "focus-out" : "outside-press", event);
			if (reason === "escape" && closeParentOnEsc) closeTree(details);
			else setOpen(false, details);
			if (reason === "escape" && !details.isPropagationAllowed) event.stopPropagation();
		}
	});
	layerRef.current = layer;
	const escapeFromReact = React.useCallback((event) => {
		const native = event.nativeEvent;
		if (event.key !== "Escape" || native.isComposing || escapes.current.has(native) || !layerRef.current?.isTop()) return;
		const doc = event.currentTarget.ownerDocument;
		if (hasTransientPopup(doc)) {
			if (dismissNewestTransientPopup(doc, native)) event.stopPropagation();
			return;
		}
		escapes.current.add(native);
		const details = createChangeEventDetails("escape-key", native);
		if (closeParentOnEsc) closeTree(details);
		else setOpen(false, details);
		if (!details.isPropagationAllowed) event.stopPropagation();
	}, [
		closeParentOnEsc,
		closeTree,
		setOpen
	]);
	const openChildren = React.useRef(0);
	const hover = useHoverBinding(root, () => openChildren.current > 0, () => hoverCommitted.current);
	const registerOpenChild = React.useCallback(() => {
		openChildren.current++;
		return () => {
			openChildren.current--;
			if (openChildren.current === 0) queueMicrotask(() => hover.targets.childClosed());
		};
	}, [hover]);
	React.useEffect(() => parentMenu?.registerTransit(() => latest.current.open && hover.targets.inTransit()), [parentMenu, hover]);
	const value = React.useMemo(() => ({
		root,
		parent,
		layer,
		disabled,
		modal: parent.type === "menu" ? false : menubar ? menubar.modal : modalProp,
		orientation,
		highlightItemOnHover,
		registry,
		highlighted,
		highlight,
		openWith,
		close: setOpenClosed,
		closeTree,
		typing: () => typeahead.current.buffer() !== "",
		allowMouseUp: parentMenu ? topMenu(parentMenu).allowMouseUp : allowMouseUp,
		escapeFromReact,
		markFocus,
		signal,
		subscribe,
		hover,
		registerTransit,
		childInTransit,
		hoverTrigger,
		hoverLive,
		commitHover,
		stickIfOpen,
		registerOpenChild,
		filter
	}), [
		root,
		parent,
		layer,
		disabled,
		modalProp,
		menubar,
		orientation,
		highlightItemOnHover,
		registry,
		highlighted,
		highlight,
		openWith,
		setOpenClosed,
		closeTree,
		parentMenu,
		escapeFromReact,
		markFocus,
		signal,
		subscribe,
		hover,
		registerTransit,
		childInTransit,
		hoverLive,
		commitHover,
		registerOpenChild,
		filter
	]);
	const internals = React.useMemo(() => ({
		pendingFocus,
		typeahead,
		loopFocus,
		highlightedRef
	}), [loopFocus]);
	usePublishPopupHost(root.store, value, root.open, (next, trigger) => {
		const details = createChangeEventDetails("imperative-action", void 0, trigger ?? void 0);
		if (next) openWith(details);
		else setOpen(false, details);
		return !details.isCanceled;
	});
	return /* @__PURE__ */ jsx(PopupRootProvider, {
		value: root,
		children: /* @__PURE__ */ jsx(MenuContext.Provider, {
			value,
			children: /* @__PURE__ */ jsx(MenuInternalsContext.Provider, {
				value: internals,
				children: /* @__PURE__ */ jsx(MenuFilterProviderContext.Provider, {
					value: null,
					children: renderPayloadChildren(children, root.payload)
				})
			})
		})
	});
}
const MenuInternalsContext = /* @__PURE__ */ React.createContext(null);
function useMenuInternals(part) {
	const value = React.useContext(MenuInternalsContext);
	if (!value) throw new Error(`kitora: <${part}> must be used within <Menu.Root>.`);
	return value;
}
/**
* A button that opens the menu. Renders a `<button>`. Given a `handle` it may sit outside the Root; until that Root has mounted it renders
* the same element with nothing to open, so the element survives the Root mounting and unmounting.
*/
function MenuTrigger(componentProps) {
	const { disabled: disabledProp = false, nativeButton = true, openOnHover: openOnHoverProp, delay = 100, closeDelay = 0, handle, payload, id: idProp, ref, ...rest } = componentProps;
	const contextMenu = React.useContext(MenuContext);
	const dir = useDirection();
	const id = useId$1(idProp);
	const [element, setElement] = React.useState(null);
	const { store, host: menu } = useResolvedTrigger(handle, contextMenu?.root.store ?? null, contextMenu, "menu", "Menu.Trigger");
	useTriggerRegistration(store, id, element, payload);
	const root = menu?.root ?? null;
	const disabled = disabledProp || (menu?.disabled ?? false);
	const isActive = root !== null && element !== null && root.triggerElement === element;
	const open = root !== null && root.open && isActive;
	const menubar = menu?.parent.type === "menubar" ? menu.parent.menubar : null;
	const barItem = useRovingItem(menubar?.roving, { disabled });
	const openOnHover = menubar ? menubarHoverOpens(openOnHoverProp, menubar.hasSubmenuOpen) : openOnHoverProp ?? false;
	/** The mouse press already toggled the menu: the click that follows it does nothing. */
	const pressed = React.useRef(false);
	useIsoLayoutEffect(() => {
		if (!isActive || !menu) return;
		menu.hover.config.current = menubar ? {
			restMs: 0,
			openDelay: 0,
			closeDelay: 0,
			safePolygon: false
		} : {
			restMs: delay,
			openDelay: 0,
			closeDelay,
			safePolygon: true
		};
		menu.hoverTrigger.current = openOnHover && !disabled && !menubar;
	});
	const mountedHere = menubar !== null && root !== null && isActive && root.mounted;
	const hoverOn = root !== null && openOnHover && !disabled && !mountedHere && (root.openMethod !== "touch" || root.openReason !== "trigger-press");
	useTriggerHover(menu?.hover ?? null, element, hoverOn);
	const release = React.useRef(null);
	React.useEffect(() => () => release.current?.(), []);
	const watchRelease = (menu, trigger) => {
		const { root } = menu;
		release.current?.();
		const doc = trigger.ownerDocument;
		const timer = setTimeout(() => {
			menu.allowMouseUp.current = true;
		}, 200);
		const onMouseUp = (event) => {
			stop();
			menu.allowMouseUp.current = false;
			const target = event.target;
			if (!isElementNode(target)) return;
			if (!trigger.contains(target)) pressed.current = false;
			if (trigger.contains(target) || root.positionerElement?.contains(target) || root.popupElement?.contains(target)) return;
			if (target.closest("[role=menu]")) return;
			const box = trigger.getBoundingClientRect();
			if (event.clientX >= box.left - TRIGGER_RELEASE_SLOP && event.clientX <= box.right + TRIGGER_RELEASE_SLOP && event.clientY >= box.top - TRIGGER_RELEASE_SLOP && event.clientY <= box.bottom + TRIGGER_RELEASE_SLOP) return;
			menu.closeTree(createChangeEventDetails("cancel-open", event));
		};
		const stop = () => {
			clearTimeout(timer);
			doc.removeEventListener("mouseup", onMouseUp);
			release.current = null;
		};
		doc.addEventListener("mouseup", onMouseUp);
		release.current = stop;
	};
	const verticalToolbar = useToolbarRootContext(true)?.orientation === "vertical";
	const openKey = (menu, event) => {
		if (menubar) return menubarTriggerKey(event, menubar.orientation, dir);
		if (verticalToolbar) return menubarTriggerKey(event, "vertical", dir);
		const key = menuTriggerKey(event, menu.orientation);
		return key === "ArrowUp" ? "last" : key === "ArrowDown" ? "first" : null;
	};
	/** `end`: the key that opened it said where focus lands (the first item, or the last). */
	const toggle = (menu, event, end) => {
		const { root } = menu;
		const details = createChangeEventDetails(end ? "list-navigation" : "trigger-press", event.nativeEvent, event.currentTarget);
		if (root.open && isActive && !end) {
			if (root.openReason === "trigger-hover" && menu.stickIfOpen.current && !menubar) menu.openWith(details);
			else root.setOpen(false, details);
			return;
		}
		menu.openWith(details, end ? menuFocusOnOpen({
			reason: "list-navigation",
			method: "keyboard",
			key: end === "last" ? "ArrowUp" : "ArrowDown"
		}) : void 0);
	};
	const state = {
		disabled,
		open
	};
	const { getButtonProps, buttonRef } = useButton({
		disabled,
		native: nativeButton
	});
	return useRenderElement("button", componentProps, {
		state,
		ref: [
			ref,
			setElement,
			menubar ? barItem.ref : null,
			buttonRef
		],
		props: [
			{
				id,
				"aria-haspopup": "menu",
				"aria-expanded": open,
				"aria-controls": open && root ? root.popupId : void 0,
				...menubar ? {
					role: "menuitem",
					tabIndex: barItem.tabIndex
				} : null,
				...menu && root ? {
					onPointerDown(event) {
						root.pointerTypeRef.current = event.pointerType;
						pressed.current = false;
					},
					onFocus(event) {
						menu.markFocus();
						barItem.onFocus();
						if (menubar && !pressed.current && !disabled && menubar.hasSubmenuOpenRef.current && !(root.open && isActive)) menu.openWith(createChangeEventDetails("trigger-focus", event.nativeEvent, event.currentTarget));
					},
					onMouseDown(event) {
						if (disabled || event.button !== 0) return;
						if (root.pointerTypeRef.current === "touch" || root.pointerTypeRef.current === "pen") return;
						pressed.current = true;
						if (!root.open) watchRelease(menu, event.currentTarget);
						toggle(menu, event);
					},
					onClick(event) {
						if (pressed.current) {
							pressed.current = false;
							return;
						}
						if (disabled) return;
						toggle(menu, event);
					},
					onKeyDown(event) {
						pressed.current = false;
						menu.escapeFromReact(event);
						if (disabled || event.defaultPrevented) return;
						const key = openKey(menu, event);
						if (!key) return;
						event.preventDefault();
						if (root.open && isActive) {
							const entries = menu.registry.getEntries();
							const target = key === "last" ? entries[entries.length - 1] : entries[0];
							if (target) menu.highlight(target.element);
							return;
						}
						toggle(menu, event, key);
					}
				} : null
			},
			omitRenderProps(rest),
			((external) => getButtonProps(external))
		],
		stateAttributesMapping: pressableTriggerOpenStateMapping
	});
}
if (process.env.NODE_ENV !== "production") MenuTrigger.displayName = "MenuTrigger";
/** Moves the menu into the page's body (or `container`) while it is open. */
function MenuPortal(props) {
	const menu = useMenuContext("Menu.Portal");
	return /* @__PURE__ */ jsx(PopupPortalImpl, {
		root: menu.root,
		props,
		preserveTabOrder: props.preserveTabOrder ?? (menu.parent.type === void 0 || menu.parent.type === "menubar")
	});
}
if (process.env.NODE_ENV !== "production") MenuPortal.displayName = "MenuPortal";
/**
* Places the menu: below its trigger (`side="bottom"`), a submenu beside its item (`inline-end`, `start`), a context
* menu at the pointer. Renders a `<div>`.
*/
function MenuPositioner(componentProps) {
	const menu = useMenuContext("Menu.Positioner");
	const { root, parent } = menu;
	const nested = parent.type === "menu";
	const contextMenu = parent.type === "context-menu" ? parent.context : null;
	const menubar = parent.type === "menubar" ? parent.menubar : null;
	let { align, sideOffset, alignOffset, collisionAvoidance, arrowPadding } = componentProps;
	const { side, positionMethod } = componentProps;
	if (contextMenu) {
		align = align ?? "start";
		if (side === void 0 && align !== "center") {
			alignOffset = alignOffset ?? 2;
			sideOffset = sideOffset ?? -5;
		}
		arrowPadding = 0;
	}
	if (nested) {
		align = align ?? "start";
		collisionAvoidance = collisionAvoidance ?? { fallbackAxisSide: "end" };
	}
	if (menubar) align = align ?? "start";
	const props = {
		...componentProps,
		side: side ?? (nested || menubar?.orientation === "vertical" ? "inline-end" : "bottom"),
		align,
		sideOffset,
		alignOffset,
		collisionAvoidance: collisionAvoidance ?? { fallbackAxisSide: "none" },
		arrowPadding,
		positionMethod: contextMenu ? "fixed" : positionMethod
	};
	const shiftCrossAxis = contextMenu !== null && !(collisionAvoidance !== void 0 && "side" in collisionAvoidance && collisionAvoidance.side === "flip");
	const { element, context } = usePositioner({
		root,
		props,
		defaultSide: "bottom",
		inert: !root.open,
		anchorOverride: contextMenu ? componentProps.anchor ?? contextMenu.anchor : void 0,
		extraState: { nested },
		shiftCrossAxis
	});
	const blocking = menu.modal && (menubar !== null || root.openReason !== "trigger-hover");
	const [touchFullWidth, setTouchFullWidth] = React.useState(false);
	const touchOpen = root.openMethod === "touch";
	useIsoLayoutEffect(() => {
		const positioner = root.positionerElement;
		if (!blocking || !root.open || !touchOpen || !positioner) {
			setTouchFullWidth(false);
			return;
		}
		const viewport = positioner.ownerDocument.documentElement.clientWidth;
		setTouchFullWidth(viewport > 0 && positioner.offsetWidth > 0 && positioner.offsetWidth >= viewport - 20);
	}, [
		blocking,
		root.open,
		touchOpen,
		root.positionerElement
	]);
	useScrollLock(blocking && root.open && (!touchOpen || touchFullWidth), root.triggerElement);
	return /* @__PURE__ */ jsxs(PositionerContext.Provider, {
		value: context,
		children: [root.mounted && blocking ? /* @__PURE__ */ jsx(Shield, {
			inert: !root.open,
			cutout: contextMenu ? null : menubar ? menubar.contentElement : root.triggerElement
		}) : null, element]
	});
}
if (process.env.NODE_ENV !== "production") MenuPositioner.displayName = "MenuPositioner";
/** The menu: a `<div role="menu">` that holds the items and moves the highlight between them. */
function MenuPopup(componentProps) {
	const { finalFocus, ref, ...rest } = componentProps;
	const menu = useMenuContext("Menu.Popup");
	const internals = useMenuInternals("Menu.Popup");
	const { root, parent, registry } = menu;
	const positioner = usePositionerContext("Menu.Popup");
	const nested = parent.type === "menu";
	const contextMenu = parent.type === "context-menu" ? parent.context : null;
	const menubar = parent.type === "menubar" ? parent.menubar : null;
	const rtl = useDirection() === "rtl";
	/** An arrow key walked the bar to a neighbouring menu: that menu's trigger has focus, and this menu's trigger must not take it back. */
	const walked = React.useRef(false);
	const latest = React.useRef({
		finalFocus,
		root,
		menu
	});
	useIsoLayoutEffect(() => {
		latest.current = {
			finalFocus,
			root,
			menu
		};
	});
	const initialFocus = useStableCallback(() => {
		const { root: current, menu: currentMenu } = latest.current;
		const wanted = internals.pendingFocus.current ?? menuFocusOnOpen({
			reason: current.openReason,
			method: current.openMethod,
			nested
		});
		internals.pendingFocus.current = null;
		const input = currentMenu.filter?.inputRef.current;
		if (input && current.openMethod !== "touch" && current.openMethod !== "pen" && wanted !== "none") {
			const entries = registry.getEntries();
			const first = wanted === "last" ? entries[entries.length - 1] : wanted === "first" || currentMenu.filter?.autoHighlight === "always" ? entries[0] : void 0;
			currentMenu.highlight(first?.element ?? null, false);
			return input;
		}
		if (wanted === "none") return false;
		if (wanted === "popup") return current.popupElement ?? true;
		const entries = registry.getEntries();
		const target = wanted === "last" ? entries[entries.length - 1] : entries[0];
		if (!target) return current.popupElement ?? true;
		currentMenu.highlight(target.element, false);
		return target.element;
	});
	const returnFocus = () => {
		const { finalFocus: wanted, root: current } = latest.current;
		if (walked.current) {
			walked.current = false;
			return wanted === void 0 ? false : resolveFinalFocus(wanted, current.openMethod ?? "", null) ?? false;
		}
		if (current.openReason === "outside-press" || current.openReason === "focus-out" || current.openReason === "sibling-open" || current.openReason === "trigger-hover") return wanted === void 0 ? false : resolveFinalFocus(wanted, current.openMethod ?? "", null) ?? false;
		const byDefault = contextMenu ? contextMenu.restoreFocus.current : current.triggerElement;
		return resolveFinalFocus(wanted, current.openMethod ?? "", byDefault) ?? false;
	};
	useFocusTrap({
		enabled: root.open,
		container: root.popupElement,
		trap: contextMenu !== null,
		layer: menu.layer,
		initialFocus: false,
		returnFocus
	});
	const popupElement = root.popupElement;
	useIsoLayoutEffect(() => {
		if (root.open) walked.current = false;
	}, [root.open]);
	const activeTriggerId = root.triggerId;
	useIsoLayoutEffect(() => {
		if (!root.open || !popupElement) return void 0;
		const view = popupElement.ownerDocument.defaultView ?? window;
		const frame = view.requestAnimationFrame(() => {
			const target = initialFocus();
			const element = target === true ? popupElement : target;
			if (element && element.ownerDocument.activeElement !== element) element.focus({ preventScroll: true });
		});
		return () => view.cancelAnimationFrame(frame);
	}, [
		root.open,
		popupElement,
		initialFocus,
		activeTriggerId
	]);
	useInertOutside(root.open && contextMenu !== null, root.popupElement?.closest(`[data-kitora-portal]`) ?? root.popupElement);
	usePopupHover(menu.hover, root.popupElement, nested || menu.hoverTrigger.current && menu.hoverLive);
	/** The item Space went down on: it activates when Space comes up on it (a button's Space). */
	const spacePending = React.useRef(null);
	const onKeyUp = (event) => {
		if (event.key !== " ") return;
		const item = spacePending.current;
		spacePending.current = null;
		if (item && event.target === item && !menu.typing()) item.click();
	};
	const onKeyDown = (event) => {
		menu.escapeFromReact(event);
		if (event.defaultPrevented || event.isPropagationStopped()) return;
		const target = event.target;
		if (!isElementNode(target) || !event.currentTarget.contains(target)) return;
		if (menu.filter && target === menu.filter.inputRef.current) return;
		const entries = registry.getEntries();
		const current = entries.findIndex((entry) => entry.element === internals.highlightedRef.current);
		const native = event.nativeEvent;
		const printable = event.key.length === 1 && !event.ctrlKey && !event.metaKey && !event.altKey;
		if (printable && menu.filter && event.key !== " ") return;
		if (printable && (event.key !== " " || menu.typing())) {
			const next = internals.typeahead.current.next(event.key, current, {
				count: entries.length,
				labelAt: (index) => entries[index]?.meta.label ?? entries[index]?.element.textContent ?? "",
				disabled: "focusable"
			});
			if (event.key === " ") event.preventDefault();
			if (next !== null && entries[next]) menu.highlight(entries[next].element);
			return;
		}
		const entry = current >= 0 ? entries[current] : void 0;
		const command = menuKeyCommand(event, {
			orientation: menu.orientation,
			dir: rtl ? "rtl" : "ltr",
			nested,
			onSubmenuTrigger: entry?.meta.openSubmenu !== void 0 && !entry.meta.disabled,
			menubar: menubar?.orientation
		});
		if (!command) return;
		switch (command.kind) {
			case "move": {
				event.preventDefault();
				const next = menuMoveIndex(command.move, current, {
					count: entries.length,
					loop: internals.loopFocus
				});
				if (next !== null && entries[next]) menu.highlight(entries[next].element);
				return;
			}
			case "open-submenu":
				event.preventDefault();
				entry?.meta.openSubmenu?.("list-navigation", native);
				return;
			case "close-submenu":
				event.preventDefault();
				event.stopPropagation();
				root.setOpen(false, createChangeEventDetails("list-navigation", native));
				return;
			case "edge": {
				const trigger = root.triggerElement;
				const target = menubar && trigger ? menubar.neighbour(trigger, command.step) : null;
				event.preventDefault();
				if (!target) return;
				event.stopPropagation();
				walked.current = true;
				menu.close(createChangeEventDetails("list-navigation", native));
				target.focus();
				return;
			}
			case "close-menu":
				event.preventDefault();
				event.stopPropagation();
				menubar?.endOpen();
				menu.close(createChangeEventDetails("list-navigation", native));
				return;
			case "activate": {
				const item = isHtmlElementNode(target) && target.matches("[role^=menuitem]") ? target : entry?.element;
				if (!item) return;
				event.preventDefault();
				if (event.repeat) return;
				if (command.key === "Enter") item.click();
				else spacePending.current = item;
				return;
			}
			default: return;
		}
	};
	const filter = menu.filter;
	const [header, setHeader] = React.useState(null);
	const [footer, setFooter] = React.useState(null);
	const listRef = React.useRef(null);
	const listId = `${root.popupId}-list`;
	const slots = React.useMemo(() => ({
		header,
		footer,
		listId
	}), [
		header,
		footer,
		listId
	]);
	useMenuFilterEffects(menu, internals, listRef);
	const state = {
		open: root.open,
		side: positioner.side,
		align: positioner.align,
		nested,
		instant: root.instantType,
		transitionStatus: root.transitionStatus
	};
	const elementProps = omitRenderProps(rest);
	const labelledBy = contextMenu ? void 0 : root.triggerElement?.id || void 0;
	const orientationAttr = menu.orientation === "horizontal" ? "horizontal" : "vertical";
	const filteredProps = filter ? {
		role: "dialog",
		children: /* @__PURE__ */ jsxs(Fragment$1, { children: [
			/* @__PURE__ */ jsx("div", {
				"data-menu-filter-header": "",
				ref: setHeader
			}),
			/* @__PURE__ */ jsx("div", {
				ref: listRef,
				id: listId,
				role: "menu",
				"aria-labelledby": labelledBy,
				"aria-orientation": orientationAttr,
				"data-menu-list": "",
				children: componentProps.children
			}),
			/* @__PURE__ */ jsx("div", {
				"data-menu-filter-footer": "",
				ref: setFooter
			})
		] })
	} : {
		role: "menu",
		"aria-orientation": orientationAttr
	};
	const element = useRenderElement("div", componentProps, {
		state,
		ref: [
			ref,
			root.presence.ref,
			root.setPopupElement
		],
		props: [
			{
				id: root.popupId,
				role: filteredProps.role,
				tabIndex: -1,
				"aria-labelledby": labelledBy,
				..."aria-orientation" in filteredProps ? { "aria-orientation": filteredProps["aria-orientation"] } : {},
				onKeyDown,
				onKeyUp,
				onFocus: menu.markFocus,
				onClick: menu.commitHover,
				...menu.layer.reactTreeProps
			},
			startingStyle(root.transitionStatus),
			elementProps,
			filter ? { children: filteredProps.children } : {}
		],
		stateAttributesMapping: popupMapping
	});
	return /* @__PURE__ */ jsx(LayerParentProvider, {
		layer: menu.layer,
		children: /* @__PURE__ */ jsx(MenubarContext.Provider, {
			value: null,
			children: /* @__PURE__ */ jsx(MenuFilterSlotsContext.Provider, {
				value: filter ? slots : null,
				children: element
			})
		})
	});
}
if (process.env.NODE_ENV !== "production") MenuPopup.displayName = "MenuPopup";
/**
* What a searchable menu does as its text changes, once the items have re-registered (hidden items unregister):
* - the highlight goes to the first match when `autoHighlight` asks for it, and leaves an item that no longer matches;
* - a separator with no shown item on one side of it (up to the next separator or the end) hides.
*/
function useMenuFilterEffects(menu, internals, listRef) {
	const { filter, registry, root } = menu;
	const entries = registry.entries;
	const query = filter?.query ?? "";
	const lastQuery = React.useRef(query);
	useIsoLayoutEffect(() => {
		if (!filter || !root.open) {
			lastQuery.current = query;
			return;
		}
		const changed = lastQuery.current !== query;
		lastQuery.current = query;
		const current = internals.highlightedRef.current;
		const stillShown = current !== null && entries.some((entry) => entry.element === current);
		if ((filter.autoHighlight === "always" || filter.autoHighlight === true && query !== "") && (changed || !stillShown)) menu.highlight(entries[0]?.element ?? null, false);
		else if (current && !stillShown) menu.highlight(null, false);
	}, [
		filter,
		root.open,
		query,
		entries,
		menu,
		internals
	]);
	useIsoLayoutEffect(() => {
		const list = listRef.current;
		if (!filter || !list) return;
		const shown = entries.map((entry) => entry.element);
		const holdsShownItem = (element) => shown.some((item) => element === item || element.contains(item));
		const sideHasItem = (separator, step) => {
			for (let sibling = separator[step]; sibling; sibling = sibling[step]) {
				if (sibling.getAttribute("role") === "separator") return false;
				if (holdsShownItem(sibling)) return true;
			}
			return false;
		};
		for (const separator of list.querySelectorAll("[role=\"separator\"]")) separator.hidden = query !== "" && !(sideHasItem(separator, "previousElementSibling") && sideHasItem(separator, "nextElementSibling"));
	}, [
		filter,
		query,
		entries,
		listRef
	]);
}
/** An arrow pointing at the trigger (or, in a context menu, at the point the menu opened at). Renders a `<div>`. */
function MenuArrow(props) {
	return useArrow("Menu.Arrow", useMenuContext("Menu.Arrow").root, props);
}
if (process.env.NODE_ENV !== "production") MenuArrow.displayName = "MenuArrow";
/** An overlay displayed beneath the menu popup. Renders a `<div>`. */
function MenuBackdrop(props) {
	const menu = useMenuContext("Menu.Backdrop");
	const top = topMenu(menu);
	return usePopupBackdrop(menu.root, props, top.parent.type === "context-menu" ? top.parent.context.backdropRef : void 0);
}
if (process.env.NODE_ENV !== "production") MenuBackdrop.displayName = "MenuBackdrop";
/**
* A viewport for content that animates when one menu is opened by several triggers (`handle` and `payload`). Put it inside the popup, around
* the items. Renders a `<div>`.
*/
function MenuViewport(props) {
	return usePopupViewportElement("Menu.Viewport", useMenuContext("Menu.Viewport").root, props);
}
if (process.env.NODE_ENV !== "production") MenuViewport.displayName = "MenuViewport";
/** Registers an item with its menu and gives it the item behaviour: highlight, hover, activation, the press-drag release. */
function useMenuItem(menu, behaviour) {
	const [element, setElement] = React.useState(null);
	const { register } = menu.registry;
	const meta = React.useMemo(() => ({
		label: behaviour.label,
		disabled: behaviour.disabled,
		openSubmenu: behaviour.openSubmenu
	}), [
		behaviour.label,
		behaviour.disabled,
		behaviour.openSubmenu
	]);
	const filter = menu.filter;
	const [text, setText] = React.useState("");
	useIsoLayoutEffect(() => {
		if (!filter || behaviour.label !== void 0 || !element) return;
		const content = element.textContent ?? "";
		if (content !== text) setText(content);
	});
	const shown = !filter || filter.matches(behaviour.label ?? text);
	const skipped = behaviour.disabled && behaviour.focusableWhenDisabled === false || !shown;
	useIsoLayoutEffect(() => element && !skipped ? register(element, meta) : void 0, [
		element,
		register,
		meta,
		skipped
	]);
	const highlighted = element !== null && menu.highlighted === element;
	const latest = React.useRef(behaviour);
	useIsoLayoutEffect(() => {
		latest.current = behaviour;
	});
	const top = topMenu(menu);
	const contextMenu = top.parent.type === "context-menu" ? top.parent.context : null;
	const firstShown = filter !== null && menu.highlighted === null && element !== null && menu.registry.entries[0]?.element === element;
	return {
		element,
		setElement,
		highlighted,
		props: {
			tabIndex: highlighted || firstShown ? 0 : -1,
			"aria-disabled": behaviour.disabled || void 0,
			hidden: shown ? void 0 : true,
			onFocus(event) {
				if (!skipped && menu.highlighted !== event.currentTarget) menu.highlight(event.currentTarget, false);
				behaviour.onFocus?.();
			},
			onMouseMove(event) {
				if (menu.childInTransit()) return;
				menu.signal({
					type: "item-hover",
					target: event.currentTarget
				});
				if (!skipped && menu.highlightItemOnHover && menu.highlighted !== event.currentTarget) menu.highlight(event.currentTarget);
			},
			onPointerLeave(event) {
				if (event.pointerType !== "mouse" || !menu.highlightItemOnHover || menu.highlighted !== event.currentTarget) return;
				if (behaviour.openSubmenu && menu.root.open && isElementNode(event.relatedTarget) && event.relatedTarget.closest("[role=menu]") !== event.currentTarget.closest("[role=menu]")) return;
				menu.highlight(null);
			},
			onClick(event) {
				const current = latest.current;
				if (current.disabled) {
					event.preventDefault();
					return;
				}
				if (current.openSubmenu) {
					current.openSubmenu("trigger-press", event.nativeEvent);
					return;
				}
				const details = createChangeEventDetails("item-press", event.nativeEvent);
				if (current.onActivate && !current.onActivate(event, details)) return;
				if (closesOnActivate(current.kind, current.closeOnClick)) menu.closeTree(details);
			},
			onMouseUp(event) {
				const current = latest.current;
				if (contextMenu) {
					const start = contextMenu.initialPoint.current;
					contextMenu.initialPoint.current = null;
					if (start && Math.abs(event.clientX - start.x) <= 1 && Math.abs(event.clientY - start.y) <= 1) return;
					if (!isMac() && event.button === 2) return;
					if (!(contextMenu.allowMouseUp.current && event.button === 2)) return;
				} else if (!menu.allowMouseUp.current) return;
				if (current.openSubmenu || current.disabled) return;
				event.currentTarget.click();
			}
		}
	};
}
/** An action in the menu. Renders a `<div role="menuitem">`. */
function MenuItem(componentProps) {
	const { label, disabled = false, focusableWhenDisabled = true, closeOnClick = true, nativeButton = false, id: idProp, ref, ...rest } = componentProps;
	const menu = useMenuContext("Menu.Item");
	const id = useId$1(idProp);
	const item = useMenuItem(menu, {
		kind: "item",
		label,
		disabled,
		focusableWhenDisabled,
		closeOnClick
	});
	const state = {
		disabled,
		highlighted: item.highlighted
	};
	return useRenderElement("div", componentProps, {
		state,
		ref: [ref, item.setElement],
		props: [
			{
				id,
				role: "menuitem",
				...nativeButtonProps(nativeButton)
			},
			item.props,
			omitRenderProps(rest),
			disabledGuard(disabled)
		]
	});
}
if (process.env.NODE_ENV !== "production") MenuItem.displayName = "MenuItem";
/** A link in the menu: navigates to a page or a section. Renders an `<a role="menuitem">` that takes the highlight, typeahead and keys of an item. */
function MenuLinkItem(componentProps) {
	const { label, closeOnClick = false, id: idProp, ref, ...rest } = componentProps;
	const menu = useMenuContext("Menu.LinkItem");
	const id = useId$1(idProp);
	const item = useMenuItem(menu, {
		kind: "item",
		label,
		disabled: false,
		closeOnClick
	});
	const state = { highlighted: item.highlighted };
	return useRenderElement("a", componentProps, {
		state,
		ref: [ref, item.setElement],
		props: [
			{
				id,
				role: "menuitem"
			},
			item.props,
			omitRenderProps(rest)
		]
	});
}
if (process.env.NODE_ENV !== "production") MenuLinkItem.displayName = "MenuLinkItem";
/**
* A disabled item stays focusable (it can be highlighted) but nothing it would do on a press runs: not the host's
* `onClick`, not the menu's. The menu handles Enter and Space itself (the popup's key table), so an item needs no
* button behaviour of its own.
*/
function disabledGuard(disabled) {
	return (merged) => disabled ? {
		...merged,
		onClick: (event) => event.preventDefault(),
		onMouseUp: void 0
	} : merged;
}
/** An item rendered as a native `<button>` must not submit a form. */
function nativeButtonProps(nativeButton) {
	return nativeButton ? { type: "button" } : {};
}
const itemMapping = {
	checked(value) {
		return value ? { "data-checked": "" } : { "data-unchecked": "" };
	},
	...transitionStatusMapping
};
const CheckboxItemContext = /* @__PURE__ */ React.createContext(null);
/** A checkbox in the menu. Renders a `<div role="menuitemcheckbox">`. */
function MenuCheckboxItem(componentProps) {
	const { label, disabled = false, focusableWhenDisabled = true, checked: checkedProp, defaultChecked, onCheckedChange, closeOnClick = false, nativeButton = false, id: idProp, ref, ...rest } = componentProps;
	const menu = useMenuContext("Menu.CheckboxItem");
	const id = useId$1(idProp);
	const [checked, setChecked] = useControlled({
		controlled: checkedProp,
		default: defaultChecked ?? false,
		name: "MenuCheckboxItem",
		state: "checked"
	});
	const item = useMenuItem(menu, {
		kind: "checkbox",
		label,
		disabled,
		focusableWhenDisabled,
		closeOnClick,
		onActivate: useStableCallback((_event, details) => {
			onCheckedChange?.(!checked, details);
			if (details.isCanceled) return false;
			setChecked(!checked);
			return true;
		})
	});
	const state = React.useMemo(() => ({
		disabled,
		highlighted: item.highlighted,
		checked
	}), [
		disabled,
		item.highlighted,
		checked
	]);
	const element = useRenderElement("div", componentProps, {
		state,
		ref: [ref, item.setElement],
		props: [
			{
				id,
				role: "menuitemcheckbox",
				"aria-checked": checked,
				...nativeButtonProps(nativeButton)
			},
			item.props,
			omitRenderProps(rest),
			disabledGuard(disabled)
		],
		stateAttributesMapping: itemMapping
	});
	return /* @__PURE__ */ jsx(CheckboxItemContext.Provider, {
		value: state,
		children: element
	});
}
if (process.env.NODE_ENV !== "production") MenuCheckboxItem.displayName = "MenuCheckboxItem";
function useIndicator(item, componentProps) {
	const { keepMounted = false, ref, ...rest } = componentProps;
	const presence = usePresence(item.checked);
	const transitionStatus = transitionStatusOfPresence(presence.state);
	const state = {
		...item,
		transitionStatus
	};
	return useRenderElement("span", componentProps, {
		state,
		ref: [ref, presence.ref],
		props: [{ "aria-hidden": true }, omitRenderProps(rest)],
		stateAttributesMapping: itemMapping,
		enabled: keepMounted || presence.mounted
	});
}
/** Shows whether its checkbox item is ticked. Renders a `<span>` while ticked. */
function MenuCheckboxItemIndicator(componentProps) {
	const item = React.useContext(CheckboxItemContext);
	if (!item) throw new Error("kitora: <Menu.CheckboxItemIndicator> must be used within <Menu.CheckboxItem>.");
	return useIndicator(item, componentProps);
}
if (process.env.NODE_ENV !== "production") MenuCheckboxItemIndicator.displayName = "MenuCheckboxItemIndicator";
const RadioGroupContext = /* @__PURE__ */ React.createContext(null);
/** Groups radio items: one of them is picked. Renders a `<div role="group">`. */
function MenuRadioGroup(componentProps) {
	const { value: valueProp, defaultValue, onValueChange, disabled = false, ref, ...rest } = componentProps;
	const [value, setValueState] = useControlled({
		controlled: valueProp,
		default: defaultValue,
		name: "MenuRadioGroup",
		state: "value"
	});
	const setValue = useStableCallback((next, details) => {
		onValueChange?.(next, details);
		if (details.isCanceled) return false;
		setValueState(next);
		return true;
	});
	const context = React.useMemo(() => ({
		value,
		setValue,
		disabled
	}), [
		value,
		setValue,
		disabled
	]);
	const element = useRenderElement("div", componentProps, {
		state: { disabled },
		ref,
		props: [{
			role: "group",
			"aria-disabled": disabled || void 0
		}, omitRenderProps(rest)]
	});
	return /* @__PURE__ */ jsx(RadioGroupContext.Provider, {
		value: context,
		children: element
	});
}
if (process.env.NODE_ENV !== "production") MenuRadioGroup.displayName = "MenuRadioGroup";
const RadioItemContext = /* @__PURE__ */ React.createContext(null);
/** One choice of a radio group in the menu. Renders a `<div role="menuitemradio">`. */
function MenuRadioItem(componentProps) {
	const { value, label, disabled: disabledProp = false, focusableWhenDisabled = true, closeOnClick = false, nativeButton = false, id: idProp, ref, ...rest } = componentProps;
	const menu = useMenuContext("Menu.RadioItem");
	const group = React.useContext(RadioGroupContext);
	if (!group) throw new Error("kitora: <Menu.RadioItem> must be used within <Menu.RadioGroup>.");
	const id = useId$1(idProp);
	const disabled = group.disabled || disabledProp;
	const checked = Object.is(group.value, value);
	const item = useMenuItem(menu, {
		kind: "radio",
		label,
		disabled,
		focusableWhenDisabled,
		closeOnClick,
		onActivate: useStableCallback((_event, details) => group.setValue(value, details))
	});
	const state = React.useMemo(() => ({
		disabled,
		highlighted: item.highlighted,
		checked
	}), [
		disabled,
		item.highlighted,
		checked
	]);
	const element = useRenderElement("div", componentProps, {
		state,
		ref: [ref, item.setElement],
		props: [
			{
				id,
				role: "menuitemradio",
				"aria-checked": checked,
				...nativeButtonProps(nativeButton)
			},
			item.props,
			omitRenderProps(rest),
			disabledGuard(disabled)
		],
		stateAttributesMapping: itemMapping
	});
	return /* @__PURE__ */ jsx(RadioItemContext.Provider, {
		value: state,
		children: element
	});
}
if (process.env.NODE_ENV !== "production") MenuRadioItem.displayName = "MenuRadioItem";
/** Shows whether its radio item is picked. Renders a `<span>` while picked. */
function MenuRadioItemIndicator(componentProps) {
	const item = React.useContext(RadioItemContext);
	if (!item) throw new Error("kitora: <Menu.RadioItemIndicator> must be used within <Menu.RadioItem>.");
	return useIndicator(item, componentProps);
}
if (process.env.NODE_ENV !== "production") MenuRadioItemIndicator.displayName = "MenuRadioItemIndicator";
const GroupContext = /* @__PURE__ */ React.createContext(null);
/** Groups related items; its `GroupLabel` names it. Renders a `<div role="group">`. */
function MenuGroup(componentProps) {
	const { ref, ...rest } = componentProps;
	const [labelId, setLabelId] = React.useState(void 0);
	const menu = React.useContext(MenuContext);
	const [groupElement, setGroupElement] = React.useState(null);
	const filter = menu?.filter ?? null;
	const hidden = filter !== null && menu !== null && filter.query !== "" && groupElement !== null && !menu.registry.entries.some((entry) => groupElement.contains(entry.element));
	const element = useRenderElement("div", componentProps, {
		ref: [ref, setGroupElement],
		props: [{
			role: "group",
			"aria-labelledby": labelId,
			hidden: hidden || void 0
		}, omitRenderProps(rest)]
	});
	return /* @__PURE__ */ jsx(GroupContext.Provider, {
		value: setLabelId,
		children: element
	});
}
if (process.env.NODE_ENV !== "production") MenuGroup.displayName = "MenuGroup";
/** The label of a `Group`. Renders a `<div>`. */
function MenuGroupLabel(componentProps) {
	const { id: idProp, ref, ...rest } = componentProps;
	const setLabelId = React.useContext(GroupContext);
	if (!setLabelId) throw new Error("kitora: <Menu.GroupLabel> must be used within <Menu.Group>.");
	const id = useId$1(idProp);
	useIsoLayoutEffect(() => {
		setLabelId(id);
		return () => setLabelId(void 0);
	}, [id, setLabelId]);
	return useRenderElement("div", componentProps, {
		ref,
		props: [{
			id,
			role: "presentation"
		}, omitRenderProps(rest)]
	});
}
if (process.env.NODE_ENV !== "production") MenuGroupLabel.displayName = "MenuGroupLabel";
/** A submenu: groups its `SubmenuTrigger` (an item of this menu) and its own popup. Renders no element of its own. */
function MenuSubmenuRoot(props) {
	const parentMenu = useMenuContext("Menu.SubmenuRoot");
	const parent = React.useMemo(() => ({
		type: "menu",
		menu: parentMenu
	}), [parentMenu]);
	return /* @__PURE__ */ jsx(SubmenuParentContext.Provider, {
		value: parentMenu,
		children: /* @__PURE__ */ jsx(MenuRootImpl, {
			props,
			parent
		})
	});
}
if (process.env.NODE_ENV !== "production") MenuSubmenuRoot.displayName = "MenuSubmenuRoot";
/** The item that opens a submenu. Renders a `<div role="menuitem" aria-haspopup="menu">`. */
function MenuSubmenuTrigger(componentProps) {
	const { label, disabled: disabledProp = false, focusableWhenDisabled = true, openOnHover = true, delay = 100, closeDelay = 0, nativeButton = false, id: idProp, ref, ...rest } = componentProps;
	const submenu = useMenuContext("Menu.SubmenuTrigger");
	const parentMenu = React.useContext(SubmenuParentContext);
	if (!parentMenu || submenu.parent.type !== "menu") throw new Error("kitora: <Menu.SubmenuTrigger> must be placed in <Menu.SubmenuRoot>.");
	const { root } = submenu;
	const disabled = disabledProp || submenu.disabled;
	const id = useId$1(idProp);
	const openSubmenu = useStableCallback((reason, event) => {
		if (root.open) {
			const first = submenu.registry.getEntries()[0];
			if (first) submenu.highlight(first.element);
			return;
		}
		const trigger = root.triggerElement ?? void 0;
		const method = reason === "list-navigation" || event.detail === 0 ? "keyboard" : "mouse";
		submenu.openWith(createChangeEventDetails(reason, event, trigger), menuFocusOnOpen({
			reason,
			method,
			nested: true
		}));
	});
	const item = useMenuItem(parentMenu, {
		kind: "item",
		label,
		disabled,
		focusableWhenDisabled,
		closeOnClick: false,
		openSubmenu: disabled ? void 0 : openSubmenu,
		onFocus: submenu.markFocus
	});
	useIsoLayoutEffect(() => item.element ? root.registerTrigger(item.element) : void 0, [item.element, root.registerTrigger]);
	useIsoLayoutEffect(() => {
		submenu.hover.config.current = {
			restMs: delay,
			openDelay: delay,
			closeDelay,
			safePolygon: true
		};
	});
	useTriggerHover(submenu.hover, item.element, openOnHover && !disabled);
	const state = {
		disabled,
		highlighted: item.highlighted,
		open: root.open
	};
	return useRenderElement("div", componentProps, {
		state,
		ref: [ref, item.setElement],
		props: [
			{
				id,
				role: "menuitem",
				"aria-haspopup": "menu",
				"aria-expanded": root.open,
				"aria-controls": root.open ? root.popupId : void 0,
				...nativeButtonProps(nativeButton)
			},
			item.props,
			omitRenderProps(rest),
			{
				tabIndex: root.open || item.highlighted ? 0 : -1,
				onBlur(event) {
					if (parentMenu.highlighted === event.currentTarget) parentMenu.highlight(null, false);
				}
			},
			disabledGuard(disabled)
		],
		stateAttributesMapping: triggerOpenStateMapping
	});
}
if (process.env.NODE_ENV !== "production") MenuSubmenuTrigger.displayName = "MenuSubmenuTrigger";
//#endregion
export { MenuArrow, MenuBackdrop, MenuCheckboxItem, MenuCheckboxItemIndicator, MenuGroup, MenuGroupLabel, MenuHandle, MenuItem, MenuLinkItem, MenuPopup, MenuPortal, MenuPositioner, MenuRadioGroup, MenuRadioItem, MenuRadioItemIndicator, MenuRoot, MenuRootImpl, MenuSubmenuRoot, MenuSubmenuTrigger, MenuTrigger, MenuViewport, createMenuHandle, useMenuContext as useMenuPartsContext };
