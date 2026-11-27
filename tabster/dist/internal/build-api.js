import { activePanelOf, addActions } from "./panel-ops.js";
import { writeAdapter } from "./persist.js";
import { allGroups, emptyLayout, floatOf, groupOf } from "@kitora/dock";
//#region src/internal/build-api.ts
function buildTabsterApi(ctx) {
	const { dock } = ctx;
	const snapshot = () => ({
		version: ctx.live.current.version,
		layout: dock.save()
	});
	const load = (layout) => {
		const result = dock.load(layout);
		if (result.outcome === "rejected") {
			console.warn("[Tabster] layout rejected", result.messages);
			return false;
		}
		return true;
	};
	const restore = (snap) => {
		if (!load(snap.layout)) return false;
		ctx.live.current.onRestore?.(snap);
		return true;
	};
	const clear = () => {
		const empty = emptyLayout();
		dock.dispatch({
			type: "load",
			layout: empty
		});
	};
	const persist = () => writeAdapter(ctx.live.current.adapter, ctx.live.current.version, dock.save());
	return {
		addPanel: (spec) => {
			for (const action of addActions(dock.getLayout(), spec)) dock.dispatch(action);
		},
		removePanel: (id) => void dock.closePanel(id),
		movePanel: (id, target) => {
			const layout = dock.getLayout();
			const group = target.groupId ?? groupOf(layout, id)?.id;
			if (!group || layout.nodes[group]?.kind !== "group") return;
			dock.movePanel(id, {
				type: "group",
				group,
				...target.index !== void 0 ? { index: target.index } : {}
			});
		},
		focusPanel: (id) => {
			dock.activate(id);
			dock.focusPanel(id);
		},
		popoutPanel: (id) => void dock.popout(id),
		floatPanel: (id) => void dock.float(id),
		dockPanel: (id) => {
			const layout = dock.getLayout();
			const group = groupOf(layout, id);
			const float = group ? floatOf(layout, group.id) : null;
			if (float !== null) {
				dock.dockFloat(float);
				return;
			}
			const target = layout.activeGroup ?? allGroups(layout)[0]?.id;
			if (target && group && target !== group.id) dock.movePanel(id, {
				type: "group",
				group: target
			});
		},
		closeActive: () => {
			const active = activePanelOf(dock.getLayout());
			if (active) dock.closePanel(active);
		},
		closeAll: clear,
		activePanel: () => activePanelOf(dock.getLayout()),
		saveLayout: () => dock.save(),
		loadLayout: (state) => void load(state),
		resetLayout: clear,
		snapshot,
		restore,
		enterEditMode: () => {
			if (ctx.editSnapshotRef.current) return;
			ctx.editSnapshotRef.current = snapshot();
			ctx.setIsEditing(true);
		},
		saveEditMode: async () => {
			ctx.editSnapshotRef.current = null;
			ctx.setIsEditing(false);
			await persist();
		},
		discardEditMode: () => {
			const snap = ctx.editSnapshotRef.current;
			ctx.editSnapshotRef.current = null;
			ctx.setIsEditing(false);
			if (snap) restore(snap);
		},
		isEditing: () => ctx.editSnapshotRef.current != null,
		persist,
		reload: async () => {
			const adapter = ctx.live.current.adapter;
			if (!adapter) return;
			const loaded = await adapter.load();
			if (!loaded) return;
			restore(loaded);
		},
		raw: () => dock
	};
}
//#endregion
export { buildTabsterApi };
