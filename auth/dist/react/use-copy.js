"use client";
import { useClipboard } from "./context.js";
import { useCallback, useEffect, useRef, useState } from "react";
//#region src/react/use-copy.ts
/** How long `copied` stays true. */
const COPIED_MS = 1500;
/** Copies text through the clipboard adapter and keeps `copied` true for a moment; `copy` resolves false when the write fails. */
function useCopy(options = {}) {
	const clipboard = useClipboard(options.clipboard);
	const resetAfter = options.resetAfter ?? 1500;
	const [copied, setCopied] = useState(false);
	const timer = useRef(void 0);
	useEffect(() => () => clearTimeout(timer.current), []);
	return {
		copied,
		copy: useCallback(async (text) => {
			try {
				await clipboard.writeText(text);
			} catch {
				return false;
			}
			setCopied(true);
			clearTimeout(timer.current);
			timer.current = setTimeout(() => setCopied(false), resetAfter);
			return true;
		}, [clipboard, resetAfter])
	};
}
//#endregion
export { COPIED_MS, useCopy };
