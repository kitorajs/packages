//#region src/keyboard/announce.ts
/** Marks the region, for tests and for a host that wants to style or move it. */
const ANNOUNCER_ATTR = "data-windows-announcer";
/** Visually hidden but read: the usual clip pattern. */
const HIDDEN_STYLE = "position:absolute;width:1px;height:1px;margin:-1px;padding:0;overflow:hidden;clip-path:inset(50%);white-space:nowrap;border:0";
/**
* A polite announcer bound to `doc`. Repeating the same text still speaks: the
* region is cleared first and filled on the next frame, so screen readers see a
* change every time.
*/
function createPoliteAnnouncer(doc) {
	let region = null;
	return (message) => {
		if (!region?.isConnected) {
			region = doc.querySelector(`[data-windows-announcer]`) ?? doc.createElement("div");
			region.setAttribute(ANNOUNCER_ATTR, "");
			region.setAttribute("role", "status");
			region.setAttribute("aria-live", "polite");
			region.setAttribute("style", HIDDEN_STYLE);
			if (!region.isConnected) doc.body.append(region);
		}
		const target = region;
		target.textContent = "";
		const view = doc.defaultView;
		const fill = () => {
			target.textContent = message;
		};
		if (view?.requestAnimationFrame) view.requestAnimationFrame(fill);
		else fill();
	};
}
//#endregion
export { ANNOUNCER_ATTR, createPoliteAnnouncer };
