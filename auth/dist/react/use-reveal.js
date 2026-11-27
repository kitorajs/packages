"use client";
import { capsLockOn } from "../dom/keys.js";
import { useControllableState } from "./controllable.js";
import { useState } from "react";
//#region src/react/use-reveal.ts
/** Show/hide and Caps Lock tracking for any password input, as prop getters for the `<input>` and its toggle button. */
function usePasswordReveal(options = {}) {
	const [revealed, setRevealed] = useControllableState({
		value: options.revealed,
		defaultValue: options.defaultRevealed ?? false,
		onChange: options.onRevealedChange
	});
	const [capsLock, setCapsLock] = useState(false);
	return {
		revealed,
		capsLock,
		setRevealed,
		getInputProps: (handlers = {}) => ({
			type: revealed ? "text" : "password",
			onKeyDown: (e) => {
				setCapsLock(capsLockOn(e));
				handlers.onKeyDown?.(e);
			},
			onKeyUp: (e) => {
				setCapsLock(capsLockOn(e));
				handlers.onKeyUp?.(e);
			}
		}),
		getToggleProps: () => ({
			type: "button",
			"aria-pressed": revealed,
			"aria-label": revealed ? "Hide password" : "Show password",
			"data-revealed": revealed ? "" : void 0,
			onClick: () => setRevealed(!revealed)
		})
	};
}
//#endregion
export { usePasswordReveal };
