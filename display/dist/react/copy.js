"use client";
import { useDisplayAdapters } from "./adapters.js";
import { useCallback, useEffect, useRef, useState } from "react";
//#region src/react/copy.ts
/** How long the copied / failed state shows before returning to idle. */
const COPY_FEEDBACK_MS = 1400;
/** The states of a copy action: `idle`, `copied` (written) and `failed` (the clipboard refused). */
const COPY_STATES = [
	"idle",
	"copied",
	"failed"
];
/** Copies text through the clipboard adapter and reports `copied` or `failed` for `COPY_FEEDBACK_MS` before returning to `idle`. `copy` resolves to whether the text was written. */
function useCopy(options = {}) {
	const adapters = useDisplayAdapters();
	const clipboard = options.clipboard ?? adapters.clipboard;
	const onCopy = options.onCopy;
	const [state, setState] = useState("idle");
	const timer = useRef(null);
	useEffect(() => () => {
		if (timer.current) clearTimeout(timer.current);
	}, []);
	return {
		state,
		copy: useCallback(async (text) => {
			let ok = false;
			try {
				await clipboard.writeText(text);
				ok = true;
			} catch {
				ok = false;
			}
			setState(ok ? "copied" : "failed");
			onCopy?.(text, ok);
			if (timer.current) clearTimeout(timer.current);
			timer.current = setTimeout(() => setState("idle"), COPY_FEEDBACK_MS);
			return ok;
		}, [clipboard, onCopy])
	};
}
//#endregion
export { COPY_FEEDBACK_MS, COPY_STATES, useCopy };
