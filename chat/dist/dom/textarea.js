//#region src/dom/textarea.ts
/** Resizes `el` to its content height, at most `maxPx`. */
function autoGrow(el, maxPx) {
	el.style.height = "auto";
	el.style.height = `${Math.min(el.scrollHeight, maxPx)}px`;
}
/** Collapses a grown textarea back to its natural one-row height (after a send). */
function resetGrow(el) {
	el.style.height = "auto";
}
//#endregion
export { autoGrow, resetGrow };
