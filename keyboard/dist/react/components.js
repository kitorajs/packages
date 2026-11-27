"use client";
import { useCommand, useKeybinding, useKeymap } from "./hooks.js";
import { Fragment, jsx } from "react/jsx-runtime";
//#region src/react/components.tsx
/** Registers `spec` as `id` (and binds `keys`) while mounted. */
function Command({ id, spec, keys = [], when, children }) {
	useCommand(id, spec);
	useKeymap("default", keys.map((key) => when === void 0 ? {
		key,
		command: id
	} : {
		key,
		command: id,
		when
	}));
	return /* @__PURE__ */ jsx(Fragment, { children });
}
/** Binds `keys` to `onKey` while mounted; the handler is always the latest (K146). */
function Shortcut({ keys, onKey, children, ...options }) {
	useKeybinding(keys, onKey, options);
	return /* @__PURE__ */ jsx(Fragment, { children });
}
//#endregion
export { Command, Shortcut };
