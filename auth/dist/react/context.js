"use client";
import { DEFAULT_PASSWORD_POLICY, estimateStrength } from "../core/password.js";
import { browserClipboard } from "../dom/clipboard.js";
import { browserFileSaver } from "../dom/download.js";
import { createContext, useContext } from "react";
import { jsx } from "react/jsx-runtime";
//#region src/react/context.tsx
const AuthKitContext = /* @__PURE__ */ createContext({});
/** Shares adapters and policies with every auth preset inside it; a preset's own prop wins over the provider's. */
function AuthKitProvider({ children, ...config }) {
	return /* @__PURE__ */ jsx(AuthKitContext.Provider, {
		value: config,
		children
	});
}
/** The nearest `AuthKitProvider`'s configuration, or an empty one outside any provider. */
function useAuthKit() {
	return useContext(AuthKitContext);
}
/** Thrown when a preset has no adapter from its props or the provider. */
var MissingAdapterError = class extends Error {
	constructor(kind) {
		super(`@kitora/auth: no ${kind} adapter. Pass \`${kind}\` to <AuthKitProvider> or \`adapter\` to the component (createFake${kind === "auth" ? "Auth" : kind === "account" ? "Account" : "Team"}Adapter() for demos).`);
		this.name = "MissingAdapterError";
	}
};
/** The auth adapter from `prop`, else from the provider; throws `MissingAdapterError` when neither has one. */
function useAuthAdapter(prop) {
	const ctx = useAuthKit().auth;
	const adapter = prop ?? ctx;
	if (!adapter) throw new MissingAdapterError("auth");
	return adapter;
}
/** The account adapter from `prop`, else from the provider; throws `MissingAdapterError` when neither has one. */
function useAccountAdapter(prop) {
	const ctx = useAuthKit().account;
	const adapter = prop ?? ctx;
	if (!adapter) throw new MissingAdapterError("account");
	return adapter;
}
/** The team adapter from `prop`, else from the provider; throws `MissingAdapterError` when neither has one. */
function useTeamAdapter(prop) {
	const ctx = useAuthKit().team;
	const adapter = prop ?? ctx;
	if (!adapter) throw new MissingAdapterError("team");
	return adapter;
}
/** The policy and estimator in effect: props, then the provider, then the defaults. */
function usePasswordConfig(policy, strength) {
	const ctx = useAuthKit();
	return {
		policy: policy ?? ctx.passwordPolicy ?? DEFAULT_PASSWORD_POLICY,
		strength: strength ?? ctx.strength ?? estimateStrength
	};
}
/** The clipboard in effect: the argument, then the provider, then the browser default. */
function useClipboard(clipboard) {
	const ctx = useAuthKit();
	return clipboard ?? ctx.clipboard ?? browserClipboard;
}
/** The file saver in effect: the argument, then the provider, then the browser default. */
function useFileSaver(fileSaver) {
	const ctx = useAuthKit();
	return fileSaver ?? ctx.fileSaver ?? browserFileSaver;
}
//#endregion
export { AuthKitProvider, MissingAdapterError, useAccountAdapter, useAuthAdapter, useAuthKit, useClipboard, useFileSaver, usePasswordConfig, useTeamAdapter };
