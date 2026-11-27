//#region src/dom/announce.ts
/** Marks the region, for tests and for hosts that move or style it. */
const DOCK_ANNOUNCER_ATTR = "data-dock-announcer";
/** Visually hidden but read: the usual clip pattern. */
const HIDDEN_STYLE = "position:absolute;width:1px;height:1px;margin:-1px;padding:0;overflow:hidden;clip-path:inset(50%);white-space:nowrap;border:0";
/** A polite announcer whose region lives in `host` (the dock's root element). */
function createDockAnnouncer(host) {
	let region = null;
	return (message) => {
		const parent = host();
		if (!parent) return;
		if (!region?.isConnected || region.parentElement !== parent) {
			region = parent.ownerDocument.createElement("div");
			region.setAttribute(DOCK_ANNOUNCER_ATTR, "");
			region.setAttribute("role", "status");
			region.setAttribute("aria-live", "polite");
			region.setAttribute("style", HIDDEN_STYLE);
			parent.append(region);
		}
		const target = region;
		target.textContent = "";
		const view = parent.ownerDocument.defaultView;
		const fill = () => {
			target.textContent = message;
		};
		if (view?.requestAnimationFrame) view.requestAnimationFrame(fill);
		else fill();
	};
}
//#endregion
export { DOCK_ANNOUNCER_ATTR, createDockAnnouncer };
