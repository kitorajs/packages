"use client";
import { useEnclosingOverlayId, useOverlayHost, useOverlayRuntime } from "../react/context.js";
import { useOverlay } from "../react/controller.js";
import { activeElementTarget, elementTarget } from "../react/focus.js";
import "../react/surface.js";
import { alertDefinition, chooseDefinition, confirmDefinition, promptDefinition } from "./sugar.js";
import { useEffect, useMemo, useSyncExternalStore } from "react";
import { jsx } from "react/jsx-runtime";
//#region src/imperative/opener.tsx
/** Thrown by a module-level open with no mounted provider: the overlay would never render and its promise never settle. */
var OverlaysNotBoundError = class extends Error {
	constructor() {
		super("overlays: no <OverlayProvider> is bound to this opener. Render <OverlaysBinding overlays={overlays} /> inside your <OverlayProvider> (or call overlays.bind(runtime)) before opening.");
		this.name = "OverlaysNotBoundError";
	}
};
function propsBox(initial) {
	let props = initial;
	const listeners = /* @__PURE__ */ new Set();
	return {
		get: () => props,
		set: (next) => {
			props = next;
			for (const listener of listeners) listener();
		},
		subscribe: (listener) => {
			listeners.add(listener);
			return () => {
				listeners.delete(listener);
			};
		}
	};
}
/** `HTMLElement` and `FocusTarget` both have `focus`; only a `FocusTarget` has `isAvailable`. */
function toTarget(input) {
	return "isAvailable" in input ? input : elementTarget(input);
}
function toOpener(opener) {
	if (opener === void 0) return activeElementTarget();
	if (opener === null) return null;
	return isOpenerList(opener) ? opener.map(toTarget) : toTarget(opener);
}
/** `Array.isArray` does not narrow a readonly array union; this guard does. */
function isOpenerList(opener) {
	return Array.isArray(opener);
}
function entrySpec(definition, parentId, options) {
	return {
		kind: definition.kind ?? "dialog",
		modal: definition.modal,
		dismiss: definition.dismiss,
		name: definition.name,
		driver: "imperative",
		parentId: options.parentId === void 0 ? parentId : options.parentId,
		opener: toOpener(options.opener)
	};
}
/** Renders a definition with its live props and the entry's controller. A component, so `render` may use hooks. */
function DefinitionBody({ definition, box }) {
	const props = useSyncExternalStore(box.subscribe, box.get, box.get);
	const ctl = useOverlay();
	return definition.render(props, ctl);
}
/** The renderer keys of a definition merged with an open call's (the call wins); everything the opener itself reads is left out. */
function surfaceOptions(definition, options) {
	const { name: _name, kind: _kind, surface: _surface, modal: _modal, dismiss: _dismiss, render: _render, ...fromDefinition } = definition;
	const { opener: _opener, parentId: _parentId, surface: _openSurface, ...fromOpen } = options;
	return {
		...fromDefinition,
		...fromOpen
	};
}
/** Adds the host item for an already-opened ticket and wraps it in a handle. */
function attach(target, ticket, definition, props, options) {
	const box = propsBox(props);
	target.registry.add({
		id: ticket.id,
		ticket,
		surface: options.surface ?? definition.surface ?? "center",
		options: surfaceOptions(definition, options),
		render: () => /* @__PURE__ */ jsx(DefinitionBody, {
			definition,
			box
		})
	});
	return {
		id: ticket.id,
		result: ticket.result,
		value: () => ticket.value(),
		close: (reason = "programmatic") => ticket.close(reason),
		update: (next) => {
			if (target.stack.get(ticket.id)) box.set(next);
		},
		replace: async (nextDefinition, nextProps) => {
			const nextTicket = await target.stack.replace(ticket.id, entrySpec(nextDefinition, null, { opener: null }));
			return nextTicket ? attach(target, nextTicket, nextDefinition, nextProps, {}) : null;
		}
	};
}
function mount(target, definition, props, options = {}) {
	return attach(target, target.stack.open(entrySpec(definition, target.parentId, options)), definition, props, options);
}
/** Builds the full opener over a way to find the current target (bound runtime or scope). */
function opener(target) {
	const open = (definition, props, options) => mount(target(), definition, props, options);
	return {
		open,
		openRender: (render, { name, kind, modal, dismiss, ...options } = {}) => open({
			name: name ?? "overlay",
			kind,
			modal,
			dismiss,
			render: (_props, ctl) => render(ctl)
		}, void 0, options),
		confirm: (spec, options) => open(confirmDefinition, spec, options).result.then((r) => r.status === "resolved" && r.value),
		alert: (spec, options) => open(alertDefinition, spec, options).result.then(() => void 0),
		prompt: (spec, options) => open(promptDefinition, spec, options).value(),
		choose: (spec, options) => open(chooseDefinition, spec, options).value().then((key) => spec.options.find((option) => option.key === key)?.key)
	};
}
/**
* A module-level opener (O18). Create it once in a plain module, bind it by
* rendering `<OverlaysBinding overlays={overlays} />` inside the root
* `OverlayProvider`, then call it from anywhere. The bound runtime lives in this
* object, not in module state, so tests and multiple apps each own their own.
*/
function createOverlays() {
	let bound = null;
	return {
		...opener(() => {
			if (!bound) throw new OverlaysNotBoundError();
			return {
				stack: bound.stack,
				registry: bound.root,
				parentId: null
			};
		}),
		bind: (runtime) => {
			if (bound && bound !== runtime) throw new Error("overlays: this opener is already bound to another <OverlayProvider>; create one opener per provider");
			bound = runtime;
			return () => {
				if (bound === runtime) bound = null;
			};
		},
		isBound: () => bound !== null
	};
}
/** Binds a module-level opener to the enclosing provider while mounted. Render it inside `OverlayProvider`, before anything that opens on mount. */
function OverlaysBinding({ overlays }) {
	const runtime = useOverlayRuntime();
	useEffect(() => overlays.bind(runtime), [overlays, runtime]);
	return null;
}
/**
* An opener bound to this component's place (O19): overlays mount in the
* nearest `OverlayScope` (else the root host) and default their parent to the
* enclosing overlay, so a confirm opened from a dialog is the dialog's child.
*/
function useOverlays() {
	const runtime = useOverlayRuntime();
	const registry = useOverlayHost();
	const parentId = useEnclosingOverlayId();
	return useMemo(() => {
		const target = {
			stack: runtime.stack,
			registry,
			parentId
		};
		return opener(() => target);
	}, [
		runtime,
		registry,
		parentId
	]);
}
//#endregion
export { OverlaysBinding, OverlaysNotBoundError, createOverlays, useOverlays };
