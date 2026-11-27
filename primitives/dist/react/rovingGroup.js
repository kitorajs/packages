"use client";
import { listIndex } from "../core/roving/nav.js";
import { groupMoveTarget, groupTabStop, isGroupMoveKey } from "../core/roving/tab-stop.js";
import { useIsoLayoutEffect } from "./useIsoLayoutEffect.js";
import { useDirection } from "./direction.js";
import { useId as useId$1 } from "./useId.js";
import { useItemRegistry } from "./useItemRegistry.js";
import * as React from "react";
//#region src/react/rovingGroup.tsx
/** The group side: registry, tab stop, arrow keys. */
function useRovingGroup(params) {
	const { orientation, loop, homeEnd, ignoreShift = false, handlePrevented = false, forgetFocusOnLeave = false, keepsKey, onMove } = params;
	const dir = useDirection();
	const registry = useItemRegistry();
	const { register: registerElement } = registry;
	const items = React.useMemo(() => registry.entries.map((entry) => entry.meta), [registry.entries]);
	const [focusedId, setFocusedId] = React.useState(null);
	const onMoveRef = React.useRef(onMove);
	onMoveRef.current = onMove;
	const keepsKeyRef = React.useRef(keepsKey);
	keepsKeyRef.current = keepsKey;
	const register = React.useCallback((item) => {
		if (item.element === null) return () => {};
		return registerElement(item.element, item);
	}, [registerElement]);
	let tabStopId;
	if (items.length > 0) {
		const index = groupTabStop(items.length, (i) => items[i]?.disabled ?? true, [items.findIndex((i) => i.id === focusedId), items.findIndex((i) => i.checked && !i.disabled)]);
		tabStopId = index === null ? null : items[index]?.id ?? null;
	}
	const onKeyDown = (event) => {
		if (event.defaultPrevented && !handlePrevented) return;
		const items = registry.getEntries().map((entry) => entry.meta);
		const current = items.findIndex((i) => i.element === event.target);
		if (current < 0) return;
		const key = ignoreShift ? {
			key: event.key,
			ctrlKey: event.ctrlKey,
			altKey: event.altKey,
			metaKey: event.metaKey
		} : event;
		const nav = {
			orientation,
			dir,
			homeEnd
		};
		if (!isGroupMoveKey(key, nav)) return;
		if (keepsKeyRef.current?.(event)) return;
		event.preventDefault();
		const target = groupMoveTarget(key, current, {
			...nav,
			loop,
			count: items.length,
			isDisabled: (i) => items[i]?.disabled ?? true
		});
		const item = target === null ? void 0 : items[target];
		if (!item) return;
		item.element.focus();
		setFocusedId(item.id);
		onMoveRef.current?.(item, event, {
			index: target,
			items
		});
	};
	const onBlur = (event) => {
		if (!forgetFocusOnLeave) return;
		const next = event.relatedTarget;
		if (next instanceof Node && event.currentTarget.contains(next)) return;
		setFocusedId(null);
	};
	const neighbour = React.useCallback((element, step) => {
		const items = registry.getEntries().map((entry) => entry.meta);
		const current = items.findIndex((i) => i.element === element);
		if (current < 0) return null;
		const target = listIndex(step === 1 ? "next" : "prev", current, {
			count: items.length,
			loop,
			isDisabled: (i) => items[i]?.disabled ?? true
		});
		return target === null || target === current ? null : items[target]?.element ?? null;
	}, [registry, loop]);
	const group = React.useMemo(() => ({
		register,
		tabStopId,
		setFocusedId
	}), [register, tabStopId]);
	return {
		rootProps: {
			onKeyDown,
			onBlur
		},
		group,
		neighbour
	};
}
/**
* The item side. With no group (`group` undefined) the item is a plain control: no `tabIndex` of its own.
* `value` is handed back to the group's `onMove` so a radio group knows what to select.
*/
function useRovingItem(group, params) {
	const { disabled, checked = false, value } = params;
	const id = useId$1();
	const elementRef = React.useRef(null);
	const ref = React.useCallback((element) => {
		elementRef.current = element;
	}, []);
	const register = group?.register;
	useIsoLayoutEffect(() => {
		if (!register) return void 0;
		return register({
			id,
			element: elementRef.current,
			disabled,
			checked,
			value
		});
	}, [
		register,
		id,
		disabled,
		checked,
		value
	]);
	const setFocusedId = group?.setFocusedId;
	const onFocus = React.useCallback(() => setFocusedId?.(id), [setFocusedId, id]);
	if (!group) return {
		ref,
		tabIndex: void 0,
		onFocus
	};
	return {
		ref,
		tabIndex: group.tabStopId === void 0 ? 0 : group.tabStopId === id ? 0 : -1,
		onFocus
	};
}
/**
* True below an element that is already an item of its group and renders another part that would register the same element again (`Toolbar.Button`
* with `render={<Toggle />}`): the inner part leaves the registration to the outer one, so one element is one stop of the group.
*/
const RovingClaimContext = /* @__PURE__ */ React.createContext(false);
if (process.env.NODE_ENV !== "production") RovingClaimContext.displayName = "RovingClaimContext";
/** Wrap the element an item renders in this so the parts it renders through `render` do not register it a second time. */
const RovingClaimProvider = RovingClaimContext.Provider;
/** Whether an enclosing item has claimed the element this part renders. */
function useRovingClaim() {
	return React.useContext(RovingClaimContext);
}
//#endregion
export { RovingClaimProvider, useRovingClaim, useRovingGroup, useRovingItem };
