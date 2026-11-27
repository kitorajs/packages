"use client";
import { applyMask, caretAfterTokens, maskDeleteBackward, maskDeleteForward, maskInputChange, maskInsert, parseMaskFor } from "../core/mask.js";
import { useIsoLayoutEffect } from "./useIsoLayoutEffect.js";
import { useStableCallback } from "./useStableCallback.js";
import { useControlled } from "./useControlled.js";
import * as React from "react";
//#region src/react/use-mask.ts
/** Formats an input with a mask, keeping the caret, controlled or not. */
function useMask(parameters) {
	const { mask, tokens, transform, value, defaultValue, onValueChange, placeholderChar = "_", showMask = "never", eager = false } = parameters;
	const [rawState, setRawState] = useControlled({
		controlled: value,
		default: defaultValue ?? "",
		name: "useMask"
	});
	const [focused, setFocused] = React.useState(false);
	const [composing, setComposing] = React.useState(null);
	const [, forceRender] = React.useReducer((count) => count + 1, 0);
	const inputRef = React.useRef(null);
	const pendingCaret = React.useRef(null);
	const selectionBefore = React.useRef(null);
	const options = {
		tokens,
		transform,
		placeholderChar,
		showPlaceholder: showMask === "always" || showMask === "focus" && focused,
		eager
	};
	const masked = applyMask(rawState ?? "", mask, options);
	const display = masked.display;
	const numeric = parseMaskFor(mask, masked.raw, tokens).numeric;
	const report = useStableCallback(onValueChange);
	const commit = (edit) => {
		pendingCaret.current = {
			count: edit.rawCaret,
			raw: edit.raw
		};
		if (edit.raw !== masked.raw) {
			setRawState(edit.raw);
			report(edit.raw, applyMask(edit.raw, mask, {
				tokens,
				transform,
				eager
			}).display);
		}
		forceRender();
	};
	const currentState = (input) => ({
		display,
		selectionStart: input.selectionStart ?? display.length,
		selectionEnd: input.selectionEnd ?? display.length
	});
	useIsoLayoutEffect(() => {
		const input = inputRef.current;
		const pending = pendingCaret.current;
		if (!input || pending === null) return;
		pendingCaret.current = null;
		const shift = pending.raw === masked.raw ? 0 : masked.raw.length - pending.raw.length;
		const count = Math.max(0, Math.min(masked.raw.length, pending.count + shift));
		const caret = caretAfterTokens(display, count, mask, options);
		if (input.ownerDocument.activeElement === input) input.setSelectionRange(caret, caret);
		selectionBefore.current = {
			start: caret,
			end: caret
		};
	});
	const onChange = (event) => {
		const input = event.currentTarget;
		if (composing !== null) {
			setComposing(input.value);
			return;
		}
		const caret = input.selectionStart ?? input.value.length;
		const before = selectionBefore.current ?? {
			start: caret,
			end: caret
		};
		commit(maskInputChange(input.value, caret, {
			display,
			selectionStart: before.start,
			selectionEnd: before.end
		}, mask, options));
	};
	const onKeyDown = (event) => {
		const input = event.currentTarget;
		selectionBefore.current = {
			start: input.selectionStart ?? 0,
			end: input.selectionEnd ?? 0
		};
		if (composing !== null || event.nativeEvent.isComposing) return;
		if (event.altKey || event.ctrlKey || event.metaKey) return;
		if (event.key === "Backspace") {
			event.preventDefault();
			commit(maskDeleteBackward(currentState(input), mask, options));
		} else if (event.key === "Delete") {
			event.preventDefault();
			commit(maskDeleteForward(currentState(input), mask, options));
		}
	};
	const onPaste = (event) => {
		const text = event.clipboardData?.getData("text");
		if (!text) return;
		event.preventDefault();
		commit(maskInsert(currentState(event.currentTarget), text, mask, options));
	};
	const onSelect = (event) => {
		const input = event.currentTarget;
		selectionBefore.current = {
			start: input.selectionStart ?? 0,
			end: input.selectionEnd ?? 0
		};
	};
	const onFocus = () => {
		setFocused(true);
		if (showMask !== "never") pendingCaret.current = {
			count: masked.raw.length,
			raw: masked.raw
		};
	};
	const onBlur = () => setFocused(false);
	const onCompositionStart = (event) => {
		setComposing(event.currentTarget.value);
	};
	const onCompositionEnd = (event) => {
		const input = event.currentTarget;
		setComposing(null);
		const caret = input.selectionStart ?? input.value.length;
		commit(maskInputChange(input.value, caret, {
			display,
			selectionStart: caret,
			selectionEnd: caret
		}, mask, options));
	};
	const ref = React.useCallback((node) => {
		inputRef.current = node;
	}, []);
	const setRaw = useStableCallback((next) => {
		const edit = applyMask(next, mask, {
			tokens,
			transform,
			eager
		});
		if (edit.raw === masked.raw) return;
		setRawState(edit.raw);
		report(edit.raw, edit.display);
	});
	return {
		inputProps: {
			value: composing ?? display,
			onChange,
			onKeyDown,
			onPaste,
			onSelect,
			onFocus,
			onBlur,
			onCompositionStart,
			onCompositionEnd,
			inputMode: numeric ? "numeric" : "text",
			ref
		},
		raw: masked.raw,
		display,
		complete: masked.complete,
		setRaw
	};
}
//#endregion
export { useMask };
