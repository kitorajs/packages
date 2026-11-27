//#region src/react/external.ts
/** The MIME type a dock panel payload travels under. */
const DOCK_PANEL_MIME = "application/x-kitora-dock-panel";
/** Spread on any element to make it draggable into a dock as `panel`. */
function dockDragSourceProps(panel) {
	return {
		draggable: true,
		onDragStart: (e) => {
			e.dataTransfer.setData(DOCK_PANEL_MIME, JSON.stringify(panel));
			e.dataTransfer.setData("text/plain", panel.title ?? panel.id);
			e.dataTransfer.effectAllowed = "copy";
		}
	};
}
const isRecord = (v) => typeof v === "object" && v !== null && !Array.isArray(v);
/** True for plain JSON object params (what a panel init may carry). */
function isJsonObject(v) {
	if (!isRecord(v)) return false;
	try {
		return JSON.stringify(v) !== void 0;
	} catch {
		return false;
	}
}
/** The panel payload of a native drop, when one is there and well-formed; null otherwise (never throws). */
function readDockPanel(data) {
	try {
		const text = data.getData(DOCK_PANEL_MIME);
		if (!text) return null;
		const v = JSON.parse(text);
		if (!isRecord(v) || typeof v.id !== "string" || typeof v.component !== "string") return null;
		return {
			id: v.id,
			component: v.component,
			...typeof v.title === "string" ? { title: v.title } : {},
			...isJsonObject(v.params) ? { params: v.params } : {}
		};
	} catch {
		return null;
	}
}
/** True while a native drag carries something the dock may take (its own payload, or anything when the host handles outside drops). */
function carriesDockPayload(data, hostHandles) {
	return hostHandles || [...data.types].includes("application/x-kitora-dock-panel");
}
//#endregion
export { DOCK_PANEL_MIME, carriesDockPayload, dockDragSourceProps, readDockPanel };
