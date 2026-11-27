"use client";
import { commitSubForm, subFormSeed } from "../core/sub-form.js";
import { useForm } from "./hooks.js";
import { useCallback } from "react";
//#region src/react/sub-form.ts
/** A scratch sub-form over `parent` at `opts.scope`; `commit` writes it back atomically. */
function useSubForm(parent, opts) {
	const { scope, empty, set, ...config } = opts;
	return {
		form: useForm({
			...config,
			defaultValues: subFormSeed(parent, scope, empty)
		}),
		commit: useCallback((values) => {
			commitSubForm(parent, scope, sliceValue(values), set?.(values) ?? []);
		}, [
			parent,
			scope,
			set
		])
	};
}
/** A sub-form value is (a narrowing of) the parent's value at `P`. */
function sliceValue(v) {
	return v;
}
//#endregion
export { useSubForm };
