"use client";
import { useOptionalTabsterContext } from "../context.js";
import { paletteFor } from "../palette.js";
import { TabsterInlineRename } from "./inline-rename.js";
import { moveGroup } from "../internal/move-group.js";
import * as React from "react";
import { allGroups } from "@kitora/dock";
import { cn } from "@kitora/ui/utils";
import { ariaKeyShortcuts, elementScope, scopeWhen, useKeyboardOrLocal } from "@kitora/keyboard";
import { Fragment, jsx, jsxs } from "react/jsx-runtime";
import { createPortal } from "react-dom";
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, ChevronDown, ChevronRight, FileText, FolderPlus, Maximize2, Minimize2, Move, Pin, PinOff, Plus, SquarePlus, Trash2, X } from "lucide-react";
import { DRAGGABLE_ATTR, DndProvider, useDraggable, useDroppable } from "@kitora/dnd";
import { IconName } from "@kitora/ui/icon-name";
import { TruncatedText } from "@kitora/ui/truncate";
//#region src/ui/outliner.tsx
/**
* <TabsterOutliner> — VSCode "Open Editors" / JetBrains tool-window
* navigator: a tree view of the live dock state with inline rename,
* add / delete, focus, drag-move, group-move (5 directions), and
* maximize. Drives Tabster through its public `TabsterApi`.
*
* Renderable in three modes: `dock` (inline side panel), `float`
* (draggable overlay), or fully unmounted by the caller when hidden.
*/
/** Drag type of a panel row; group rows accept only this. */
const PANEL_DRAG_TYPE = "tabster-panel";
/**
* F2 renames the focused row, the platform's rename key (Windows Explorer,
* VS Code, the sidebar kit's NavTree): the keyboard twin of double-clicking a
* name. It is a `@kitora/keyboard` command, so it shows
* in a host's cheatsheet and can be rebound, and it fires only while focus is
* inside this outliner (a `data-kb-scope` plus the rule's `when`) and never
* from a text field (the rename input keeps F2).
*/
const TABSTER_OUTLINER_RENAME_COMMAND = "tabster.outliner.rename";
const RENAME_KEY = "F2";
/**
* Marks the element F2 renames from: a panel row itself, or a group's
* collapse button (the group row's only always-visible Tab stop). Its value is
* the rename target (`renameTarget`), unique across groups and panels.
*/
const RENAME_ATTR = "data-tabster-rename";
/** A rename target: groups and panels have separate id spaces. */
/** The hint on a renamable name: the whole name (the row may cut it), then how to rename it. */
function RenameHint({ name }) {
	return /* @__PURE__ */ jsxs(Fragment, { children: [/* @__PURE__ */ jsx("span", {
		className: "block font-medium [overflow-wrap:anywhere]",
		children: name
	}), "Double-click or F2 to rename"] });
}
function renameTarget(kind, id) {
	return `${kind}:${id}`;
}
/**
* The outliners mounted now, by their scope element. The command id is shared
* (one row in a cheatsheet) and the registry runs the newest registration, so
* the run looks up whichever outliner holds focus instead of closing over one.
*/
const renamers = /* @__PURE__ */ new Map();
let nextScope = 0;
/** Binds F2 (as `TABSTER_OUTLINER_RENAME_COMMAND`) to start renaming the focused row inside `hostRef`; returns the engine's platform for the rows' `aria-keyshortcuts`. */
function useRenameKey(hostRef, startRename) {
	const keyboard = useKeyboardOrLocal();
	const [scope] = React.useState(() => `tabster-outliner-${++nextScope}`);
	React.useEffect(() => {
		const host = hostRef.current;
		if (!host) return void 0;
		renamers.set(host, startRename);
		const run = () => {
			const active = host.ownerDocument.activeElement;
			const row = active instanceof Element ? active.closest(`[${RENAME_ATTR}]`) : null;
			const target = row?.getAttribute(RENAME_ATTR);
			if (!row || !target) return;
			for (const [el, start] of renamers) if (el.contains(row)) start(target);
		};
		const rules = [{
			key: RENAME_KEY,
			command: TABSTER_OUTLINER_RENAME_COMMAND,
			when: scopeWhen(scope),
			inputs: "ignore"
		}];
		const unscope = elementScope(host, scope);
		const unregister = keyboard.register({ [TABSTER_OUTLINER_RENAME_COMMAND]: {
			title: "Rename",
			category: "Tabs",
			run
		} }, "tabster");
		const keys = keyboard.keymap.add("default", rules, { source: "tabster" });
		return () => {
			keys.dispose();
			unregister();
			unscope();
			renamers.delete(host);
		};
	}, [
		keyboard,
		hostRef,
		scope,
		startRename
	]);
	return keyboard.platform;
}
/** A tree of the live dock (groups and their panels) with rename, add, delete, focus, drag-move and maximize; shown docked or floating. */
function TabsterOutliner({ api: apiProp, namesStore: namesStoreProp, panelCatalog, mode, onModeChange, panelIcons, title = "Layout", className }) {
	const ctx = useOptionalTabsterContext();
	const api = apiProp ?? ctx?.api ?? null;
	const namesStore = namesStoreProp ?? ctx?.namesStore;
	if (!namesStore) throw new Error("[Tabster] <TabsterOutliner> needs a namesStore — pass one in props or wrap in <TabsterProvider>.");
	const dock = api?.raw() ?? null;
	const layout = useDockLayout(dock);
	React.useEffect(() => {
		if (layout) namesStore.reconcile(allGroups(layout).map((g) => g.id));
	}, [layout, namesStore]);
	const [, bump] = React.useReducer((n) => n + 1, 0);
	React.useEffect(() => namesStore.subscribe(bump), [namesStore]);
	const groups = layout ? allGroups(layout) : [];
	const activeId = api?.activePanel() ?? null;
	const listRef = React.useRef(null);
	const [renaming, setRenaming] = React.useState(null);
	const rename = {
		current: renaming,
		platform: useRenameKey(listRef, setRenaming),
		start: setRenaming,
		end: (target) => {
			setRenaming(null);
			requestAnimationFrame(() => {
				const doc = listRef.current?.ownerDocument;
				if (doc && doc.activeElement && doc.activeElement !== doc.body) return;
				const rows = listRef.current?.querySelectorAll(`[${RENAME_ATTR}]`) ?? [];
				for (const row of rows) if (row.getAttribute(RENAME_ATTR) === target) row.focus();
			});
		}
	};
	const addGroup = React.useCallback(() => {
		if (!api) return;
		const current = api.raw()?.getLayout();
		const ref = api.activePanel() ?? (current ? Object.keys(current.panels)[0] : void 0);
		const fallbackType = panelCatalog[0];
		if (!fallbackType) return;
		api.addPanel({
			id: `${fallbackType.type}.${Date.now()}`,
			component: fallbackType.type,
			title: fallbackType.defaultTitle ?? fallbackType.label,
			position: ref ? {
				referencePanel: ref,
				direction: "right"
			} : void 0
		});
	}, [api, panelCatalog]);
	const body = /* @__PURE__ */ jsxs(Fragment, { children: [/* @__PURE__ */ jsx(OutlinerHeader, {
		title,
		mode,
		onModeChange,
		onAddGroup: addGroup
	}), /* @__PURE__ */ jsx("div", {
		ref: listRef,
		className: "flex-1 overflow-y-auto py-1",
		children: groups.length === 0 ? /* @__PURE__ */ jsx("div", {
			className: "px-3 py-4 text-[11px] text-muted-foreground",
			children: "No groups yet. Click the folder+ icon to add one."
		}) : groups.map((g, i) => /* @__PURE__ */ jsx(GroupRow, {
			groupId: g.id,
			isMaximized: layout?.maximized === g.id,
			groupPanels: panelsOf(layout, g),
			index: i,
			activePanelId: activeId,
			api,
			dock,
			namesStore,
			panelCatalog,
			panelIcons,
			rename
		}, g.id))
	})] });
	const onMove = (op) => {
		const panelId = op.ids[0];
		if (!panelId || !api) return;
		api.movePanel(panelId, { groupId: op.to.container });
	};
	if (mode === "float") return /* @__PURE__ */ jsx(DndProvider, {
		onMove,
		children: /* @__PURE__ */ jsx(FloatShell, { children: body })
	});
	return /* @__PURE__ */ jsx(DndProvider, {
		onMove,
		children: /* @__PURE__ */ jsx("aside", {
			className: cn("flex h-full w-[280px] shrink-0 flex-col border-l border-border bg-surface-1", className),
			children: body
		})
	});
}
function OutlinerHeader({ title, mode, onModeChange, onAddGroup }) {
	return /* @__PURE__ */ jsxs("div", {
		className: "flex h-9 shrink-0 items-center gap-1 border-b border-border/60 bg-surface-1 px-2 text-[11px] uppercase tracking-wider text-muted-foreground",
		children: [
			/* @__PURE__ */ jsx("span", {
				className: "flex-1",
				children: title
			}),
			/* @__PURE__ */ jsx(IconName, {
				label: "Add group",
				children: /* @__PURE__ */ jsx("button", {
					type: "button",
					onClick: onAddGroup,
					className: "flex h-6 w-6 items-center justify-center rounded hover:bg-muted",
					children: /* @__PURE__ */ jsx(FolderPlus, { size: 13 })
				})
			}),
			/* @__PURE__ */ jsx(IconName, {
				label: mode === "dock" ? "Pop out" : "Dock right",
				children: /* @__PURE__ */ jsx("button", {
					type: "button",
					onClick: () => onModeChange(mode === "dock" ? "float" : "dock"),
					className: "flex h-6 w-6 items-center justify-center rounded hover:bg-muted",
					children: mode === "dock" ? /* @__PURE__ */ jsx(PinOff, { size: 13 }) : /* @__PURE__ */ jsx(Pin, { size: 13 })
				})
			}),
			/* @__PURE__ */ jsx(IconName, {
				label: "Hide",
				children: /* @__PURE__ */ jsx("button", {
					type: "button",
					onClick: () => onModeChange("hidden"),
					className: "flex h-6 w-6 items-center justify-center rounded hover:bg-muted",
					children: /* @__PURE__ */ jsx(X, { size: 13 })
				})
			})
		]
	});
}
function FloatShell({ children }) {
	const [pos, setPos] = React.useState(null);
	const dragRef = React.useRef(null);
	const mountedRef = React.useRef(false);
	if (!mountedRef.current && typeof window !== "undefined") {
		mountedRef.current = true;
		if (!pos) setPos({
			x: Math.max(16, window.innerWidth - 280 - 32),
			y: 96
		});
	}
	React.useEffect(() => {
		const onMove = (e) => {
			if (!dragRef.current) return;
			const w = 280;
			const h = 320;
			const x = Math.min(Math.max(0, e.clientX - dragRef.current.dx), Math.max(0, window.innerWidth - w));
			const y = Math.min(Math.max(0, e.clientY - dragRef.current.dy), Math.max(0, window.innerHeight - h));
			setPos({
				x,
				y
			});
		};
		const onUp = () => {
			dragRef.current = null;
		};
		window.addEventListener("mousemove", onMove);
		window.addEventListener("mouseup", onUp);
		return () => {
			window.removeEventListener("mousemove", onMove);
			window.removeEventListener("mouseup", onUp);
		};
	}, []);
	if (typeof document === "undefined" || !pos) return null;
	return createPortal(/* @__PURE__ */ jsx("div", {
		className: "fixed z-[1000] flex max-h-[80vh] w-[280px] flex-col overflow-hidden rounded-md border border-border bg-background shadow-xl",
		style: {
			left: pos.x,
			top: pos.y
		},
		children: /* @__PURE__ */ jsx("div", {
			role: "presentation",
			onMouseDown: (e) => {
				if (e.target instanceof Element && e.target.closest(`[${DRAGGABLE_ATTR}]`)) return;
				dragRef.current = {
					dx: e.clientX - pos.x,
					dy: e.clientY - pos.y
				};
				e.preventDefault();
			},
			className: "cursor-move",
			children
		})
	}), document.body);
}
/** The dock's live layout, re-read on every change (null until the dock is ready). */
function useDockLayout(dock) {
	const subscribe = React.useCallback((onChange) => dock ? dock.subscribe(onChange) : () => void 0, [dock]);
	return React.useSyncExternalStore(subscribe, () => dock?.getLayout() ?? null, () => null);
}
/** A group's panels, in tab order. */
function panelsOf(layout, group) {
	return layout ? group.panels.flatMap((id) => layout.panels[id] ?? []) : [];
}
function GroupRow({ groupId, isMaximized, groupPanels, activePanelId, api, dock, namesStore, panelCatalog, panelIcons, rename }) {
	const [collapsed, setCollapsed] = React.useState(false);
	const [addMenuOpen, setAddMenuOpen] = React.useState(false);
	const [moveMenuOpen, setMoveMenuOpen] = React.useState(false);
	const target = renameTarget("group", groupId);
	const renaming = rename.current === target;
	const drop = useDroppable({
		id: groupId,
		kind: "container",
		accepts: [PANEL_DRAG_TYPE],
		accept: (source) => source.container !== groupId
	});
	const [, bump] = React.useReducer((n) => n + 1, 0);
	React.useEffect(() => namesStore.subscribe(bump), [namesStore]);
	const displayName = namesStore.getName(groupId) ?? groupId;
	const palette = paletteFor(groupId);
	const onAddPanel = (panelType) => {
		if (!api) return;
		setAddMenuOpen(false);
		api.addPanel({
			id: `${panelType.type}.${Date.now()}`,
			component: panelType.type,
			title: panelType.defaultTitle ?? panelType.label,
			position: {
				referenceGroup: groupId,
				direction: "within"
			}
		});
	};
	const onDeleteGroup = () => {
		if (!api) return;
		for (const p of groupPanels) api.removePanel(p.id);
	};
	const onToggleMaximize = () => {
		dock?.toggleMaximize(groupId);
	};
	return /* @__PURE__ */ jsxs("div", {
		ref: drop.ref,
		"data-dnd-label": `group ${displayName}`,
		className: cn(drop.isOver && "bg-primary/5"),
		children: [/* @__PURE__ */ jsxs("div", {
			className: "group flex h-7 items-center gap-1 px-1 text-[12px] hover:bg-[color:var(--dk-list-hover,color-mix(in_oklab,var(--muted)_60%,transparent))]",
			children: [
				/* @__PURE__ */ jsx("button", {
					type: "button",
					"aria-label": collapsed ? `Expand ${displayName}` : `Collapse ${displayName}`,
					"aria-expanded": !collapsed,
					"aria-keyshortcuts": ariaKeyShortcuts([RENAME_KEY], rename.platform),
					[RENAME_ATTR]: target,
					onClick: () => setCollapsed((v) => !v),
					className: "flex h-5 w-5 items-center justify-center text-muted-foreground",
					children: collapsed ? /* @__PURE__ */ jsx(ChevronRight, { size: 12 }) : /* @__PURE__ */ jsx(ChevronDown, { size: 12 })
				}),
				/* @__PURE__ */ jsx("span", { className: cn("size-2 shrink-0 rounded-full", palette.dot) }),
				renaming ? /* @__PURE__ */ jsx(TabsterInlineRename, {
					initial: displayName,
					onCommit: (next) => {
						rename.end(target);
						if (next.trim()) namesStore.setName(groupId, next.trim());
					},
					onCancel: () => rename.end(target)
				}) : /* @__PURE__ */ jsx(IconName, {
					label: /* @__PURE__ */ jsx(RenameHint, { name: displayName }),
					hint: true,
					children: /* @__PURE__ */ jsx("span", {
						className: "flex-1 cursor-text truncate font-medium",
						onDoubleClick: () => rename.start(target),
						children: displayName
					})
				}),
				/* @__PURE__ */ jsx("span", {
					className: "shrink-0 pr-1 font-mono text-[10px] tabular-nums text-muted-foreground",
					children: groupPanels.length
				}),
				/* @__PURE__ */ jsxs("div", {
					className: "relative",
					children: [/* @__PURE__ */ jsx(IconName, {
						label: "Add panel",
						children: /* @__PURE__ */ jsx("button", {
							type: "button",
							onClick: () => setAddMenuOpen((v) => !v),
							className: "hidden h-5 w-5 items-center justify-center rounded hover:bg-muted group-hover:flex",
							children: /* @__PURE__ */ jsx(Plus, { size: 12 })
						})
					}), addMenuOpen ? /* @__PURE__ */ jsx("div", {
						className: "absolute right-0 top-6 z-20 w-36 rounded-md border border-border bg-popover p-1 shadow-md",
						onMouseLeave: () => setAddMenuOpen(false),
						children: panelCatalog.map((panelType) => {
							const Icon = panelType.Icon ?? FileText;
							return /* @__PURE__ */ jsxs("button", {
								type: "button",
								onClick: () => onAddPanel(panelType),
								className: "flex w-full items-center gap-2 rounded px-2 py-1 text-left text-[12px] hover:bg-muted",
								children: [/* @__PURE__ */ jsx(Icon, { size: 12 }), panelType.label]
							}, panelType.type);
						})
					}) : null]
				}),
				/* @__PURE__ */ jsxs("div", {
					className: "relative",
					children: [/* @__PURE__ */ jsx(IconName, {
						label: "Move group",
						children: /* @__PURE__ */ jsx("button", {
							type: "button",
							onClick: () => setMoveMenuOpen((v) => !v),
							className: "hidden h-5 w-5 items-center justify-center rounded hover:bg-muted group-hover:flex",
							children: /* @__PURE__ */ jsx(Move, { size: 12 })
						})
					}), moveMenuOpen ? /* @__PURE__ */ jsx(MoveGroupMenu, {
						dock,
						namesStore,
						sourceGroupId: groupId,
						onClose: () => setMoveMenuOpen(false)
					}) : null]
				}),
				/* @__PURE__ */ jsx(IconName, {
					label: isMaximized ? "Restore size" : "Maximize",
					children: /* @__PURE__ */ jsx("button", {
						type: "button",
						onClick: onToggleMaximize,
						className: "hidden h-5 w-5 items-center justify-center rounded hover:bg-muted group-hover:flex",
						children: isMaximized ? /* @__PURE__ */ jsx(Minimize2, { size: 12 }) : /* @__PURE__ */ jsx(Maximize2, { size: 12 })
					})
				}),
				/* @__PURE__ */ jsx(IconName, {
					label: "Delete group",
					children: /* @__PURE__ */ jsx("button", {
						type: "button",
						onClick: onDeleteGroup,
						className: "hidden h-5 w-5 items-center justify-center rounded hover:bg-destructive/10 hover:text-destructive group-hover:flex",
						children: /* @__PURE__ */ jsx(Trash2, { size: 12 })
					})
				})
			]
		}), !collapsed ? /* @__PURE__ */ jsx("div", {
			className: "pb-1 pl-6",
			role: groupPanels.length === 0 ? void 0 : "list",
			"aria-label": groupPanels.length === 0 ? void 0 : `${displayName} panels`,
			children: groupPanels.length === 0 ? /* @__PURE__ */ jsx("div", {
				className: "py-1 pl-2 pr-2 text-[11px] italic text-muted-foreground",
				children: "Empty · drop a panel here"
			}) : groupPanels.map((p, panelIndex) => /* @__PURE__ */ jsx(PanelRow, {
				id: p.id,
				groupId,
				index: panelIndex,
				title: p.title,
				component: p.component,
				active: p.id === activePanelId,
				api,
				dock,
				panelIcons,
				rename
			}, p.id))
		}) : null]
	});
}
/**
* The key that opens (focuses) the panel of a focused outliner row, the
* keyboard twin of clicking it: Space and Enter belong to the row's keyboard
* drag (the dnd kit's grab keys).
*/
const OPEN_PANEL_KEY = "o";
function PanelRow({ id, groupId, index, title, component, active, api, dock, panelIcons, rename }) {
	const Icon = (component ? panelIcons?.[component] : void 0) ?? FileText;
	const target = renameTarget("panel", id);
	const renaming = rename.current === target;
	const drag = useDraggable({
		id,
		container: groupId,
		index,
		data: id,
		type: PANEL_DRAG_TYPE,
		disabled: renaming
	});
	const commit = (next) => {
		rename.end(target);
		const trimmed = next.trim();
		if (!trimmed) return;
		dock?.rename(id, trimmed);
	};
	const open = () => {
		if (renaming) return;
		api?.focusPanel(id);
	};
	return /* @__PURE__ */ jsxs("div", {
		ref: drag.ref,
		role: "listitem",
		tabIndex: 0,
		"data-dnd-label": title,
		"aria-keyshortcuts": ariaKeyShortcuts([OPEN_PANEL_KEY, RENAME_KEY], rename.platform),
		[RENAME_ATTR]: target,
		onClick: open,
		onKeyDown: (e) => {
			if (e.target !== e.currentTarget || e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey || e.key.toLowerCase() !== OPEN_PANEL_KEY) return;
			e.preventDefault();
			open();
		},
		className: cn("group flex h-6 cursor-pointer items-center gap-1.5 rounded px-1.5 text-[12px]", active ? "bg-primary/15 text-primary" : "hover:bg-muted/60"),
		children: [
			/* @__PURE__ */ jsx(Icon, {
				size: 11,
				className: "shrink-0 opacity-70"
			}),
			renaming ? /* @__PURE__ */ jsx(TabsterInlineRename, {
				initial: title,
				onCommit: commit,
				onCancel: () => rename.end(target)
			}) : /* @__PURE__ */ jsx(IconName, {
				label: /* @__PURE__ */ jsx(RenameHint, { name: title }),
				hint: true,
				children: /* @__PURE__ */ jsx("span", {
					className: "flex-1 truncate",
					onDoubleClick: (e) => {
						e.stopPropagation();
						rename.start(target);
					},
					children: title
				})
			}),
			/* @__PURE__ */ jsx(IconName, {
				label: "Close",
				children: /* @__PURE__ */ jsx("button", {
					type: "button",
					onClick: (e) => {
						e.stopPropagation();
						api?.removePanel(id);
					},
					className: "hidden h-4 w-4 items-center justify-center rounded hover:bg-destructive/10 hover:text-destructive group-hover:flex",
					children: /* @__PURE__ */ jsx(X, { size: 10 })
				})
			})
		]
	});
}
function MoveGroupMenu({ dock, namesStore, sourceGroupId, onClose }) {
	const layout = dock?.getLayout();
	const targets = (layout ? allGroups(layout) : []).filter((g) => g.id !== sourceGroupId);
	const moveSource = (direction, targetId) => {
		moveGroup(dock, sourceGroupId, targetId, direction);
		onClose();
	};
	if (targets.length === 0) return /* @__PURE__ */ jsx("div", {
		className: "absolute right-0 top-6 z-20 w-44 rounded-md border border-border bg-popover p-2 text-[11px] text-muted-foreground shadow-md",
		onMouseLeave: onClose,
		children: "Only one group — nothing to move relative to. Add another group first."
	});
	return /* @__PURE__ */ jsxs("div", {
		className: "absolute right-0 top-6 z-20 w-56 rounded-md border border-border bg-popover p-1.5 shadow-md",
		onMouseLeave: onClose,
		children: [/* @__PURE__ */ jsx("div", {
			className: "px-2 pb-1 pt-0.5 font-mono text-[10px] uppercase tracking-wider text-muted-foreground",
			children: "Move relative to…"
		}), targets.map((g) => {
			const targetId = g.id;
			const targetName = namesStore.getName(targetId) ?? targetId;
			const palette = paletteFor(targetId);
			return /* @__PURE__ */ jsxs("div", {
				className: "rounded px-2 py-1 hover:bg-muted/60",
				children: [/* @__PURE__ */ jsxs("div", {
					className: "mb-1 flex items-center gap-1.5 text-[12px] font-medium",
					children: [/* @__PURE__ */ jsx("span", { className: cn("size-2 shrink-0 rounded-full", palette.dot) }), /* @__PURE__ */ jsx(TruncatedText, { children: targetName })]
				}), /* @__PURE__ */ jsxs("div", {
					className: "flex items-center gap-1",
					children: [
						/* @__PURE__ */ jsx(MoveBtn, {
							Icon: ArrowUp,
							title: "Above",
							onClick: () => moveSource("top", targetId)
						}),
						/* @__PURE__ */ jsx(MoveBtn, {
							Icon: ArrowDown,
							title: "Below",
							onClick: () => moveSource("bottom", targetId)
						}),
						/* @__PURE__ */ jsx(MoveBtn, {
							Icon: ArrowLeft,
							title: "Left of",
							onClick: () => moveSource("left", targetId)
						}),
						/* @__PURE__ */ jsx(MoveBtn, {
							Icon: ArrowRight,
							title: "Right of",
							onClick: () => moveSource("right", targetId)
						}),
						/* @__PURE__ */ jsx(MoveBtn, {
							Icon: SquarePlus,
							title: "Merge into",
							onClick: () => moveSource("center", targetId)
						})
					]
				})]
			}, targetId);
		})]
	});
}
function MoveBtn({ Icon, title, onClick }) {
	return /* @__PURE__ */ jsx(IconName, {
		label: title,
		children: /* @__PURE__ */ jsx("button", {
			type: "button",
			onClick,
			className: "flex h-6 w-6 items-center justify-center rounded border border-transparent hover:border-border hover:bg-muted",
			children: /* @__PURE__ */ jsx(Icon, { size: 11 })
		})
	});
}
//#endregion
export { TABSTER_OUTLINER_RENAME_COMMAND, TabsterOutliner };
