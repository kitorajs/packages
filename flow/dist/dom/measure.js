import { FLOW_ATTR } from "./attrs.js";
//#region src/dom/measure.ts
/** Calls `onSizes` with the nodes whose measured size differs from `known()`. */
function createSizeObserver(known, onSizes) {
	if (typeof ResizeObserver === "undefined") return null;
	return new ResizeObserver((entries) => {
		const current = known();
		const next = {};
		for (const entry of entries) {
			if (!(entry.target instanceof HTMLElement)) continue;
			const id = entry.target.getAttribute(FLOW_ATTR.node);
			if (!id) continue;
			const width = entry.target.offsetWidth;
			const height = entry.target.offsetHeight;
			const was = current[id];
			if (!was || was.width !== width || was.height !== height) next[id] = {
				width,
				height
			};
		}
		if (Object.keys(next).length > 0) onSizes(next);
	});
}
//#endregion
export { createSizeObserver };
