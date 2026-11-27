//#region src/dom/honeypot.ts
/** Marks the honey-pot element, for tests and for app CSS that must ignore it. */
const HONEYPOT_ATTR = "data-dnd-honeypot";
/** Side of the honey pot, px: big enough to sit under the hotspot, too small to notice. */
const HONEYPOT_SIZE_PX = 2;
/** The honey pot never outlives this, even without input. */
const HONEYPOT_TTL_MS = 1e3;
/** Above every app layer. */
const TOP_Z_INDEX = "2147483647";
/** Places the honey pot at `point`; returns its removal (also run on the next move, press or timeout). */
function installHoneypot(doc, point) {
	const pot = doc.createElement("div");
	pot.setAttribute(HONEYPOT_ATTR, "");
	pot.setAttribute("aria-hidden", "true");
	const half = HONEYPOT_SIZE_PX / 2;
	Object.assign(pot.style, {
		position: "fixed",
		left: `${point.x - half}px`,
		top: `${point.y - half}px`,
		width: `${HONEYPOT_SIZE_PX}px`,
		height: `${HONEYPOT_SIZE_PX}px`,
		zIndex: TOP_Z_INDEX,
		background: "transparent",
		pointerEvents: "auto"
	});
	doc.body.append(pot);
	const input = doc.defaultView ?? doc;
	let timer;
	const remove = () => {
		pot.remove();
		if (timer !== void 0) clearTimeout(timer);
		input.removeEventListener("pointermove", remove, true);
		input.removeEventListener("pointerdown", remove, true);
	};
	input.addEventListener("pointermove", remove, true);
	input.addEventListener("pointerdown", remove, true);
	timer = setTimeout(remove, HONEYPOT_TTL_MS);
	return remove;
}
//#endregion
export { HONEYPOT_ATTR, HONEYPOT_TTL_MS, installHoneypot };
