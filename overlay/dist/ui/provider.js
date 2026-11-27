"use client";
import { useOptionalOverlayRuntime } from "../react/context.js";
import { OverlayProvider } from "../react/provider.js";
import { OVERLAY_UI_MESSAGES, UiMessagesContext } from "./messages.js";
import { ImagePreviewHost } from "./specials/image-preview-host.js";
import { createIndentStore } from "./indent.js";
import { useEffect, useState, useSyncExternalStore } from "react";
import { jsx } from "react/jsx-runtime";
import { Drawer, PortalContainerProvider } from "@kitora/primitives/react";
import { useMessages } from "@kitora/i18n/react";
//#region src/ui/provider.tsx
/** The default surfaces once loaded (shared by every provider on the page), and who waits for them. */
let surfaces = null;
let loading = null;
const listeners = /* @__PURE__ */ new Set();
/**
* Loads the default surfaces (the renderer, the confirm and the lightbox) once; resolves at once when they are in.
* `OverlayUiProvider` calls it when the browser is idle and on the first overlay; call it to fetch them earlier.
*/
function preloadOverlaySurfaces() {
	loading ??= import("./surfaces.js").then((module) => {
		surfaces = module;
		for (const listener of listeners) listener();
		return module;
	}, (error) => {
		loading = null;
		throw error;
	});
	return loading;
}
const subscribe = (listener) => {
	listeners.add(listener);
	return () => void listeners.delete(listener);
};
/** The loaded surfaces, or null (always null in the server render and the hydration pass, so they match). */
function useSurfaces() {
	return useSyncExternalStore(subscribe, () => surfaces, () => null);
}
/** Starts loading the surfaces when a part that needs them renders before they are in. */
function useLoadSurfaces(loaded) {
	useEffect(() => {
		if (!loaded) preloadOverlaySurfaces().catch((error) => console.error(error));
	}, [loaded]);
}
/** The default renderer, drawn once the surfaces are in; an entry opened before then renders when they arrive. */
function LazyDefaultRenderer(props) {
	const loaded = useSurfaces();
	useLoadSurfaces(loaded);
	return loaded ? /* @__PURE__ */ jsx(loaded.DEFAULT_RENDERER, { ...props }) : null;
}
/** The styled confirm, likewise. */
function LazyConfirmView(props) {
	const loaded = useSurfaces();
	useLoadSurfaces(loaded);
	return loaded ? /* @__PURE__ */ jsx(loaded.ConfirmView, { ...props }) : null;
}
const loadForPreview = () => void preloadOverlaySurfaces().catch((error) => console.error(error));
/**
* The styled overlay provider: one stack drawn by the kit's renderer, with the presets' messages,
* the portal container, background indent and the image-preview lightbox. Place it once around the app.
*/
function OverlayUiProvider({ runtime, messages, renderer, confirmView, container = null, children }) {
	const [indent] = useState(createIndentStore);
	const resolved = useMessages(OVERLAY_UI_MESSAGES, messages);
	const loaded = useSurfaces();
	useEffect(() => {
		if (loaded || typeof window === "undefined") return;
		let idle;
		const schedule = () => {
			const run = () => loadForPreview();
			idle = typeof window.requestIdleCallback === "function" ? window.requestIdleCallback(run, { timeout: 5e3 }) : window.setTimeout(run, 1);
		};
		if (document.readyState === "complete") schedule();
		else window.addEventListener("load", schedule, { once: true });
		return () => {
			window.removeEventListener("load", schedule);
			if (idle === void 0) return;
			if (typeof window.cancelIdleCallback === "function") window.cancelIdleCallback(idle);
			else window.clearTimeout(idle);
		};
	}, [loaded]);
	return /* @__PURE__ */ jsx(PortalContainerProvider, {
		container: container ?? void 0,
		children: /* @__PURE__ */ jsx(UiMessagesContext, {
			value: resolved,
			children: /* @__PURE__ */ jsx(Drawer.Provider, {
				store: indent,
				children: /* @__PURE__ */ jsx(OverlayProvider, {
					renderer: renderer ?? LazyDefaultRenderer,
					runtime,
					messages: resolved,
					confirmView: confirmView ?? LazyConfirmView,
					children: /* @__PURE__ */ jsx(ImagePreviewHost, {
						lightbox: loaded?.Lightbox ?? null,
						onPreview: loadForPreview,
						children
					})
				})
			})
		})
	});
}
/**
* A kit boundary's provider guarantee. Under an app's `OverlayProvider` it
* renders `children` unchanged, so the kit's overlays join the ONE shared stack
* (nesting, Escape order, return focus and guards across kits). With none
* above (standalone use, a kit's own tests, a third-party host) it mounts a
* local `OverlayUiProvider`, so the kit works with zero setup. Written once
* here so the form, datagrid and task-list kits do not each copy it.
*/
function EnsureOverlayUi({ messages, children }) {
	if (useOptionalOverlayRuntime()) return children;
	return /* @__PURE__ */ jsx(OverlayUiProvider, {
		messages,
		children
	});
}
//#endregion
export { EnsureOverlayUi, OverlayUiProvider, preloadOverlaySurfaces };
