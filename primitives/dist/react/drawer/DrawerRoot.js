"use client";
import { useStableCallback } from "../useStableCallback.js";
import { useId as useId$1 } from "../useId.js";
import { createChangeEventDetails } from "../eventDetails.js";
import { useDialogRootContext } from "../dialog/context.js";
import { DialogRootBase } from "../dialog/DialogRoot.js";
import { DrawerRootContext, createNestedSwipeProgressStore, useParentDrawerContext } from "./context.js";
import { useDrawerProviderStore } from "./provider.js";
import * as React from "react";
import { Fragment as Fragment$1, jsx, jsxs } from "react/jsx-runtime";
//#region src/react/drawer/DrawerRoot.tsx
/** Groups all parts of the drawer. Renders no element of its own. */
function DrawerRoot(props) {
	const { swipeDirection = "down", snapToSequentialPoints = false, snapPoints, snapPoint: snapPointProp, defaultSnapPoint, onSnapPointChange: onSnapPointChangeProp, onOpenChange, indent = true, closeWatcher = true, children, ...dialogProps } = props;
	const parent = useParentDrawerContext();
	const notifyParentFrontmostHeight = parent?.onNestedFrontmostHeightChange;
	const notifyParentSwipeProgressChange = parent?.onNestedSwipeProgressChange;
	const notifyParentSwipingChange = parent?.onNestedSwipingChange;
	const notifyParentHasNestedDrawer = parent?.onNestedDrawerPresenceChange;
	const onSnapPointChange = useStableCallback(onSnapPointChangeProp);
	const resolvedDefault = defaultSnapPoint !== void 0 ? defaultSnapPoint : snapPoints?.[0] ?? null;
	const controlled = snapPointProp !== void 0;
	const [inner, setInner] = React.useState(resolvedDefault);
	const active = controlled ? snapPointProp : inner;
	const [popupHeight, setPopupHeight] = React.useState(0);
	const [frontmostHeight, setFrontmostHeight] = React.useState(0);
	const [hasNestedDrawer, setHasNestedDrawer] = React.useState(false);
	const [nestedSwiping, setNestedSwiping] = React.useState(false);
	const [nestedSwipeProgressStore] = React.useState(createNestedSwipeProgressStore);
	const nestedDrawerOpen = React.useRef(false);
	const setActiveSnapPoint = useStableCallback((next, details) => {
		const resolved = details ?? createChangeEventDetails("none");
		onSnapPointChange(next, resolved);
		if (resolved.isCanceled) return;
		setInner(next);
	});
	const resolvedActive = React.useMemo(() => {
		if (controlled) return active;
		if (!snapPoints || snapPoints.length === 0) return active;
		if (active === null || !snapPoints.some((point) => Object.is(point, active))) return resolvedDefault;
		return active;
	}, [
		active,
		controlled,
		resolvedDefault,
		snapPoints
	]);
	const onPopupHeightChange = useStableCallback((height) => {
		setPopupHeight(height);
		if (!nestedDrawerOpen.current && height > 0) setFrontmostHeight(height);
	});
	const onNestedFrontmostHeightChange = useStableCallback((height) => {
		if (height > 0) {
			nestedDrawerOpen.current = true;
			setFrontmostHeight(height);
			return;
		}
		nestedDrawerOpen.current = false;
		if (popupHeight > 0) setFrontmostHeight(popupHeight);
	});
	const onNestedDrawerPresenceChange = useStableCallback((present) => setHasNestedDrawer(present));
	const onNestedSwipeProgressChange = useStableCallback((progress) => {
		nestedSwipeProgressStore.set(progress);
		notifyParentSwipeProgressChange?.(progress);
	});
	const onNestedSwipingChange = useStableCallback((swiping) => {
		setNestedSwiping(swiping);
		notifyParentSwipingChange?.(swiping);
	});
	const handleOpenChange = useStableCallback((open, details) => {
		onOpenChange?.(open, details);
		if (details.isCanceled) return;
		if (!open && snapPoints && snapPoints.length > 0) setActiveSnapPoint(resolvedDefault, createChangeEventDetails(details.reason, details.event, details.trigger));
	});
	const value = React.useMemo(() => ({
		swipeDirection,
		snapToSequentialPoints,
		snapPoints,
		activeSnapPoint: resolvedActive,
		setActiveSnapPoint,
		indent,
		popupHeight,
		onPopupHeightChange,
		frontmostHeight,
		hasNestedDrawer,
		nestedSwiping,
		nestedSwipeProgressStore,
		onNestedDrawerPresenceChange,
		onNestedFrontmostHeightChange,
		onNestedSwipingChange,
		onNestedSwipeProgressChange,
		notifyParentFrontmostHeight,
		notifyParentSwipingChange,
		notifyParentSwipeProgressChange,
		notifyParentHasNestedDrawer
	}), [
		swipeDirection,
		snapToSequentialPoints,
		snapPoints,
		resolvedActive,
		setActiveSnapPoint,
		indent,
		popupHeight,
		onPopupHeightChange,
		frontmostHeight,
		hasNestedDrawer,
		nestedSwiping,
		nestedSwipeProgressStore,
		onNestedDrawerPresenceChange,
		onNestedFrontmostHeightChange,
		onNestedSwipingChange,
		onNestedSwipeProgressChange,
		notifyParentFrontmostHeight,
		notifyParentSwipingChange,
		notifyParentSwipeProgressChange,
		notifyParentHasNestedDrawer
	]);
	const reporter = /* @__PURE__ */ jsx(DrawerProviderReporter, { indent });
	const resolvedChildren = typeof children === "function" ? (arg) => /* @__PURE__ */ jsxs(Fragment$1, { children: [reporter, children(arg)] }) : /* @__PURE__ */ jsxs(Fragment$1, { children: [reporter, children] });
	return /* @__PURE__ */ jsx(DrawerRootContext, {
		value,
		children: /* @__PURE__ */ jsx(DialogRootBase, {
			...dialogProps,
			onOpenChange: handleOpenChange,
			role: "dialog",
			isDrawer: true,
			closeWatcher,
			children: resolvedChildren
		})
	});
}
/** Tells the nearest `Drawer.Provider` whether this drawer is open (it counts as indenting the page when `indent`), and forgets it on unmount. */
function DrawerProviderReporter({ indent }) {
	const drawerId = useId$1();
	const store = useDrawerProviderStore();
	const { open } = useDialogRootContext("Drawer.Root");
	React.useEffect(() => {
		if (!store) return void 0;
		return () => store.remove(drawerId);
	}, [store, drawerId]);
	React.useEffect(() => {
		store?.set(drawerId, open && indent);
	}, [
		store,
		drawerId,
		open,
		indent
	]);
	return null;
}
if (process.env.NODE_ENV !== "production") DrawerRoot.displayName = "DrawerRoot";
//#endregion
export { DrawerRoot };
