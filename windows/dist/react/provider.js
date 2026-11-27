"use client";
import { createWindowManager } from "../core/manager.js";
import { WindowsContext, useIsomorphicLayoutEffect, useWindowsContext } from "./context.js";
import { DEFAULT_MOBILE_FALLBACK, useWindowSurface } from "./surface.js";
import { DEFAULT_WINDOW_MESSAGES } from "./messages.js";
import { HEADLESS_CHROME } from "./parts.js";
import { useCallback, useMemo, useRef, useState } from "react";
import { BODY_FOCUS_TARGET, createOverlayStack, useOptionalOverlayRuntime } from "@kitora/overlay";
import { jsx } from "react/jsx-runtime";
//#region src/react/provider.tsx
/** Bounds the manager starts with before `<Desktop>` measures its element: what the server renders against (W118). */
const SSR_BOUNDS = {
	left: 0,
	top: 0,
	width: 1024,
	height: 640
};
/** Provides one desktop's manager to `<Desktop>`, `<Window>`, the hooks and the ui parts. */
function WindowsProvider({ manager: given, options, dir, chrome, messages, mobile, children }) {
	const [manager] = useState(() => given ?? createWindowManager({
		bounds: SSR_BOUNDS,
		direction: dir,
		...options
	}));
	const [binding, setBinding] = useState(null);
	const [content, setContent] = useState([]);
	const releasing = useRef(/* @__PURE__ */ new Set());
	const targets = useRef(/* @__PURE__ */ new Map());
	const [lastFrames] = useState(() => /* @__PURE__ */ new Map());
	useIsomorphicLayoutEffect(() => {
		const record = () => {
			for (const w of manager.getSnapshot().windows) if (w.frame) lastFrames.set(w.id, w.frame);
		};
		record();
		return manager.subscribe(record);
	}, [manager, lastFrames]);
	useIsomorphicLayoutEffect(() => {
		contentSetter.set(manager, setContent);
		return () => {
			if (contentSetter.get(manager) === setContent) contentSetter.delete(manager);
		};
	}, [manager]);
	const runtime = useOptionalOverlayRuntime();
	const [ownStack] = useState(() => createOverlayStack({ fallbackFocus: BODY_FOCUS_TARGET }));
	const stack = runtime?.stack ?? ownStack;
	const [fallback] = useState(() => mobile === void 0 ? DEFAULT_MOBILE_FALLBACK : mobile);
	const surface = useWindowSurface(fallback);
	const [focusReturn] = useState(() => ({ current: false }));
	const retain = useCallback((id, open) => {
		if (releasing.current.has(id)) releasing.current.delete(id);
		else open();
		return () => {
			releasing.current.add(id);
			queueMicrotask(() => {
				if (!releasing.current.delete(id)) return;
				manager.close(id, { force: true });
			});
		};
	}, [manager]);
	const registerTarget = useCallback((id, el) => {
		targets.current.set(id, el);
		return () => {
			if (targets.current.get(id) === el) targets.current.delete(id);
		};
	}, []);
	const target = useCallback((id) => targets.current.get(id) ?? null, []);
	const value = useMemo(() => ({
		manager,
		binding,
		messages: {
			...DEFAULT_WINDOW_MESSAGES,
			...messages
		},
		chrome: chrome ?? HEADLESS_CHROME,
		content,
		setBinding,
		retain,
		registerTarget,
		target,
		lastFrames,
		stack,
		surface,
		focusReturn
	}), [
		manager,
		binding,
		messages,
		chrome,
		content,
		retain,
		registerTarget,
		target,
		lastFrames,
		stack,
		surface,
		focusReturn
	]);
	return /* @__PURE__ */ jsx(WindowsContext.Provider, {
		value,
		children
	});
}
/**
* The content setter per manager. `openWindow` is called from event handlers,
* outside render, so it reaches the provider's state through this map instead
* of a context read; a WeakMap, so a dropped manager leaves nothing behind.
*/
const contentSetter = /* @__PURE__ */ new WeakMap();
/** Opens a window on `manager` with React, URL or element content; the provider of `manager` renders it. */
function openWindow(manager, options) {
	const { content, url, sandbox, element, icon, app, chrome, className, ...spec } = options;
	let settle = () => {};
	const result = new Promise((resolve) => {
		settle = resolve;
	});
	let value;
	const before = new Set(manager.getSnapshot().windows.map((w) => w.id));
	const id = manager.open({
		...spec,
		data: {
			icon: icon ?? null,
			app: app ?? null
		}
	});
	const existed = before.has(id);
	const handle = {
		id,
		result,
		close(next) {
			value = next;
			return manager.close(id);
		},
		focus: () => void manager.focus(id),
		minimize: () => void manager.minimize(id),
		maximize: () => void manager.maximize(id),
		restore: () => void manager.restore(id)
	};
	const node = typeof content === "function" ? content(handle) : content ?? null;
	const setContent = contentSetter.get(manager);
	const entry = {
		id,
		node: url !== void 0 ? /* @__PURE__ */ jsx(UrlContent, {
			url,
			title: spec.title,
			sandbox
		}) : element ? /* @__PURE__ */ jsx(ElementContent, { element }) : node,
		chrome: chrome ?? null,
		className
	};
	if (!existed) setContent?.((prev) => prev.some((e) => e.id === id) ? prev : [...prev, entry]);
	const stop = manager.onEvent((event) => {
		if (event.type !== "close" || event.id !== id) return;
		stop();
		setContent?.((prev) => prev.filter((e) => e.id !== id));
		settle(value);
	});
	return handle;
}
/** The imperative API bound to the nearest provider. */
function useWindows() {
	const { manager } = useWindowsContext();
	return useMemo(() => ({
		open: (options) => openWindow(manager, options),
		focus: (id) => void manager.focus(id),
		minimize: (id) => void manager.minimize(id),
		maximize: (id) => void manager.maximize(id),
		restore: (id) => void manager.restore(id),
		close: (id) => manager.close(id),
		cascade: () => manager.cascade(),
		tile: (mode = "grid") => manager.tile(mode),
		showDesktop: () => manager.showDesktop(),
		manager
	}), [manager]);
}
/** A URL window's content: one iframe filling the body (W131). Focus inside it activates the window (W109, see `<Desktop>`). */
function UrlContent({ url, title, sandbox }) {
	return /* @__PURE__ */ jsx("iframe", {
		src: url,
		title,
		sandbox,
		"data-window-content-frame": "",
		style: {
			display: "block",
			width: "100%",
			height: "100%",
			border: 0
		}
	});
}
/** A DOM-element window's content (W131): the element is moved in on mount and out on unmount, never re-created. */
function ElementContent({ element }) {
	const ref = useCallback((host) => {
		if (!host) return;
		host.append(element);
		return () => element.remove();
	}, [element]);
	return /* @__PURE__ */ jsx("div", {
		ref,
		style: {
			width: "100%",
			height: "100%"
		}
	});
}
//#endregion
export { SSR_BOUNDS, WindowsProvider, openWindow, useWindows };
