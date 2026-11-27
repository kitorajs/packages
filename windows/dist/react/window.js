"use client";
import { KEYBOARD_REGION_ATTR } from "../core/vocabulary.js";
import { DEFAULT_MIN_SIZE } from "../core/constraints.js";
import { ALL_CAPABILITIES } from "../core/states.js";
import { DEFAULT_WINDOW_SIZE } from "../core/manager.js";
import { WINDOW_ATTR, windowRegion } from "../dom/attrs.js";
import { WindowFrameContext, useIsomorphicLayoutEffect, useWindowsContext } from "./context.js";
import { useWindowView } from "./hooks.js";
import { useWindowEntry } from "./stack.js";
import { DESKTOP_SURFACE, SURFACE_ATTR } from "./surface.js";
import { useEffect, useId, useRef, useState } from "react";
import { layerZIndex } from "@kitora/overlay";
import { jsx } from "react/jsx-runtime";
//#region src/react/window.tsx
/** A declarative window inside `<Desktop>`. */
function Window(props) {
	const [innerOpen, setInnerOpen] = useState(props.defaultOpen ?? true);
	if (!(props.open ?? innerOpen)) return null;
	return /* @__PURE__ */ jsx(OpenWindow, {
		...props,
		onClosed: () => {
			setInnerOpen(false);
			props.onOpenChange?.(false);
		}
	});
}
function OpenWindow({ onClosed, ...props }) {
	const ctx = useWindowsContext();
	const { manager } = ctx;
	const reactId = useId();
	const id = props.id ?? `window${reactId}`;
	const latest = useRef(props);
	latest.current = props;
	const closedRef = useRef(onClosed);
	closedRef.current = onClosed;
	useIsomorphicLayoutEffect(() => {
		const p = latest.current;
		const release = ctx.retain(id, () => {
			manager.open({
				id,
				key: p.windowKey ?? null,
				title: p.title,
				rect: p.rect ?? p.defaultRect,
				minSize: p.minSize,
				maxSize: p.maxSize ?? null,
				tier: p.tier,
				owner: p.owner ?? null,
				modal: p.modal,
				capabilities: p.capabilities,
				state: p.state,
				zone: p.zone ?? null,
				data: {
					icon: p.icon ?? null,
					app: p.app ?? null
				}
			});
		});
		const stop = manager.onEvent((event) => {
			if (event.type === "close" && event.id === id) closedRef.current();
			else if (event.type === "rect" && event.id === id) {
				const w = manager.get(id);
				if (w) latest.current.onRectChange?.(w.rect);
			} else if (event.type === "state" && event.id === id) latest.current.onStateChange?.(event.to, event.from);
		});
		const unguard = manager.addGuard(id, { beforeClose: () => latest.current.onBeforeClose?.() ?? true });
		return () => {
			unguard();
			stop();
			release();
		};
	}, [
		ctx.retain,
		manager,
		id
	]);
	const { title, rect, state, zone } = props;
	useEffect(() => {
		manager.setTitle(id, title);
	}, [
		manager,
		id,
		title
	]);
	useEffect(() => {
		if (rect) manager.setRect(id, rect);
	}, [
		manager,
		id,
		rect
	]);
	useEffect(() => {
		const w = manager.get(id);
		if (!state || !w || w.state === state) return;
		if (state === "normal") manager.restore(id);
		else if (state === "minimized") manager.minimize(id);
		else if (state === "maximized") manager.maximize(id);
		else if (state === "fullscreen") manager.fullscreen(id);
		else if (zone) manager.snap(id, zone);
	}, [
		manager,
		id,
		state,
		zone
	]);
	const [draft] = useState(() => draftSnapshot(id, props));
	return /* @__PURE__ */ jsx(WindowFrame, {
		id,
		chrome: props.chrome ?? null,
		className: props.className,
		draft,
		children: props.children
	});
}
/**
* The snapshot a declarative window renders with before the manager has opened
* it (the server has no effects; the client's hydration pass must match the
* server). Only a rect with `left` and `top` gives it a frame: without one the
* manager picks the cascade slot, which the server cannot know.
*/
function draftSnapshot(id, props) {
	const r = props.rect ?? props.defaultRect;
	const size = {
		width: r?.width ?? DEFAULT_WINDOW_SIZE.width,
		height: r?.height ?? DEFAULT_WINDOW_SIZE.height
	};
	const frame = r?.left === void 0 || r.top === void 0 ? null : {
		left: r.left,
		top: r.top,
		...size
	};
	return {
		id,
		key: props.windowKey ?? null,
		title: props.title,
		rect: frame ?? {
			left: 0,
			top: 0,
			...size
		},
		frame,
		state: "normal",
		restoreStack: [],
		zone: null,
		tier: props.tier ?? "normal",
		owner: props.owner ?? null,
		collapsed: false,
		hidden: false,
		attention: false,
		limits: {
			min: props.minSize ?? DEFAULT_MIN_SIZE,
			max: props.maxSize ?? null
		},
		aspect: null,
		capabilities: {
			...ALL_CAPABILITIES,
			...props.capabilities
		},
		persist: true,
		focused: false,
		z: null,
		modal: props.modal ?? "none",
		blockedBy: null,
		data: {
			icon: props.icon ?? null,
			app: props.app ?? null
		}
	};
}
/** The geometry written once, on the first render; a window with no known frame starts hidden until the binding places it. */
function initialStyle(win) {
	const base = {
		position: "absolute",
		boxSizing: "border-box"
	};
	const at = win?.frame;
	if (!at) return {
		...base,
		visibility: "hidden"
	};
	return {
		...base,
		left: at.left,
		top: at.top,
		width: at.width,
		height: at.height,
		zIndex: win.z ?? void 0
	};
}
/**
* The inline styles of a window shown as a mobile overlay surface (W107): fixed to the viewport in the
* overlay kit's `overlay` band, so it covers the page like the overlay kit's own sheets do. Written over
* the binding's geometry while it lasts and removed again when the desktop comes back.
*/
const SURFACE_STYLES = {
	fullscreen: {
		position: "fixed",
		inset: "0",
		top: "0",
		left: "0",
		width: "auto",
		height: "auto",
		maxHeight: "none",
		zIndex: layerZIndex("overlay"),
		transform: "none",
		borderRadius: "0"
	},
	"bottom-sheet": {
		position: "fixed",
		inset: "auto 0 0 0",
		top: "auto",
		left: "0",
		width: "auto",
		height: "85dvh",
		maxHeight: "85dvh",
		zIndex: layerZIndex("overlay"),
		transform: "none",
		borderRadius: "12px 12px 0 0"
	}
};
/**
* One window's element. Mounted on the binding while both exist; content stays
* mounted while the window is minimised or hidden (the binding only hides the
* element), so its state survives (W111).
*/
function WindowFrame({ id, chrome, className, draft, children }) {
	const ctx = useWindowsContext();
	const { manager, binding } = ctx;
	const win = useWindowView(id) ?? draft ?? null;
	const ref = useRef(null);
	const titleId = `${useId()}-title`;
	const [style] = useState(() => initialStyle(win));
	const used = chrome ?? ctx.chrome;
	const { surface, focusReturn } = ctx;
	const onDesktop = surface === DESKTOP_SURFACE;
	useWindowEntry({
		manager,
		id,
		modal: win?.modal ?? "none",
		stack: ctx.stack,
		element: ref,
		focusReturn
	});
	useIsomorphicLayoutEffect(() => {
		const el = ref.current;
		if (!binding || !el || !onDesktop) return;
		el.style.visibility = "";
		return binding.mount(id, el);
	}, [
		binding,
		id,
		onDesktop
	]);
	const shownAsSurface = !onDesktop && win !== null && win.focused && win.frame !== null;
	useIsomorphicLayoutEffect(() => {
		const el = ref.current;
		if (!el || surface === "desktop") return;
		const saved = el.style.cssText;
		el.style.visibility = "";
		if (shownAsSurface) Object.assign(el.style, SURFACE_STYLES[surface], { display: "" });
		else el.style.display = "none";
		return () => {
			el.style.cssText = saved;
		};
	}, [surface, shownAsSurface]);
	useEffect(() => {
		const el = ref.current;
		if (!el) return;
		let last = null;
		const onFocusIn = (e) => {
			if (e.target instanceof HTMLElement && e.target !== el) last = e.target;
			if (manager.getSnapshot().focused !== id) manager.focus(id);
		};
		el.addEventListener("focusin", onFocusIn);
		const stop = manager.onEvent((event) => {
			if (event.type !== "focus" || event.id !== id) return;
			queueMicrotask(() => {
				if (focusReturn.current) return;
				if (manager.getSnapshot().focused !== id) return;
				const active = el.ownerDocument.activeElement;
				if (active && el.contains(active)) return;
				(last?.isConnected && el.contains(last) ? last : el).focus({ preventScroll: true });
			});
		});
		return () => {
			el.removeEventListener("focusin", onFocusIn);
			stop();
		};
	}, [
		manager,
		id,
		focusReturn
	]);
	const modal = win?.modal ?? "none";
	return /* @__PURE__ */ jsx("div", {
		ref,
		role: "dialog",
		"aria-modal": modal === "none" ? "false" : "true",
		"aria-label": win?.title,
		tabIndex: -1,
		inert: win?.blockedBy ? true : void 0,
		[KEYBOARD_REGION_ATTR]: windowRegion(id),
		[WINDOW_ATTR]: id,
		...onDesktop ? {} : { [SURFACE_ATTR]: surface },
		"data-chrome": used.name,
		"data-window-tier": win?.tier,
		"data-window-attention": win?.attention ? "" : void 0,
		"data-window-collapsed": win?.collapsed ? "" : void 0,
		className: [used.className, className].filter(Boolean).join(" ") || void 0,
		style,
		children: /* @__PURE__ */ jsx(WindowFrameContext.Provider, {
			value: {
				id,
				titleId
			},
			children: win ? used.render({
				window: win,
				titleId,
				children
			}) : null
		})
	});
}
//#endregion
export { Window, WindowFrame };
