"use client";
import { clean } from "../core/model/builders.js";
import { ModelOnlyContext, ModelParentContext, ModelScopeContext, ScopeContext, TemplateChainContext, useFormStore, useResolvedName } from "./context.js";
import { useModelNode } from "./hooks.js";
import { useCallback, useContext, useEffect, useMemo, useSyncExternalStore } from "react";
import { jsx } from "react/jsx-runtime";
//#region src/react/scope.tsx
/** Provide a value scope (and, when given, a model scope) to `children`. Shared by every scope-opening component. */
function ScopeProvider({ path, model, children }) {
	const parent = useContext(ScopeContext);
	const frame = useMemo(() => ({
		path,
		parent
	}), [path, parent]);
	const chain = useContext(ModelScopeContext);
	const nextChain = useMemo(() => model ? [...chain, model] : chain, [chain, model]);
	return /* @__PURE__ */ jsx(ScopeContext.Provider, {
		value: frame,
		children: /* @__PURE__ */ jsx(ModelScopeContext.Provider, {
			value: nextChain,
			children
		})
	});
}
/**
* A named object scope: every relative name inside resolves under
* `name`. Compiles to a `group` node, exactly what `f.group(name, …)` writes,
* so a reusable sub-form (`<FieldScope name="shipping"><AddressFields /></FieldScope>`)
* is the same model whichever front-end built it.
*/
function FieldScope({ name, label, children }) {
	const path = useResolvedName(name);
	const id = useModelNode(clean({
		kind: "group",
		name,
		label,
		children: []
	}));
	const model = useMemo(() => ({
		path,
		row: false
	}), [path]);
	return /* @__PURE__ */ jsx(ModelParentContext.Provider, {
		value: id,
		children: /* @__PURE__ */ jsx(ScopeProvider, {
			path,
			model,
			children
		})
	});
}
/**
* Read the enclosing scope as `S`. A reusable sub-form declares the
* shape it expects; `expect` lists keys it reads, and mounting it where the
* scope's value is an object missing one of them is reported loudly
* (console.error), never a silent new field. `rel` gives typed relative names
* (JSX children cannot be contextually typed by their parent, so this is the
* typed path inside a sub-form).
*/
function useScope(opts) {
	const store = useFormStore();
	const path = useContext(ScopeContext)?.path ?? "";
	const subscribe = useCallback((cb) => path === "" ? store.onEvent(() => cb()) : store.subscribe(path, cb), [store, path]);
	const getSnapshot = useCallback(() => path === "" ? store.getValues() : store.getState(path).value, [store, path]);
	const raw = useSyncExternalStore(subscribe, getSnapshot, getSnapshot);
	const expectKey = opts?.expect?.join(",") ?? "";
	useEffect(() => {
		const keys = expectKey === "" ? [] : expectKey.split(",");
		if (keys.length === 0 || raw === void 0 || raw === null) return;
		const missing = typeof raw === "object" ? keys.filter((k) => !(k in raw)) : keys;
		if (missing.length > 0) console.error(`[form-react] useScope: the value at "${path || "(root)"}" has no ${missing.map((k) => `"${k}"`).join(", ")} — is this sub-form mounted at the wrong prefix?`);
	}, [
		raw,
		path,
		expectKey
	]);
	return {
		path,
		value: raw,
		rel: useCallback((key) => `.${key}`, [])
	};
}
/**
* Render `children` as an instance of a named template (recursive
* forms). Registers a `use` node where it stands; its rendered children become
* the body of `templates[name]` (all instances render the same body, so the
* first one that rendered any defines it). Inside a phantom row a template
* already being expanded higher up renders only its `use` node — the body is
* known — which is what stops a recursive template from expanding forever.
*/
function FieldTemplate({ name, children }) {
	const chain = useContext(TemplateChainContext);
	const modelOnly = useContext(ModelOnlyContext);
	const id = useModelNode({
		kind: "use",
		template: name
	});
	const nextChain = useMemo(() => [...chain, name], [chain, name]);
	if (modelOnly && chain.includes(name)) return null;
	return /* @__PURE__ */ jsx(ModelParentContext.Provider, {
		value: id,
		children: /* @__PURE__ */ jsx(TemplateChainContext.Provider, {
			value: nextChain,
			children
		})
	});
}
//#endregion
export { FieldScope, FieldTemplate, ScopeProvider, useScope };
