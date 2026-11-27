"use client";
import { TOAST_POSITIONS } from "../core/toast.js";
import { stackLayout } from "../core/stack.js";
import { LATERAL_SWIPE_DIRECTIONS, resolveSwipeDirections, swipeOpacity, swipeOutcomeBySpeed } from "../core/swipe.js";
import { pauseWhileHidden } from "../dom/visibility.js";
import { firstFocusableToast } from "../dom/hotkey.js";
import { useToast, useToasts } from "./context.js";
import { useControllableState } from "./controllable.js";
import { useCallback, useEffect, useId, useLayoutEffect, useMemo, useRef, useState } from "react";
import { useToastSwipe, useToastViewportInteractions } from "@kitora/primitives/react";
import { ANY_OVERLAY, useKeyboardOrLocal } from "@kitora/keyboard";
//#region src/react/region.ts
/** Distance a toast slides in from, as a percent of its own height. */
const ENTER_TRAVEL_PCT = 100;
/** How far a swiped toast flies past its width before it is gone. */
const FLY_OUT_RATIO = 1.2;
/** A leaving (not swiped) toast shrinks to this fraction of its slot scale. */
const EXIT_SCALE = .94;
/** Whether a toast position sits on the bottom edge of the screen. */
const isBottomPosition = (p) => p.startsWith("bottom");
const COARSE_POINTER_QUERY = "(pointer: coarse)";
/** Whether the primary pointer is coarse (a touch screen), following changes (a tablet docked to a keyboard); false where `matchMedia` is missing (a server, jsdom). */
function useCoarsePointer() {
	const [coarse, setCoarse] = useState(false);
	useEffect(() => {
		if (typeof matchMedia === "undefined") return;
		const query = matchMedia(COARSE_POINTER_QUERY);
		const sync = () => setCoarse(query.matches);
		sync();
		query.addEventListener("change", sync);
		return () => query.removeEventListener("change", sync);
	}, []);
	return coarse;
}
/** Prefix of the focus-toasts command each toaster registers with the keyboard kit. */
const FOCUS_TOASTS_COMMAND = "feedback.focusToasts";
/**
* Wires a toaster to the page: pauses every timer while the tab is hidden and
* binds the focus hotkey (`null` turns it off) through @kitora/keyboard, so
* the key joins the host's keymap (editor, cheatsheet, conflicts) when a
* `KeyboardProvider` is mounted and gets a private engine when not. Each
* toaster registers its own command, active only while one of its regions
* shows a toast, so several toasters on one page never fight over the key.
* Returns a ref callback factory that registers each position's list element.
*/
function useToasterBindings(toaster, hotkey = "F8") {
	const regions = useRef(/* @__PURE__ */ new Map());
	const keyboard = useKeyboardOrLocal();
	const commandId = `${FOCUS_TOASTS_COMMAND}:${useId()}`;
	useEffect(() => {
		if (typeof document === "undefined") return;
		return pauseWhileHidden(toaster.store, document);
	}, [toaster]);
	useEffect(() => {
		if (hotkey === null) return;
		const target = () => firstFocusableToast([...regions.current.values()]);
		const unregister = keyboard.register({ [commandId]: {
			title: "Focus notifications",
			category: "Notifications",
			run: () => target()?.focus()
		} }, "feedback");
		const handle = keyboard.keymap.add("default", [{
			key: hotkey,
			command: commandId,
			when: () => target() !== void 0,
			inputs: "allow",
			overlay: ANY_OVERLAY
		}], { source: "feedback" });
		return () => {
			handle.dispose();
			unregister();
		};
	}, [
		keyboard,
		hotkey,
		commandId
	]);
	return useCallback((position) => (el) => {
		if (el) regions.current.set(position, el);
		else regions.current.delete(position);
	}, []);
}
/** Positions that currently show at least one toast, in {@link TOAST_POSITIONS} order. */
function useToastPositions(toaster) {
	const toasts = useToasts(toaster);
	return TOAST_POSITIONS.filter((p) => toasts.some((t) => t.position === p && t.state !== "queued"));
}
/** One position's stack: which toasts show, where each sits, and the expand / pause behaviour. */
function useToastRegion({ position, toaster, expand = false, expanded: expandedProp, defaultExpanded = false, onExpandedChange }) {
	const fromContext = useToast();
	const instance = toaster ?? fromContext;
	const store = instance.store;
	const toasts = useToasts(instance);
	const [expandedState, setExpanded] = useControllableState({
		value: expandedProp,
		defaultValue: defaultExpanded,
		onChange: onExpandedChange
	});
	const [element, setElement] = useState(null);
	const [heights, setHeights] = useState({});
	const shown = useMemo(() => toasts.filter((t) => t.position === position && t.state !== "queued").reverse(), [toasts, position]);
	const live = shown.filter((t) => t.state === "active");
	const queued = toasts.filter((t) => t.position === position && t.state === "queued").length;
	const expanded = expand || expandedState;
	const layout = stackLayout({
		heights: live.map((t) => heights[t.id] ?? 0),
		expanded
	});
	const slots = new Map(live.map((t, i) => [t.id, layout.slots[i]]));
	const interactions = useToastViewportInteractions({
		store: store.viewer,
		element,
		scope: position,
		isEmpty: shown.length === 0,
		hasEndingToasts: shown.some((t) => t.state === "leaving"),
		onExpandedChange: setExpanded
	});
	const focused = interactions.focused;
	const urgent = focused ? [] : live.filter((t) => t.priority === "high");
	const reportHeight = useCallback((id, h) => setHeights((prev) => prev[id] === h ? prev : {
		...prev,
		[id]: h
	}), []);
	return {
		position,
		bottom: isBottomPosition(position),
		store,
		shown,
		focused,
		urgent,
		queued,
		expanded,
		paused: store.isPaused(),
		layout,
		slotOf: (id) => slots.get(id),
		reportHeight,
		setElement,
		listProps: {
			...interactions.props,
			tabIndex: -1,
			"aria-live": "polite",
			"aria-relevant": "additions text",
			"data-expanded": expanded ? "" : void 0,
			"data-position": position,
			style: {
				position: "relative",
				height: layout.height
			}
		}
	};
}
/** One toast: measures it for the stack, slides it in and out, swipes it away and closes it on Escape. */
function useToastItem({ toast: t, region, swipeDirections = LATERAL_SWIPE_DIRECTIONS }) {
	const { store, bottom, reportHeight } = region;
	const coarse = useCoarsePointer();
	const directions = resolveSwipeDirections(swipeDirections, region.position ?? (bottom ? "bottom-right" : "top-right"), coarse);
	const vertical = directions.includes("up") || directions.includes("down");
	const muted = t.priority === "high" && region.focused === false;
	const ref = useRef(null);
	const [mounted, setMounted] = useState(false);
	const slot = region.slotOf(t.id);
	const lastSlot = useRef(slot);
	if (slot) lastSlot.current = slot;
	const s = slot ?? lastSlot.current;
	const leaving = t.state === "leaving";
	useLayoutEffect(() => {
		const el = ref.current;
		if (!el) return;
		const measure = () => {
			const inner = el.firstElementChild;
			reportHeight(t.id, inner instanceof HTMLElement ? inner.offsetHeight : el.offsetHeight);
		};
		measure();
		if (typeof ResizeObserver === "undefined") return;
		const ro = new ResizeObserver(measure);
		if (el.firstElementChild) ro.observe(el.firstElementChild);
		return () => ro.disconnect();
	}, [t.id, reportHeight]);
	useEffect(() => {
		const id = requestAnimationFrame(() => setMounted(true));
		return () => cancelAnimationFrame(id);
	}, []);
	const close = useCallback((reason = "user") => store.dismiss(t.id, reason), [store, t.id]);
	const { snapshot, handlers } = useToastSwipe({
		element: () => ref.current,
		enabled: t.dismissible && !leaving,
		directions,
		onRelease: (info) => {
			return info.direction === "up" || info.direction === "down" ? swipeOutcomeBySpeed({
				dx: info.deltaY,
				speed: info.velocityY,
				width: ref.current?.offsetHeight ?? 0
			}) === "dismiss" : swipeOutcomeBySpeed({
				dx: info.deltaX,
				speed: info.velocityX,
				width: ref.current?.offsetWidth ?? 0
			}) === "dismiss";
		},
		onDismiss: () => close("swipe")
	});
	const dx = snapshot.offset.x - snapshot.initial.x;
	const dy = snapshot.offset.y - snapshot.initial.y;
	const alongY = snapshot.direction === "up" || snapshot.direction === "down";
	const flyOutX = snapshot.dismissed && !alongY ? Math.sign(dx) * (ref.current?.offsetWidth ?? 0) * FLY_OUT_RATIO : void 0;
	const flyOutY = snapshot.dismissed && alongY ? Math.sign(dy) * (ref.current?.offsetHeight ?? 0) * FLY_OUT_RATIO : void 0;
	const flyOut = flyOutX ?? flyOutY;
	const y = s ? bottom ? -s.offset : s.offset : 0;
	const x = flyOutX ?? dx;
	const swipeY = flyOutY ?? (alongY ? dy : 0);
	const scale = s?.scale ?? 1;
	const transform = !mounted ? `translateY(${bottom ? ENTER_TRAVEL_PCT : -100}%)` : leaving && flyOut === void 0 ? `translateY(${y}px) scale(${scale * EXIT_SCALE})` : `translate(${x}px, ${y + swipeY}px) scale(${scale})`;
	const opacity = !mounted || leaving ? 0 : dx !== 0 ? swipeOpacity(dx, ref.current?.offsetWidth ?? 0) : alongY && dy !== 0 ? swipeOpacity(dy, ref.current?.offsetHeight ?? 0) : s?.opacity ?? 1;
	const hidden = s?.hidden ?? false;
	return {
		ref,
		slot: s,
		leaving,
		hidden,
		swiping: snapshot.swiping,
		muted,
		close,
		itemProps: {
			"data-toast": "",
			"data-type": t.type,
			"data-state": t.state,
			"data-hidden": hidden ? "" : void 0,
			"data-swiping": snapshot.swiping ? "" : void 0,
			"data-priority": t.priority,
			"aria-hidden": muted ? true : void 0,
			"aria-atomic": true,
			tabIndex: hidden || leaving || muted ? -1 : 0,
			style: {
				position: "absolute",
				left: 0,
				right: 0,
				[bottom ? "bottom" : "top"]: 0,
				transform,
				opacity,
				height: s?.height,
				zIndex: s?.zIndex,
				transformOrigin: bottom ? "bottom center" : "top center",
				pointerEvents: hidden ? "none" : void 0,
				touchAction: vertical ? "none" : "pan-y"
			},
			onPointerDown: handlers.onPointerDown,
			onPointerMove: handlers.onPointerMove,
			onPointerUp: handlers.onPointerUp,
			onPointerCancel: handlers.onPointerCancel,
			onKeyDown: (e) => {
				if (e.key !== "Escape" || !t.dismissible) return;
				e.stopPropagation();
				const next = e.currentTarget.nextElementSibling ?? e.currentTarget.previousElementSibling;
				if (next instanceof HTMLElement && next.hasAttribute("data-toast")) next.focus();
				close("user");
			}
		}
	};
}
//#endregion
export { FOCUS_TOASTS_COMMAND, isBottomPosition, useCoarsePointer, useToastItem, useToastPositions, useToastRegion, useToasterBindings };
