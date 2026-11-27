"use client";
import { deepEqual } from "../core/path.js";
import { compositeKey } from "../core/model/composite.js";
import { ScopeContext, scopePaths, useFormStore } from "./context.js";
import { useFormState, useModelNode } from "./hooks.js";
import { useCallback, useContext } from "react";
//#region src/react/composite.ts
/**
* Register (in JSX) and bind a model composite. `scopes` overrides the JSX
* scope (AutoForm resolves scopes itself rather than through ScopeContext).
*/
function useModelComposite(spec, opts) {
	const store = useFormStore();
	useModelNode({
		kind: "composite",
		...spec
	});
	const jsxScopes = scopePaths(useContext(ScopeContext));
	const key = compositeKey(opts?.scopes ?? jsxScopes, spec.id);
	return {
		key,
		snapshot: useFormState(useCallback((s) => s.getComposite(key), [key]), deepEqual),
		setValue: useCallback((next) => store.setComposite(key, next), [store, key])
	};
}
//#endregion
export { useModelComposite };
