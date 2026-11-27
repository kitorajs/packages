//#region src/react/warnings.ts
/** The setup mistakes the React layer detects; each is a stable code a listener can switch on. */
const DND_WARNING_CODES = [
	"missing-provider",
	"duplicate-id",
	"ref-not-attached",
	"drop-without-commit"
];
/** Prefix of every console line, so a grep or a test can find the kit's warnings. */
const DND_WARNING_PREFIX = "[dnd]";
const listeners = /* @__PURE__ */ new Set();
/** `code:key` pairs already reported: each mistake is reported once per page, not per render. */
const seen = /* @__PURE__ */ new Set();
/**
* True in development builds; production builds drop every warning. A function, not a module constant: a
* top-level read of `import.meta.env` is a property read a bundler keeps, which would pin this module (D120).
*/
const isDev = () => import.meta.env.DEV;
/**
* Receives every dev warning instead of the console (the one typed hatch).
* Returns the unsubscribe; the console is used again once no listener is left.
*/
function onDndWarning(listener) {
	listeners.add(listener);
	return () => {
		listeners.delete(listener);
	};
}
/** Forgets which warnings were already reported, so a test can expect the same one again. */
function resetDndWarnings() {
	seen.clear();
}
/** Reports `code` once per `key` (an id, a container) in development. */
function warnDnd(code, message, key = "") {
	if (!isDev()) return;
	const once = `${code}:${key}`;
	if (seen.has(once)) return;
	seen.add(once);
	const warning = {
		code,
		message
	};
	if (listeners.size === 0) {
		console.warn(`${DND_WARNING_PREFIX} ${message}`);
		return;
	}
	for (const listener of listeners) listener(warning);
}
//#endregion
export { DND_WARNING_CODES, DND_WARNING_PREFIX, onDndWarning, resetDndWarnings, warnDnd };
