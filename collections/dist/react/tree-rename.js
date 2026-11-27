"use client";
import { initialInlineEditState, inlineEditKeyAction, inlineEditReducer, planSubmit, submitErrorMessage } from "@kitora/primitives/core";
import { useId, useReducer, useRef } from "react";
//#region src/react/tree-rename.ts
/** English labels, for `useTreeView` without the styled parts. */
const TREE_RENAME_LABELS = {
	rename: (label) => `Rename ${label}`,
	nameRequired: "Enter a name",
	renameFailed: "Could not rename"
};
/** The rename half of `useTreeView`. */
function useTreeRename(input) {
	const [state, dispatch] = useReducer(inlineEditReducer, void 0, () => initialInlineEditState());
	const [id, setId] = useStateRef(null);
	const errorId = useId();
	const latest = useRef(input);
	latest.current = input;
	const settling = useRef(false);
	const labels = () => latest.current.labels ?? TREE_RENAME_LABELS;
	const canRename = (rowId) => {
		const { renamable, itemOf } = latest.current;
		const item = itemOf(rowId);
		if (!item || item.disabled) return false;
		return typeof renamable === "function" ? renamable(item) : renamable === true;
	};
	const close = (rowId, type) => {
		settling.current = true;
		dispatch({ type });
		setId(null);
		latest.current.focusRow(rowId);
		queueMicrotask(() => {
			settling.current = false;
		});
	};
	const start = (rowId) => {
		if (!canRename(rowId) || state.pending) return;
		const item = latest.current.itemOf(rowId);
		if (!item) return;
		setId(rowId);
		dispatch({
			type: "start",
			value: item.label
		});
	};
	const commit = (rowId) => {
		const item = latest.current.itemOf(rowId);
		const session = state.session;
		if (!item || !session) return;
		const draft = session.draft.trim();
		const plan = planSubmit(state, draft, session.before, (name) => name === "" ? labels().nameRequired : latest.current.validateName?.(item, name) ?? null);
		if (plan.kind === "busy") return;
		if (plan.kind === "invalid") {
			dispatch({
				type: "invalid",
				error: plan.error
			});
			return;
		}
		if (plan.kind === "unchanged") {
			close(rowId, "cancel");
			return;
		}
		let result;
		try {
			result = latest.current.onRename?.(item, plan.draft);
		} catch (reason) {
			dispatch({
				type: "submitFailed",
				error: submitErrorMessage(reason, labels().renameFailed)
			});
			return;
		}
		if (typeof result === "string") {
			dispatch({
				type: "invalid",
				error: result
			});
			return;
		}
		if (result && typeof result.then === "function") {
			dispatch({ type: "submitStart" });
			result.then((message) => {
				if (typeof message === "string") dispatch({
					type: "submitFailed",
					error: message
				});
				else close(rowId, "submitDone");
			}, (reason) => dispatch({
				type: "submitFailed",
				error: submitErrorMessage(reason, labels().renameFailed)
			}));
			return;
		}
		close(rowId, "submitDone");
	};
	const open = id.current !== null && state.session !== null ? {
		id: id.current,
		draft: state.session.draft,
		error: state.error,
		pending: state.pending
	} : null;
	return {
		state: open,
		canRename,
		start,
		errorId,
		inputProps: (rowId) => {
			if (!open || open.id !== rowId) return void 0;
			const item = latest.current.itemOf(rowId);
			return {
				value: open.draft,
				"aria-label": labels().rename(item?.label ?? rowId),
				"aria-invalid": open.error ? true : void 0,
				"aria-describedby": open.error ? errorId : void 0,
				readOnly: open.pending,
				onChange: (event) => dispatch({
					type: "change",
					draft: event.target.value,
					value: item?.label ?? ""
				}),
				onKeyDown: (event) => {
					event.stopPropagation();
					const action = inlineEditKeyAction(event.key);
					if (action === null) return;
					event.preventDefault();
					if (action === "cancel") close(rowId, "cancel");
					else commit(rowId);
				},
				onBlur: () => {
					if (!settling.current && !open.pending) commit(rowId);
				},
				onClick: (event) => event.stopPropagation(),
				onDoubleClick: (event) => event.stopPropagation()
			};
		}
	};
}
/** A state whose current value is also readable synchronously (the row id outlives a render in the blur handler). */
function useStateRef(initial) {
	const ref = useRef(initial);
	const [, force] = useReducer((n) => n + 1, 0);
	return [ref, (next) => {
		ref.current = next;
		force();
	}];
}
//#endregion
export { TREE_RENAME_LABELS, useTreeRename };
