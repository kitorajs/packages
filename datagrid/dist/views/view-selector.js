"use client";
import { useDataGridUI } from "../ui-provider.js";
import { DataGridKeyHint } from "../keyboard/key-hint.js";
import { DATAGRID_COMMANDS } from "../keyboard/commands.js";
import { DataGridHint } from "../ui/hint.js";
import { SaveViewDialog } from "./save-view-dialog.js";
import { useSavedViews } from "./use-saved-views.js";
import * as React from "react";
import { cn } from "@kitora/ui/utils";
import { Fragment, jsx, jsxs } from "react/jsx-runtime";
import { Bookmark, BookmarkCheck, Check, ChevronDown, Pin, PinOff, Plus, Star, StarOff, Trash2 } from "lucide-react";
import { Button } from "@kitora/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuGroup, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@kitora/ui/dropdown-menu";
import { TruncatedText } from "@kitora/ui/truncate";
//#region src/views/view-selector.tsx
const ALL_LABEL = "All";
/**
* Saved-views dropdown wired to the UI provider. Captures search +
* filters + sort + hidden columns + column order + column sizes when you
* "Save as new view…" and replays them on select.
*/
function DataGridViewSelector({ scope, storage, builtinViews, applyDefaultOnMount = true, showShortcut = true }) {
	const ui = useDataGridUI();
	const { views, save, remove, setDefault, setFavorite } = useSavedViews({
		scope,
		storage,
		builtinViews
	});
	const [saveDialogOpen, setSaveDialogOpen] = React.useState(false);
	const appliedDefault = React.useRef(false);
	const activeView = views.find((v) => v.id === ui.viewId) ?? null;
	const modified = isModified(ui, activeView);
	const { setSearch, setFilters, setSort, setHiddenColumns, setColumnOrder, setColumnSizes, setViewId } = ui;
	const applyView = React.useCallback((view) => {
		setSearch(view.state.search);
		setFilters(view.state.filters);
		setSort(view.state.sort);
		setHiddenColumns(view.state.hiddenColumns ?? []);
		setColumnOrder(view.state.columnOrder ?? []);
		setColumnSizes(view.state.columnSizes ?? {});
		setViewId(view.id || null);
	}, [
		setSearch,
		setFilters,
		setSort,
		setHiddenColumns,
		setColumnOrder,
		setColumnSizes,
		setViewId
	]);
	React.useEffect(() => {
		if (!applyDefaultOnMount || appliedDefault.current) return;
		const def = views.find((v) => v.isDefault);
		if (def) {
			appliedDefault.current = true;
			applyView(def);
		}
	}, [
		views,
		applyDefaultOnMount,
		applyView
	]);
	const clearView = () => {
		ui.setSearch("");
		ui.setFilters([]);
		ui.setSort([]);
		ui.setHiddenColumns([]);
		ui.setColumnOrder([]);
		ui.setColumnSizes({});
		ui.setViewId(null);
	};
	const captureState = () => ({
		search: ui.search,
		filters: ui.filters,
		sort: ui.sort,
		hiddenColumns: ui.hiddenColumns,
		columnOrder: ui.columnOrder,
		columnSizes: ui.columnSizes
	});
	const handleCreate = async (name) => {
		const now = (/* @__PURE__ */ new Date()).toISOString();
		const created = await save({
			id: `view-${Date.now()}`,
			name,
			state: captureState(),
			createdAt: now,
			updatedAt: now
		});
		ui.setViewId(created.id);
	};
	const handleSaveChanges = async () => {
		if (!activeView || activeView.isBuiltin) return;
		await save({
			...activeView,
			state: captureState(),
			updatedAt: (/* @__PURE__ */ new Date()).toISOString()
		});
	};
	return /* @__PURE__ */ jsxs(Fragment, { children: [/* @__PURE__ */ jsxs(DropdownMenu, { children: [/* @__PURE__ */ jsx(DropdownMenuTrigger, {
		asChild: true,
		children: /* @__PURE__ */ jsxs(Button, {
			variant: "outline",
			size: "sm",
			className: "h-7 gap-1.5 px-2 text-xs",
			children: [
				/* @__PURE__ */ jsx(Bookmark, { className: "size-3" }),
				/* @__PURE__ */ jsx(TruncatedText, {
					className: "max-w-[10rem]",
					children: activeView?.name ?? ALL_LABEL
				}),
				modified && /* @__PURE__ */ jsxs(Fragment, { children: [/* @__PURE__ */ jsx(DataGridHint, {
					label: "Unsaved changes",
					children: /* @__PURE__ */ jsx("span", {
						"aria-hidden": true,
						className: "inline-block size-1.5 rounded-full bg-primary"
					})
				}), /* @__PURE__ */ jsx("span", {
					className: "sr-only",
					children: ", unsaved changes"
				})] }),
				showShortcut && /* @__PURE__ */ jsx(DataGridKeyHint, {
					command: DATAGRID_COMMANDS.openViews,
					fallback: "v",
					className: "ms-0.5"
				}),
				/* @__PURE__ */ jsx(ChevronDown, { className: "size-2.5 opacity-60" })
			]
		})
	}), /* @__PURE__ */ jsxs(DropdownMenuContent, {
		align: "end",
		className: "w-56 p-0.5",
		children: [
			/* @__PURE__ */ jsx(DropdownMenuGroup, { children: /* @__PURE__ */ jsxs(DropdownMenuItem, {
				onClick: clearView,
				className: "h-7 gap-1.5 px-2 py-0 text-xs",
				children: [/* @__PURE__ */ jsx(Check, { className: cn("size-2.5 shrink-0", !ui.viewId ? "opacity-100" : "opacity-0") }), ALL_LABEL]
			}) }),
			views.length > 0 && /* @__PURE__ */ jsx(DropdownMenuSeparator, { className: "my-0.5" }),
			views.length > 0 && /* @__PURE__ */ jsx(DropdownMenuGroup, { children: views.map((v) => /* @__PURE__ */ jsx(ViewRow, {
				view: v,
				active: ui.viewId === v.id,
				onSelect: () => applyView(v),
				onSetDefault: () => setDefault(v.isDefault ? null : v.id),
				onSetFavorite: () => setFavorite(v.id, !v.isFavorite),
				onDelete: () => {
					if (ui.viewId === v.id) ui.setViewId(null);
					remove(v.id);
				}
			}, v.id)) }),
			/* @__PURE__ */ jsx(DropdownMenuSeparator, { className: "my-0.5" }),
			/* @__PURE__ */ jsxs(DropdownMenuGroup, { children: [modified && activeView && !activeView.isBuiltin && /* @__PURE__ */ jsxs(DropdownMenuItem, {
				onClick: () => void handleSaveChanges(),
				className: "h-7 gap-1.5 px-2 py-0 text-xs",
				children: [/* @__PURE__ */ jsx(BookmarkCheck, { className: "size-3" }), "Save changes"]
			}), /* @__PURE__ */ jsxs(DropdownMenuItem, {
				onClick: () => setSaveDialogOpen(true),
				className: "h-7 gap-1.5 px-2 py-0 text-xs",
				children: [/* @__PURE__ */ jsx(Plus, { className: "size-3" }), "Save as new view…"]
			})] })
		]
	})] }), /* @__PURE__ */ jsx(SaveViewDialog, {
		open: saveDialogOpen,
		onOpenChange: setSaveDialogOpen,
		onSave: handleCreate
	})] });
}
function ViewRow({ view, active, onSelect, onSetDefault, onSetFavorite, onDelete }) {
	return /* @__PURE__ */ jsxs(Fragment, { children: [/* @__PURE__ */ jsxs(DropdownMenuItem, {
		onClick: onSelect,
		className: "group h-7 gap-1.5 px-2 py-0 text-xs",
		children: [
			/* @__PURE__ */ jsx(Check, { className: cn("size-2.5 shrink-0", active ? "opacity-100" : "opacity-0") }),
			view.isFavorite && /* @__PURE__ */ jsx(Star, { className: "size-2.5 shrink-0 fill-amber-500 text-amber-500" }),
			/* @__PURE__ */ jsx(TruncatedText, {
				className: "flex-1",
				children: view.name
			}),
			view.isDefault && /* @__PURE__ */ jsx("span", {
				className: "text-[10px] text-muted-foreground",
				children: "default"
			}),
			view.isBuiltin && /* @__PURE__ */ jsx("span", {
				className: "text-[10px] text-muted-foreground",
				children: "built-in"
			})
		]
	}), !view.isBuiltin && /* @__PURE__ */ jsxs("div", {
		className: "flex items-center gap-1 px-6 pb-1 text-[10px] text-muted-foreground",
		children: [
			/* @__PURE__ */ jsx("button", {
				type: "button",
				className: "transition-colors hover:text-foreground",
				onClick: (e) => {
					e.stopPropagation();
					onSetFavorite();
				},
				children: view.isFavorite ? /* @__PURE__ */ jsxs("span", {
					className: "inline-flex items-center gap-0.5",
					children: [/* @__PURE__ */ jsx(StarOff, { className: "size-2.5" }), "Unfavorite"]
				}) : /* @__PURE__ */ jsxs("span", {
					className: "inline-flex items-center gap-0.5",
					children: [/* @__PURE__ */ jsx(Star, { className: "size-2.5" }), "Favorite"]
				})
			}),
			/* @__PURE__ */ jsx("span", { children: "·" }),
			/* @__PURE__ */ jsx("button", {
				type: "button",
				className: "transition-colors hover:text-foreground",
				onClick: (e) => {
					e.stopPropagation();
					onSetDefault();
				},
				children: view.isDefault ? /* @__PURE__ */ jsxs("span", {
					className: "inline-flex items-center gap-0.5",
					children: [/* @__PURE__ */ jsx(PinOff, { className: "size-2.5" }), "Unpin"]
				}) : /* @__PURE__ */ jsxs("span", {
					className: "inline-flex items-center gap-0.5",
					children: [/* @__PURE__ */ jsx(Pin, { className: "size-2.5" }), "Pin"]
				})
			}),
			/* @__PURE__ */ jsx("span", { children: "·" }),
			/* @__PURE__ */ jsx("button", {
				type: "button",
				className: "transition-colors hover:text-destructive",
				onClick: (e) => {
					e.stopPropagation();
					onDelete();
				},
				children: /* @__PURE__ */ jsxs("span", {
					className: "inline-flex items-center gap-0.5",
					children: [/* @__PURE__ */ jsx(Trash2, { className: "size-2.5" }), "Delete"]
				})
			})
		]
	})] });
}
function isModified(ui, view) {
	if (!view) return ui.search !== "" || ui.filters.length > 0 || ui.sort.length > 0;
	const viewHidden = view.state.hiddenColumns ?? [];
	const viewOrder = view.state.columnOrder ?? [];
	const viewSizes = view.state.columnSizes ?? {};
	return ui.search !== view.state.search || !arraysEq(ui.filters, view.state.filters, condEq) || !arraysEq(ui.sort, view.state.sort, sortEq) || !arraysEq(ui.hiddenColumns, viewHidden, strEq) || !arraysEq(ui.columnOrder, viewOrder, strEq) || !sizesEq(ui.columnSizes, viewSizes);
}
function strEq(a, b) {
	return a === b;
}
function sizesEq(a, b) {
	const ak = Object.keys(a);
	const bk = Object.keys(b);
	if (ak.length !== bk.length) return false;
	for (const k of ak) if (a[k] !== b[k]) return false;
	return true;
}
function arraysEq(a, b, eq) {
	if (a.length !== b.length) return false;
	for (let i = 0; i < a.length; i++) if (!eq(a[i], b[i])) return false;
	return true;
}
function condEq(a, b) {
	return a.fieldId === b.fieldId && a.operator === b.operator && JSON.stringify(a.value) === JSON.stringify(b.value);
}
function sortEq(a, b) {
	return a.fieldId === b.fieldId && a.direction === b.direction;
}
//#endregion
export { DataGridViewSelector };
