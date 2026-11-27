"use client";
import { createOverlayStack } from "../core/stack.js";
import { EntryContext, ProviderContext, ScopeContext, useProviderValue } from "./context.js";
import { DefaultGuardConfirmView, confirmViewCopy } from "./confirm-view.js";
import { useOverlay } from "./controller.js";
import { rethrowAsync } from "./errors.js";
import { BODY_FOCUS_TARGET, activeElementTarget, elementTarget, focusLeftBehind } from "./focus.js";
import { OVERLAY_MESSAGES } from "./messages.js";
import { createHostRegistry } from "./registry.js";
import { NO_SURFACE_OPTIONS } from "./surface.js";
import { useCallback, useContext, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { jsx, jsxs } from "react/jsx-runtime";
import { DismissLayerContext, DismissLayersProvider } from "@kitora/primitives/react";
import { useMessages } from "@kitora/i18n/react";
//#region src/react/provider.tsx
/** `EntrySpec.name` of the guard confirm entries, for tests, devtools and `data-*` hooks. */
const GUARD_CONFIRM_NAME = "overlay-guard-confirm";
/**
* A stack with its root host and the guard-confirm wiring. Plain function, so a
* test (or a module-level `overlays` from the imperative API) can own one outside React and
* hand it to `OverlayProvider runtime`.
*/
function createOverlayRuntime(options = {}) {
	const root = createHostRegistry();
	const confirm = (request) => {
		const ticket = stack.open({
			kind: "alertdialog",
			parentId: request.id,
			driver: "imperative",
			name: GUARD_CONFIRM_NAME,
			opener: activeElementTarget()
		});
		root.add({
			id: ticket.id,
			ticket,
			surface: options.confirmSurface ?? "center",
			render: () => /* @__PURE__ */ jsx(GuardConfirm, { request })
		});
		return ticket.result.then((r) => r.status === "resolved" && r.value);
	};
	const stack = createOverlayStack({
		createId: options.createId,
		confirm,
		fallbackFocus: BODY_FOCUS_TARGET
	});
	return {
		stack,
		root
	};
}
/** Body of a guard confirm entry: catalog copy + the provider's confirm view. */
function GuardConfirm({ request }) {
	const { messages, ConfirmView } = useProviderValue();
	const ctl = useOverlay();
	return /* @__PURE__ */ jsx(ConfirmView, {
		...confirmViewCopy(request.spec, messages),
		onConfirm: () => ctl.resolve(true),
		onCancel: () => void ctl.close("close-button")
	});
}
/** Owns one stack and the root host; every overlay below it lives in that stack. */
function OverlayProvider({ renderer, runtime: given, messages, confirmView, children }) {
	const [owned] = useState(() => given ?? createOverlayRuntime());
	const runtime = given ?? owned;
	const resolved = useMessages(OVERLAY_MESSAGES, messages);
	const value = useMemo(() => ({
		runtime,
		Renderer: renderer,
		messages: resolved,
		ConfirmView: confirmView ?? DefaultGuardConfirmView
	}), [
		runtime,
		renderer,
		resolved,
		confirmView
	]);
	return /* @__PURE__ */ jsx(DismissLayersProvider, {
		layers: runtime.stack.layers,
		children: /* @__PURE__ */ jsxs(ProviderContext, {
			value,
			children: [children, /* @__PURE__ */ jsx(OverlayHost, { registry: runtime.root })]
		})
	});
}
/**
* A render location for imperatively opened overlays. Overlays opened
* through `useOverlayScope()` below it mount here, inside this subtree, so they
* read its React context. Unmounting the scope settles its entries.
*/
function OverlayScope({ children }) {
	const { runtime } = useProviderValue();
	const [registry] = useState(createHostRegistry);
	useEffect(() => () => {
		for (const item of registry.items()) runtime.stack.settle(item.id);
	}, [registry, runtime]);
	return /* @__PURE__ */ jsxs(ScopeContext, {
		value: registry,
		children: [children, /* @__PURE__ */ jsx(OverlayHost, { registry })]
	});
}
/** Opens overlays that render inside the nearest `OverlayScope` (so they see its context), else the provider root. */
function useOverlayScope() {
	const { runtime } = useProviderValue();
	const registry = useContext(ScopeContext) ?? runtime.root;
	const parent = useContext(EntryContext);
	return useMemo(() => ({ open: ({ surface, options, ...spec }, render) => {
		const ticket = runtime.stack.open({
			...spec,
			parentId: spec.parentId === void 0 ? parent?.id ?? null : spec.parentId,
			opener: spec.opener === void 0 ? activeElementTarget() : spec.opener,
			driver: "imperative"
		});
		registry.add({
			id: ticket.id,
			ticket,
			surface: surface ?? "center",
			options,
			render
		});
		return ticket;
	} }), [
		runtime,
		registry,
		parent
	]);
}
function OverlayHost({ registry }) {
	return useSyncExternalStore(registry.subscribe, registry.items, registry.items).map((item) => /* @__PURE__ */ jsx(HostEntry, {
		item,
		registry
	}, item.id));
}
function HostEntry({ item, registry }) {
	const onSettled = useCallback(() => registry.remove(item.id), [registry, item.id]);
	return /* @__PURE__ */ jsx(EntryView, {
		id: item.id,
		ticket: item.ticket,
		surface: item.surface,
		options: item.options,
		onSettled,
		children: /* @__PURE__ */ jsx(ItemBody, { render: item.render })
	});
}
/** Gives `render` a component identity of its own, so hooks inside it are legal. */
function ItemBody({ render }) {
	return render();
}
/** True while the entry with this DOM id is still opening or open (not closing, not gone). */
function isLiveEntry(stack, domId) {
	const entry = stack.entries().find((e) => e.id === domId);
	return entry !== void 0 && (entry.status === "opening" || entry.status === "open");
}
/** One entry drawn through the provider's renderer, with the lifecycle contract above. */
function EntryView({ id, ticket, surface, options = NO_SURFACE_OPTIONS, onSettled, children }) {
	const { runtime, Renderer } = useProviderValue();
	const { stack } = runtime;
	const entry = useSyncExternalStore(stack.subscribe, () => stack.get(id), () => stack.get(id));
	const gone = entry === null;
	useEffect(() => {
		if (gone) onSettled();
	}, [gone, onSettled]);
	const onDismiss = useCallback((reason) => {
		stack.requestClose(id, reason).catch(rethrowAsync);
	}, [stack, id]);
	const onEnterComplete = useCallback(() => {
		if (stack.get(id)) stack.markOpen(id);
	}, [stack, id]);
	const contentEl = useRef(null);
	const onExitComplete = useCallback(() => {
		if (!stack.get(id)) return;
		const target = stack.get(id)?.closeReason === "replaced" ? null : stack.returnFocusTarget(id);
		const leftBehind = focusLeftBehind(contentEl.current, (other) => isLiveEntry(stack, other));
		stack.settle(id);
		if (leftBehind) target?.focus();
	}, [stack, id]);
	const contentRef = useCallback((el) => {
		contentEl.current = el;
		if (stack.get(id)) stack.setContentTarget(id, el ? elementTarget(el) : null);
	}, [stack, id]);
	const entryValue = useMemo(() => ({
		stack,
		id,
		ticket
	}), [
		stack,
		id,
		ticket
	]);
	if (!entry) return null;
	return /* @__PURE__ */ jsx(EntryContext, {
		value: entryValue,
		children: /* @__PURE__ */ jsx(DismissLayerContext, {
			value: id,
			children: /* @__PURE__ */ jsx(Renderer, {
				entry,
				surface,
				open: entry.status === "opening" || entry.status === "open",
				onDismiss,
				onEnterComplete,
				onExitComplete,
				contentRef,
				options,
				children
			})
		})
	});
}
//#endregion
export { EntryView, GUARD_CONFIRM_NAME, OverlayProvider, OverlayScope, createOverlayRuntime, useOverlayScope };
