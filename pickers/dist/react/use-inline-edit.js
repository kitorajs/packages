"use client";
import { initialInlineEditState, inlineEditReducer, planSubmit, submitErrorMessage } from "../core/index.js";
import { useControllableState } from "./use-controllable-state.js";
import { useReducer, useRef } from "react";
//#region src/react/use-inline-edit.ts
/** The first value: `defaultValue` when given, else the controlled `value`. */
function initialValue(options) {
	if (options.defaultValue !== void 0) return options.defaultValue;
	if (options.value !== void 0) return options.value;
	throw new Error("useInlineEdit: pass `value` or `defaultValue`");
}
/** Click-to-edit state (see file header). */
function useInlineEdit(options) {
	const { onValueChange, editing: editingProp, defaultEditing = false, onEditingChange, onSubmit, onCancel, validate, equals, disabled = false } = options;
	const [value, setValue] = useControllableState({
		value: options.value,
		defaultValue: () => initialValue(options),
		onChange: onValueChange
	});
	const [editing, setEditing] = useControllableState({
		value: editingProp,
		defaultValue: defaultEditing,
		onChange: onEditingChange
	});
	const [state, dispatch] = useReducer(inlineEditReducer, void 0, initialInlineEditState);
	const latest = useRef(null);
	const pendingRef = useRef(false);
	const draft = editing && state.session ? state.session.draft : value;
	const close = () => {
		latest.current = null;
		setEditing(false);
	};
	const submit = async () => {
		if (pendingRef.current) return false;
		const current = latest.current ? latest.current.draft : draft;
		const before = state.session ? state.session.before : value;
		const plan = planSubmit(state, current, before, validate, equals);
		switch (plan.kind) {
			case "busy": return false;
			case "invalid":
				dispatch({
					type: "invalid",
					error: plan.error
				});
				return false;
			case "unchanged":
				dispatch({ type: "cancel" });
				close();
				return true;
		}
		try {
			const result = onSubmit?.(plan.draft);
			if (result instanceof Promise) {
				pendingRef.current = true;
				dispatch({ type: "submitStart" });
				await result;
			}
		} catch (reason) {
			dispatch({
				type: "submitFailed",
				error: submitErrorMessage(reason)
			});
			return false;
		} finally {
			pendingRef.current = false;
		}
		setValue(plan.draft);
		dispatch({ type: "submitDone" });
		close();
		return true;
	};
	return {
		value,
		draft,
		editing,
		pending: state.pending,
		error: editing ? state.error : null,
		disabled,
		start: () => {
			if (disabled || pendingRef.current) return;
			latest.current = { draft: value };
			dispatch({
				type: "start",
				value
			});
			setEditing(true);
		},
		setDraft: (next) => {
			if (pendingRef.current) return;
			latest.current = { draft: next };
			dispatch({
				type: "change",
				draft: next,
				value
			});
		},
		submit,
		cancel: () => {
			if (pendingRef.current) return;
			dispatch({ type: "cancel" });
			close();
			onCancel?.();
		}
	};
}
//#endregion
export { useInlineEdit };
