"use client";
import { useTabsterKeyboard } from "./use-keyboard.js";
import { useOptionalTabsterContext } from "./context.js";
import { createTabsterGroupLabel } from "./ui/group-label.js";
import { DOCK_MIGRATORS, activePanelOf, bootLayout } from "./internal/panel-ops.js";
import { buildRegistry } from "./internal/registry.js";
import { tabsterParts } from "./internal/parts.js";
import { chainMigrate, schedulePersist, writeAdapter } from "./internal/persist.js";
import { buildTabsterApi } from "./internal/build-api.js";
import * as React from "react";
import { Dock, DockStyles } from "@kitora/dock";
import { browserPopoutHost } from "@kitora/dock/popout";
import { cn } from "@kitora/ui/utils";
import { useDocumentScheme } from "@kitora/theme/react";
import { jsx, jsxs } from "react/jsx-runtime";
//#region src/tabster.tsx
/**
* <Tabster> — VSCode-style tabbed dock on `@kitora/dock`.
*
* Tabster is the opinionated preset over the dock:
* it keeps its own panel registry shape, spec positions, adapter envelope,
* edit mode and group-label chip, and lets the dock do the layout, drag,
* floats, popouts, keep-alive and accessibility. Internal helpers live in
* `./internal/`:
*
*   - `internal/panel-ops.ts`  Registry → dock panel defs, specs → dock actions, boot layout
*   - `internal/persist.ts`    Adapter writes, migrator chain, debounce
*   - `internal/build-api.ts`  Public `TabsterApi` factory over the dock's api
*
* Patterns absorbed from an earlier RGL-based widget builder:
*
*   - Storage as an **adapter** (in-memory / localStorage / your own)
*   - **Draft / committed split** for opt-in edit mode (Save / Discard)
*   - **Versioned snapshot schema** with safe restore + per-version migrators
*   - **Lazy panel registry** — components can be `React.lazy`; Tabster
*     wraps every panel in its own `<Suspense>` + error boundary
*
* Boot order: the dock mounts with `initialLayout` (converted when it is a
* dockview-era layout) or the layout `initialPanels` build; then, when an
* adapter is wired, its snapshot is loaded and replaces it (migrators first);
* only then do `onReady`, the change callbacks and auto-persist start, so a
* restore never reports itself as user changes.
*/
/** Default snapshot version used when caller doesn't pass `version`. */
const DEFAULT_VERSION = 1;
/** A VS Code-style tabbed dock on `@kitora/dock`: a panel registry, saved layouts through an adapter, edit mode and group-label chips. */
function Tabster({ panels, initialPanels, initialLayout, adapter, version = DEFAULT_VERSION, migrators, autoPersist, panelFallback = null, panelErrorFallback, persistDebounceMs = 0, onReady, onLayoutChange, onActiveChange, onPanelClose, onRestore, theme, keyboard, className, footer, groupHeaderPrefix, groupHeaderSuffix, defaultRenderer }) {
	const dockRef = React.useRef(null);
	const tabsterApiRef = React.useRef(null);
	const docDark = useDocumentScheme() === "dark";
	const resolvedDark = theme?.name === "dark" || theme?.name !== "light" && docDark;
	const ctx = useOptionalTabsterContext();
	const namesStore = ctx?.namesStore;
	const resolvedGroupHeaderPrefix = React.useMemo(() => {
		if (groupHeaderPrefix) return groupHeaderPrefix;
		if (namesStore) return createTabsterGroupLabel(namesStore);
	}, [groupHeaderPrefix, namesStore]);
	const parts = React.useMemo(() => tabsterParts(resolvedGroupHeaderPrefix, groupHeaderSuffix), [resolvedGroupHeaderPrefix, groupHeaderSuffix]);
	const registry = React.useMemo(() => buildRegistry(panels, defaultRenderer, panelFallback, panelErrorFallback), [
		panels,
		defaultRenderer,
		panelFallback,
		panelErrorFallback
	]);
	const [startLayout] = React.useState(() => bootLayout(initialLayout, initialPanels, Object.keys(panels)));
	const [popoutHost] = React.useState(() => browserPopoutHost());
	const autoPersistResolved = autoPersist ?? adapter != null;
	const editSnapshotRef = React.useRef(null);
	const [isEditing, setIsEditing] = React.useState(false);
	const persistTimerRef = React.useRef(null);
	const live = React.useRef({
		adapter,
		version,
		migrators,
		autoPersist: autoPersistResolved,
		persistDebounceMs,
		onLayoutChange,
		onActiveChange,
		onPanelClose,
		onRestore,
		defaultRenderer
	});
	React.useLayoutEffect(() => {
		live.current = {
			adapter,
			version,
			migrators,
			autoPersist: autoPersistResolved,
			persistDebounceMs,
			onLayoutChange,
			onActiveChange,
			onPanelClose,
			onRestore,
			defaultRenderer
		};
	});
	const bootedRef = React.useRef(false);
	const previousRef = React.useRef(startLayout);
	const handleChange = (next) => {
		const before = previousRef.current;
		previousRef.current = next;
		if (!bootedRef.current) return;
		const cb = live.current;
		for (const id of Object.keys(before.panels)) if (!(id in next.panels)) cb.onPanelClose?.(id);
		const wasActive = activePanelOf(before);
		const isActive = activePanelOf(next);
		if (wasActive !== isActive) cb.onActiveChange?.(isActive);
		cb.onLayoutChange?.(next);
		if (cb.autoPersist && !editSnapshotRef.current) schedulePersist(persistTimerRef, cb.persistDebounceMs, () => writeAdapter(live.current.adapter, live.current.version, next));
	};
	const setApi = ctx?.setApi;
	const onReadyRef = React.useRef(onReady);
	React.useLayoutEffect(() => {
		onReadyRef.current = onReady;
	});
	React.useEffect(() => {
		const dock = dockRef.current;
		if (!dock) return void 0;
		let cancelled = false;
		const tabsterApi = buildTabsterApi({
			dock,
			live,
			editSnapshotRef,
			setIsEditing
		});
		const boot = async () => {
			const liveAdapter = live.current.adapter;
			if (liveAdapter) try {
				const loaded = await liveAdapter.load();
				if (cancelled) return;
				const migrated = loaded ? chainMigrate(loaded, live.current.version, live.current.migrators) : null;
				if (migrated && !tabsterApi.restore(migrated)) console.warn("[Tabster] adapter snapshot restore failed — falling back to initial panels");
			} catch (err) {
				console.warn("[Tabster] adapter load failed", err);
			}
			if (cancelled) return;
			previousRef.current = dock.getLayout();
			bootedRef.current = true;
			tabsterApiRef.current = tabsterApi;
			setApi?.(tabsterApi);
			onReadyRef.current?.({ api: tabsterApi });
		};
		boot();
		return () => {
			cancelled = true;
			bootedRef.current = false;
			tabsterApiRef.current = null;
			setApi?.(null);
		};
	}, [setApi]);
	React.useEffect(() => () => {
		if (persistTimerRef.current === null) return;
		clearTimeout(persistTimerRef.current);
		persistTimerRef.current = null;
		const dock = dockRef.current;
		if (live.current.autoPersist && dock && !editSnapshotRef.current) writeAdapter(live.current.adapter, live.current.version, dock.getLayout());
	}, []);
	useTabsterKeyboard(tabsterApiRef, keyboard);
	return /* @__PURE__ */ jsxs("div", {
		"data-tabster-root": true,
		"data-theme": resolvedDark ? "dark" : "light",
		"data-editing": isEditing ? "true" : void 0,
		className: cn("tabster-root relative flex h-full w-full flex-col", theme?.name === "dark" && "dark", className),
		children: [
			/* @__PURE__ */ jsx(DockStyles, {}),
			/* @__PURE__ */ jsx("div", {
				className: "tabster-dock min-h-0 flex-1",
				children: /* @__PURE__ */ jsx(Dock, {
					ref: dockRef,
					panels: registry,
					defaultLayout: startLayout,
					parts,
					migrators: DOCK_MIGRATORS,
					popoutHost,
					label: "Tabster",
					onLayoutChange: handleChange
				})
			}),
			footer ? /* @__PURE__ */ jsx("div", {
				className: "tabster-footer shrink-0",
				children: footer
			}) : null
		]
	});
}
//#endregion
export { Tabster };
