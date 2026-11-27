import { memoryClipboard } from "../core/clipboard.js";
import { stringifyFlow } from "../core/serialize.js";
//#region src/dom/clipboard.ts
/** Wraps `inner` (default: a memory clipboard) and best-effort writes JSON to `navigator.clipboard` on every copy. */
function withSystemClipboard(inner = memoryClipboard()) {
	return {
		write(clip) {
			inner.write(clip);
			if (typeof navigator === "undefined") return;
			navigator.clipboard?.writeText(stringifyFlow(clip)).catch(() => void 0);
		},
		read: () => inner.read()
	};
}
//#endregion
export { withSystemClipboard };
