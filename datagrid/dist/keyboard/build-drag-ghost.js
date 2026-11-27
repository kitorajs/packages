//#region src/keyboard/build-drag-ghost.ts
/** Builds the small "N rows" pill element used as a drag preview, so a drag shows a chip near the cursor instead of a snapshot of the whole row or card. */
function buildDataGridDragGhost(count, options = {}) {
	const noun = options.noun ?? "row";
	const nouns = options.nouns ?? `${noun}s`;
	const label = options.label ?? (count === 1 ? `1 ${noun}` : `${count} ${nouns}`);
	const el = document.createElement("div");
	el.textContent = label;
	el.style.cssText = [
		"position:fixed",
		"top:-1000px",
		"left:-1000px",
		"pointer-events:none",
		"padding:6px 10px",
		"border-radius:9999px",
		"background:var(--primary)",
		"color:var(--primary-foreground)",
		"font:600 12px/1 var(--font-sans, ui-sans-serif, system-ui)",
		"letter-spacing:-0.005em",
		"box-shadow:0 6px 18px -6px rgb(0 0 0 / 0.35)",
		"white-space:nowrap"
	].join(";");
	return el;
}
//#endregion
export { buildDataGridDragGhost };
