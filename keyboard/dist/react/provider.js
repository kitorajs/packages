"use client";
import { createKeyboard } from "../core/keyboard.js";
import { detectPlatform } from "../dom/env.js";
import { persistUserKeymap } from "../dom/store.js";
import { createLayerStack } from "../dom/layers.js";
import { attachKeyboard } from "../dom/attach.js";
import { createContext, useContext, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { jsx } from "react/jsx-runtime";
//#region src/react/provider.tsx
/** The platform a server render assumes; client-only text waits for `useHydrated()` so hydration matches. */
const SSR_PLATFORM = "win";
const KeyboardContext = /* @__PURE__ */ createContext(null);
const noopSubscribe = () => () => {};
/** False on the server and during hydration, true after: gate platform-dependent text on it. */
function useHydrated() {
	return useSyncExternalStore(noopSubscribe, () => true, () => false);
}
/** Provides one keyboard engine to the tree and connects it to the document. */
function KeyboardProvider({ keyboard, options, attach = true, layers, store, persistOptions, children }) {
	const [engine] = useState(() => keyboard ?? createKeyboard({
		...options,
		platform: options?.platform ?? (typeof navigator === "undefined" ? "win" : detectPlatform())
	}));
	const [ownStack] = useState(() => createLayerStack());
	const [attachment, setAttachment] = useState(null);
	const source = useMemo(() => combineLayers(ownStack, layers), [ownStack, layers]);
	useEffect(() => {
		if (attach === false) return void 0;
		const next = attachKeyboard(engine, {
			...attach === true ? {} : attach,
			layers: source
		});
		setAttachment(next);
		return () => {
			next.detach();
			setAttachment(null);
		};
	}, [
		engine,
		attach,
		source
	]);
	useEffect(() => {
		if (!store) return void 0;
		let disposed = false;
		let stop = null;
		persistUserKeymap(engine, store, persistOptions).then((link) => {
			if (disposed) link.dispose();
			else stop = link.dispose;
		}, (error) => persistOptions?.onError?.(error));
		return () => {
			disposed = true;
			stop?.();
		};
	}, [
		engine,
		store,
		persistOptions
	]);
	const value = {
		keyboard: engine,
		attachment,
		stack: ownStack
	};
	return /* @__PURE__ */ jsx(KeyboardContext.Provider, {
		value,
		children
	});
}
/** The kit's own stack on top of the host's source: the first one with a layer open wins. */
function combineLayers(own, host) {
	if (!host) return own;
	return {
		activeLayerId: () => own.activeLayerId() ?? host.activeLayerId(),
		subscribe(listener) {
			const stopOwn = own.subscribe(listener);
			const stopHost = host.subscribe?.(listener);
			return () => {
				stopOwn();
				stopHost?.();
			};
		}
	};
}
/** The provider's value; throws outside a `KeyboardProvider` so a missing provider fails loudly, not silently unbound. */
function useKeyboardContext() {
	const value = useContext(KeyboardContext);
	if (!value) throw new Error("keyboard: this component needs a <KeyboardProvider> above it");
	return value;
}
/** The provider's engine, or `null` outside a `KeyboardProvider`: for a kit whose shortcuts must also work in a host that has none. */
function useOptionalKeyboard() {
	return useContext(KeyboardContext)?.keyboard ?? null;
}
/**
* The provider's engine when there is one, so a component's commands join
* the host's keymap (editor, cheatsheet, conflicts, overlay layering);
* otherwise a private engine for this component, attached to the document
* for its lifetime with `attach` options. Another kit (the datagrid, the dock)
* calls this so it needs no provider and still ends up in one when the host
* has it. The private engine defaults to the bubble phase (`capture: false`),
* matching the window listeners it replaces: a focused widget's own key
* handler runs first, and a key it prevented is left alone (K91).
*/
function useKeyboardOrLocal(options = {}) {
	const shared = useContext(KeyboardContext)?.keyboard ?? null;
	const [local] = useState(() => shared ? null : createKeyboard({
		report: () => {},
		...options.engine,
		platform: options.engine?.platform ?? (typeof navigator === "undefined" ? "win" : detectPlatform())
	}));
	const attachOptions = useRef(options.attach);
	useEffect(() => {
		if (!local) return void 0;
		const attachment = attachKeyboard(local, {
			capture: false,
			...attachOptions.current
		});
		return () => attachment.detach();
	}, [local]);
	const engine = shared ?? local;
	if (!engine) throw new Error("keyboard: a provider appeared after mount; mount the KeyboardProvider above the component from the start");
	return engine;
}
/** The engine, typed by the caller's manifest when given (`useKeyboard<typeof commands>()`). */
function useKeyboard() {
	return narrow(useKeyboardContext().keyboard);
}
/**
* The engine typed by `M`. The provider stores `Keyboard<CommandManifest>`; a
* manifest-typed engine is the same object with narrower id and args types,
* which only the caller knows, exactly as `createKeyboard<M>` is typed by its
* caller. The runtime checks every id against the registry either way.
*/
function narrow(keyboard) {
	return keyboard;
}
//#endregion
export { KeyboardProvider, SSR_PLATFORM, useHydrated, useKeyboard, useKeyboardContext, useKeyboardOrLocal, useOptionalKeyboard };
