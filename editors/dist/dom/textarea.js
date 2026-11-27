//#region src/dom/textarea.ts
/** The textarea's text and selection. */
function textareaState(textarea) {
	return {
		value: textarea.value,
		start: textarea.selectionStart,
		end: textarea.selectionEnd
	};
}
/** Applies `next` to the textarea as one undoable edit and selects `next.start`–`next.end`. */
function applyTextEdit(textarea, next) {
	const previous = textarea.value;
	let head = 0;
	while (head < previous.length && head < next.value.length && previous[head] === next.value[head]) head++;
	let tail = 0;
	while (tail < previous.length - head && tail < next.value.length - head && previous[previous.length - 1 - tail] === next.value[next.value.length - 1 - tail]) tail++;
	const replacement = next.value.slice(head, next.value.length - tail);
	textarea.focus();
	textarea.setSelectionRange(head, previous.length - tail);
	if (!(typeof document.execCommand === "function" && document.execCommand("insertText", false, replacement)) || textarea.value !== next.value) {
		textarea.setRangeText(replacement, head, previous.length - tail, "end");
		textarea.dispatchEvent(new Event("input", { bubbles: true }));
	}
	textarea.setSelectionRange(next.start, next.end);
}
/** Scrolls `target` to the same proportional position `source` is at (the split view's scroll sync). */
function syncScrollRatio(source, target) {
	target.scrollTop = source.scrollTop / Math.max(1, source.scrollHeight - source.clientHeight) * (target.scrollHeight - target.clientHeight);
}
//#endregion
export { applyTextEdit, syncScrollRatio, textareaState };
