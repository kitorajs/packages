"use client";
import { useCloseGuard } from "../react/controller.js";
import { Overlay } from "../react/overlay.js";
import { OverlayBody, OverlayFooter, OverlayHeader } from "./parts.js";
import { PresentationContext } from "./presentation.js";
import { useSyncExternalStore } from "react";
import { Fragment, jsx, jsxs } from "react/jsx-runtime";
//#region src/ui/preset.tsx
function missingHandle() {
	throw new Error("overlay: a function `title` / `children` / `content` needs `handle` (the payload comes from the trigger that opened it)");
}
/** `node` for this payload: a function is called with it; a plain node is returned as is. */
function payloadNode(node, payload) {
	if (typeof node !== "function") return node;
	return payload ? node(payload.value) : missingHandle();
}
function GuardSlot({ guard }) {
	useCloseGuard(guard);
	return null;
}
/** Handle-mode content: the latest payload (kept through `close()`, so the exit animation still has it). */
function HandleContent({ handle, content }) {
	const state = useSyncExternalStore(handle.subscribe, handle.getSnapshot, handle.getSnapshot);
	return state.payload ? payloadNode(content, state.payload) : null;
}
/** The assembly every preset is built on: an `<Overlay>` with an optional trigger, guard and handle, the presentation context and the content. */
function PresetOverlay({ kind, surface, presentation, content, trigger, guard, handle, defaultOpen, ...overlay }) {
	const parts = /* @__PURE__ */ jsxs(Fragment, { children: [trigger ? /* @__PURE__ */ jsx(Overlay.Trigger, { render: trigger }) : null, /* @__PURE__ */ jsx(PresentationContext, {
		value: presentation,
		children: /* @__PURE__ */ jsxs(Overlay.Content, { children: [guard !== void 0 ? /* @__PURE__ */ jsx(GuardSlot, { guard }) : null, handle ? /* @__PURE__ */ jsx(HandleContent, {
			handle,
			content
		}) : payloadNode(content, null)] })
	})] });
	if (handle) return /* @__PURE__ */ jsx(Overlay, {
		kind,
		surface,
		handle,
		...overlay,
		children: parts
	});
	return /* @__PURE__ */ jsx(Overlay, {
		kind,
		surface,
		defaultOpen,
		...overlay,
		children: parts
	});
}
/**
* The standard layout as preset content: a plain node without a handle, a
* function of the payload with one (so `title={(row) => row.name}` works).
*/
function standardContent(layout, handle) {
	const { title, children, ...rest } = layout;
	const draw = (payload) => /* @__PURE__ */ jsx(StandardLayout, {
		...rest,
		title: payloadNode(title, payload),
		children: payloadNode(children, payload)
	});
	return handle ? (payload) => draw({ value: payload }) : draw(null);
}
/** Header (title, description, ×) → scrolling body → footer. */
function StandardLayout({ title, description, footer, closeButton, headerActions, bodyClassName, children }) {
	return /* @__PURE__ */ jsxs(Fragment, { children: [
		/* @__PURE__ */ jsx(OverlayHeader, {
			title,
			description,
			closeButton,
			actions: headerActions
		}),
		/* @__PURE__ */ jsx(OverlayBody, {
			className: bodyClassName,
			children
		}),
		footer ? /* @__PURE__ */ jsx(OverlayFooter, { children: footer }) : null
	] });
}
//#endregion
export { PresetOverlay, StandardLayout, payloadNode, standardContent };
