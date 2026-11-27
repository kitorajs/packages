"use client";
import { createContext, useContext } from "react";
//#region src/react/context.ts
const ProviderContext = /* @__PURE__ */ createContext(null);
const EntryContext = /* @__PURE__ */ createContext(null);
/** The nearest `OverlayScope`'s registry; null = the provider's root. */
const ScopeContext = /* @__PURE__ */ createContext(null);
/** The enclosing provider's value; throws outside an `OverlayProvider` so a missing provider is loud. */
function useProviderValue() {
	const value = useContext(ProviderContext);
	if (!value) throw new Error("overlay: this component needs an <OverlayProvider> above it");
	return value;
}
/** The runtime (stack + root host) of the enclosing `OverlayProvider`. */
function useOverlayRuntime() {
	return useProviderValue().runtime;
}
/** Where an overlay opened from here renders: the nearest `OverlayScope`'s host, else the provider's root host. */
function useOverlayHost() {
	const { runtime } = useProviderValue();
	return useContext(ScopeContext) ?? runtime.root;
}
/** The id of the overlay this component renders inside (the default parent of what it opens), or null on the page. */
function useEnclosingOverlayId() {
	return useContext(EntryContext)?.id ?? null;
}
/** The provider's confirm view (the styled one under `OverlayUiProvider`), so `confirm()` and the guard confirm look the same. */
function useGuardConfirmView() {
	return useProviderValue().ConfirmView;
}
/**
* The enclosing provider's runtime, or null when no `OverlayProvider` is above.
* Never throws, unlike every other hook here: a kit (form, datagrid) asks it
* to decide whether to mount its own provider (standalone, tests, third-party
* hosts) or to join the app's shared stack. See `EnsureOverlayUi`.
*/
function useOptionalOverlayRuntime() {
	return useContext(ProviderContext)?.runtime ?? null;
}
/** The provider's resolved `overlay.*` catalog: what layers above read their default copy from. */
function useOverlayMessages() {
	return useProviderValue().messages;
}
//#endregion
export { EntryContext, ProviderContext, ScopeContext, useEnclosingOverlayId, useGuardConfirmView, useOptionalOverlayRuntime, useOverlayHost, useOverlayMessages, useOverlayRuntime, useProviderValue };
