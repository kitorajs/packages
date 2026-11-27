"use client";
import { strokeToChordString } from "../core/match.js";
import { strokeFromEvent } from "../dom/stroke.js";
import { useKeyboard } from "../react/provider.js";
import { ProviderKbd } from "./kbd.js";
import { useEffect, useId, useRef, useState } from "react";
import { jsx, jsxs } from "react/jsx-runtime";
import { cn } from "@kitora/ui/utils";
//#region src/ui/key-recorder.tsx
/** Modifier names shown while only modifiers are held. */
const LIVE_MODIFIERS = [
	["Control", "Ctrl"],
	["Alt", "Alt"],
	["Shift", "Shift"],
	["Meta", "Meta"]
];
/** What the field tells assistive tech about using it, read through `aria-describedby`. */
const RECORDER_HINT = "Press the keys to record; Enter accepts, Escape cancels";
/** A field that records key presses as a binding while focused; keyboard dispatch is paused while it has focus. */
function KeyRecorder({ value, onChange, onCommit, onCancel, maxChords = 2, placeholder = "Press keys…", label, autoFocus, className, captureAll = false }) {
	const keyboard = useKeyboard();
	const ref = useRef(null);
	const hintId = useId();
	const [live, setLive] = useState("");
	const [focused, setFocused] = useState(false);
	useEffect(() => {
		if (autoFocus) ref.current?.focus();
	}, [autoFocus]);
	useEffect(() => {
		if (!focused) return void 0;
		keyboard.pause();
		return () => keyboard.resume();
	}, [focused, keyboard]);
	const onKeyDown = (event) => {
		const native = event.nativeEvent;
		const plain = !event.ctrlKey && !event.metaKey && !event.altKey && !event.shiftKey;
		if (!captureAll && plain && event.key === "Enter") {
			event.preventDefault();
			if (value) onCommit?.(value);
			return;
		}
		if (!captureAll && plain && event.key === "Escape") {
			event.preventDefault();
			event.stopPropagation();
			onCancel?.();
			return;
		}
		if (plain && event.key === "Tab") return;
		event.preventDefault();
		event.stopPropagation();
		const chord = strokeToChordString(strokeFromEvent(native), keyboard.platform);
		if (chord === null) {
			setLive(LIVE_MODIFIERS.filter(([name]) => native.getModifierState(name)).map(([, text]) => text).join("+"));
			return;
		}
		setLive("");
		const chords = value === "" ? [] : value.split(" ");
		onChange(chords.length >= maxChords ? chord : [...chords, chord].join(" "));
	};
	return /* @__PURE__ */ jsxs("div", {
		ref,
		role: "textbox",
		"aria-label": label,
		"aria-describedby": hintId,
		tabIndex: 0,
		"data-kb-recorder": "",
		onKeyDown,
		onKeyUp: () => setLive(""),
		onFocus: () => setFocused(true),
		onBlur: () => {
			setFocused(false);
			setLive("");
		},
		className: cn("flex h-7 min-w-40 cursor-text items-center gap-2 rounded-md border bg-background px-2 text-[12px] outline-none focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/40", focused && "border-ring ring-2 ring-ring/30", className),
		children: [
			value ? /* @__PURE__ */ jsx(ProviderKbd, { binding: value }) : /* @__PURE__ */ jsx("span", {
				className: "text-muted-foreground",
				children: live ? `${live}+…` : placeholder
			}),
			value && live ? /* @__PURE__ */ jsxs("span", {
				className: "text-muted-foreground",
				children: [live, "+…"]
			}) : null,
			focused && value && !captureAll ? /* @__PURE__ */ jsx("span", {
				className: "ml-auto text-[11px] text-muted-foreground",
				children: "↩ to save"
			}) : null,
			/* @__PURE__ */ jsx("span", {
				id: hintId,
				hidden: true,
				children: RECORDER_HINT
			})
		]
	});
}
//#endregion
export { KeyRecorder };
