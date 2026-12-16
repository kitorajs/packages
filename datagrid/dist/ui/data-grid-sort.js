"use client";
import { useDataGridUI } from "../ui-provider.js";
import { DataGridKeyHint } from "../keyboard/key-hint.js";
import { DATAGRID_COMMANDS } from "../keyboard/commands.js";
import { useRowReorderDnd } from "../state/use-row-reorder-dnd.js";
import { DataGridHint } from "./hint.js";
import { useListNavigation } from "../keyboard/use-list-navigation.js";
import * as React from "react";
import { cn } from "@kitora/ui/utils";
import { Fragment, jsx, jsxs } from "react/jsx-runtime";
import { TruncatedText } from "@kitora/ui/truncate";
import { ArrowDown, ArrowDownUp, ArrowUp, ChevronDown, ChevronUp, GripVertical, Plus, X } from "lucide-react";
import { Button } from "@kitora/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@kitora/ui/popover";
//#region src/ui/data-grid-sort.tsx
/**
* Multi-rule sort dropdown — ranked rules at the top with drag-reorder,
* up/down arrows, asc/desc toggle, individual remove. Available fields
* below; click to append. Arrow-key nav across the entire list.
*
* Mirrors the reference `SortDropdown` and adds DnD-kit drag-and-drop on
* each active rule's grip handle for one-grab reorder.
*/
function DataGridSort({ options, showShortcut = true }) {
	const { sort: value, setSort } = useDataGridUI();
	const activeMap = React.useMemo(() => {
		const m = /* @__PURE__ */ new Map();
		value.forEach((rule, index) => m.set(rule.fieldId, {
			rule,
			index
		}));
		return m;
	}, [value]);
	const active = value;
	const available = options.filter((o) => !activeMap.has(o.fieldId));
	const primary = active[0];
	const primaryLabel = primary ? options.find((o) => o.fieldId === primary.fieldId)?.label : void 0;
	const Icon = primary ? primary.direction === "asc" ? ArrowUp : ArrowDown : ArrowDownUp;
	const toggleDirection = (fieldId) => {
		setSort(value.map((r) => r.fieldId === fieldId ? {
			...r,
			direction: r.direction === "asc" ? "desc" : "asc"
		} : r));
	};
	const removeRule = (fieldId) => {
		setSort(value.filter((r) => r.fieldId !== fieldId));
	};
	const addRule = (fieldId, dir = "asc") => {
		setSort([...value, {
			fieldId,
			direction: dir
		}]);
	};
	const moveRuleByIndex = (fromIdx, toIdx) => {
		if (fromIdx === toIdx || toIdx < 0 || toIdx >= value.length) return;
		const next = [...value];
		const [moved] = next.splice(fromIdx, 1);
		next.splice(toIdx, 0, moved);
		setSort(next);
	};
	const moveRule = (fieldId, dir) => {
		const i = value.findIndex((r) => r.fieldId === fieldId);
		if (i < 0) return;
		moveRuleByIndex(i, i + dir);
	};
	const clearAll = () => setSort([]);
	const ruleIds = React.useMemo(() => value.map((r) => r.fieldId), [value]);
	const ruleReorder = useRowReorderDnd({
		enabled: value.length > 1,
		rowIds: ruleIds,
		selectedIds: [],
		orientation: "vertical",
		mode: "handle",
		preview: "clone",
		onMove: ([fieldId], beforeId) => {
			if (fieldId === void 0) return;
			const rule = value.find((r) => r.fieldId === fieldId);
			if (!rule) return;
			const next = value.filter((r) => r.fieldId !== fieldId);
			const at = beforeId === null ? next.length : next.findIndex((r) => r.fieldId === beforeId);
			next.splice(at < 0 ? next.length : at, 0, rule);
			setSort(next);
		}
	});
	const flat = React.useMemo(() => {
		const out = [];
		active.forEach((rule, index) => out.push({
			kind: "active",
			rule,
			index
		}));
		for (const opt of available) out.push({
			kind: "available",
			opt
		});
		return out;
	}, [active, available]);
	const nav = useListNavigation({
		count: flat.length,
		onSelect: (i) => {
			const item = flat[i];
			if (!item) return;
			if (item.kind === "active") toggleDirection(item.rule.fieldId);
			else addRule(item.opt.fieldId, item.opt.directions?.[0] ?? "asc");
		},
		resetKey: `${active.length}:${available.length}`
	});
	return /* @__PURE__ */ jsxs(Popover, { children: [/* @__PURE__ */ jsx(PopoverTrigger, {
		asChild: true,
		children: /* @__PURE__ */ jsxs(Button, {
			variant: "outline",
			size: "sm",
			className: "h-7 gap-1.5 px-2 text-xs",
			children: [
				/* @__PURE__ */ jsx(Icon, { className: "size-3" }),
				primary ? /* @__PURE__ */ jsxs("span", {
					className: "inline-flex items-center gap-0.5",
					children: [primaryLabel, /* @__PURE__ */ jsx("span", {
						className: "text-muted-foreground",
						children: primary.direction === "asc" ? "↑" : "↓"
					})]
				}) : "Sort",
				active.length > 1 && /* @__PURE__ */ jsxs("span", {
					className: "inline-flex h-3.5 min-w-3.5 items-center justify-center rounded-sm bg-primary px-1 text-[9px] tabular-nums text-primary-foreground",
					children: ["+", active.length - 1]
				}),
				showShortcut && /* @__PURE__ */ jsx(DataGridKeyHint, {
					command: DATAGRID_COMMANDS.openSort,
					fallback: "s",
					className: "ms-0.5"
				})
			]
		})
	}), /* @__PURE__ */ jsxs(PopoverContent, {
		align: "end",
		"aria-label": "Sort",
		className: "min-w-56 p-0.5",
		onKeyDown: nav.onKeyDown,
		children: [active.length === 0 && available.length === 0 ? /* @__PURE__ */ jsx("div", {
			className: "px-2 py-3 text-center text-xs text-muted-foreground",
			children: "No sortable fields"
		}) : null, (() => {
			let i = -1;
			return /* @__PURE__ */ jsxs(Fragment, { children: [
				active.length > 0 && /* @__PURE__ */ jsx("div", {
					className: "flex flex-col",
					children: active.map((rule, ruleIdx) => {
						i += 1;
						const idx = i;
						const isActive = nav.activeIndex === idx;
						const opt = options.find((o) => o.fieldId === rule.fieldId);
						return /* @__PURE__ */ jsxs(SortRuleRow, {
							index: idx,
							getItemRef: nav.getItemRef,
							dragProps: ruleReorder.itemProps(rule.fieldId),
							label: opt?.label ?? rule.fieldId,
							onMouseMove: () => nav.setActiveIndex(idx),
							className: cn("flex h-7 items-center gap-1.5 rounded-sm px-1.5 text-xs hover:bg-accent", isActive && "bg-accent"),
							dropSide: ruleReorder.dropMark?.rowId === rule.fieldId ? ruleReorder.dropMark.side : null,
							children: [
								/* @__PURE__ */ jsx(DataGridHint, {
									label: "Drag to reorder",
									children: /* @__PURE__ */ jsxs("span", {
										...ruleHandleProps(ruleReorder.handleProps(rule.fieldId), opt?.label ?? rule.fieldId),
										className: "inline-flex w-4 shrink-0 cursor-grab items-center justify-start rounded-sm text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring active:cursor-grabbing",
										children: [/* @__PURE__ */ jsx(GripVertical, { className: "size-2.5" }), /* @__PURE__ */ jsx("span", {
											className: "ms-0.5 tabular-nums",
											children: idx + 1
										})]
									})
								}),
								active.length > 1 && /* @__PURE__ */ jsxs("span", {
									className: "-my-1 flex flex-col",
									children: [/* @__PURE__ */ jsx("button", {
										type: "button",
										tabIndex: -1,
										onClick: (e) => {
											e.stopPropagation();
											moveRule(rule.fieldId, -1);
										},
										disabled: ruleIdx === 0,
										className: "inline-flex size-3 items-center justify-center rounded text-muted-foreground outline-none hover:text-foreground disabled:opacity-30",
										"aria-label": "Move up",
										children: /* @__PURE__ */ jsx(ChevronUp, { className: "size-2.5" })
									}), /* @__PURE__ */ jsx("button", {
										type: "button",
										tabIndex: -1,
										onClick: (e) => {
											e.stopPropagation();
											moveRule(rule.fieldId, 1);
										},
										disabled: ruleIdx === active.length - 1,
										className: "inline-flex size-3 items-center justify-center rounded text-muted-foreground outline-none hover:text-foreground disabled:opacity-30",
										"aria-label": "Move down",
										children: /* @__PURE__ */ jsx(ChevronDown, { className: "size-2.5" })
									})]
								}),
								/* @__PURE__ */ jsx("button", {
									type: "button",
									onClick: () => toggleDirection(rule.fieldId),
									className: "min-w-0 flex-1 text-start outline-none",
									tabIndex: -1,
									children: /* @__PURE__ */ jsx(TruncatedText, {
										className: "block",
										children: opt?.label ?? rule.fieldId
									})
								}),
								/* @__PURE__ */ jsx("button", {
									type: "button",
									onClick: (e) => {
										e.stopPropagation();
										toggleDirection(rule.fieldId);
									},
									className: "inline-flex size-5 items-center justify-center rounded text-muted-foreground hover:text-foreground",
									"aria-label": "Toggle direction",
									tabIndex: -1,
									children: rule.direction === "asc" ? /* @__PURE__ */ jsx(ArrowUp, { className: "size-3" }) : /* @__PURE__ */ jsx(ArrowDown, { className: "size-3" })
								}),
								/* @__PURE__ */ jsx("button", {
									type: "button",
									onClick: (e) => {
										e.stopPropagation();
										removeRule(rule.fieldId);
									},
									className: "inline-flex size-5 items-center justify-center rounded text-muted-foreground hover:text-destructive",
									"aria-label": "Remove sort",
									tabIndex: -1,
									children: /* @__PURE__ */ jsx(X, { className: "size-3" })
								})
							]
						}, rule.fieldId);
					})
				}),
				active.length > 0 && available.length > 0 && /* @__PURE__ */ jsx("div", { className: "my-0.5 h-px bg-border" }),
				available.length > 0 && /* @__PURE__ */ jsxs("div", {
					className: "flex flex-col",
					children: [/* @__PURE__ */ jsx("div", {
						className: "px-2 pb-1 pt-1.5 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground",
						children: active.length > 0 ? "Add sort" : "Sort by"
					}), available.map((opt) => {
						i += 1;
						const idx = i;
						const isActive = nav.activeIndex === idx;
						const dirs = opt.directions ?? ["asc", "desc"];
						return /* @__PURE__ */ jsxs("button", {
							type: "button",
							ref: nav.getItemRef(idx),
							onMouseMove: () => nav.setActiveIndex(idx),
							onClick: () => addRule(opt.fieldId, dirs[0] ?? "asc"),
							tabIndex: -1,
							className: cn("flex h-7 w-full items-center gap-1.5 rounded-sm px-2 text-start text-xs outline-none hover:bg-accent", isActive && "bg-accent"),
							children: [
								/* @__PURE__ */ jsx(Plus, { className: "size-2.5 shrink-0 text-muted-foreground" }),
								/* @__PURE__ */ jsx(TruncatedText, {
									className: "flex-1",
									side: "inline-end",
									children: opt.label
								}),
								dirs.length > 1 && /* @__PURE__ */ jsxs("span", {
									className: "flex items-center gap-0.5 text-muted-foreground",
									children: [/* @__PURE__ */ jsx("span", {
										role: "button",
										tabIndex: -1,
										onClick: (e) => {
											e.stopPropagation();
											addRule(opt.fieldId, "asc");
										},
										onKeyDown: (e) => {
											if (e.key !== "Enter" && e.key !== " ") return;
											e.preventDefault();
											e.stopPropagation();
											addRule(opt.fieldId, "asc");
										},
										className: "inline-flex size-5 items-center justify-center rounded hover:text-foreground",
										"aria-label": "Add ascending",
										children: /* @__PURE__ */ jsx(ArrowUp, { className: "size-3" })
									}), /* @__PURE__ */ jsx("span", {
										role: "button",
										tabIndex: -1,
										onClick: (e) => {
											e.stopPropagation();
											addRule(opt.fieldId, "desc");
										},
										onKeyDown: (e) => {
											if (e.key !== "Enter" && e.key !== " ") return;
											e.preventDefault();
											e.stopPropagation();
											addRule(opt.fieldId, "desc");
										},
										className: "inline-flex size-5 items-center justify-center rounded hover:text-foreground",
										"aria-label": "Add descending",
										children: /* @__PURE__ */ jsx(ArrowDown, { className: "size-3" })
									})]
								})
							]
						}, opt.fieldId);
					})]
				}),
				active.length > 1 && /* @__PURE__ */ jsxs(Fragment, { children: [/* @__PURE__ */ jsx("div", { className: "my-0.5 h-px bg-border" }), /* @__PURE__ */ jsxs("button", {
					type: "button",
					onClick: clearAll,
					className: "flex h-7 w-full items-center gap-1.5 rounded-sm px-2 text-xs text-muted-foreground hover:bg-accent hover:text-foreground",
					children: [/* @__PURE__ */ jsx(X, { className: "size-2.5" }), "Clear all"]
				})] })
			] });
		})()]
	})] });
}
/** The grip's props: the kit handle marker plus button semantics, so the grip is focusable and Space picks the rule up. */
function ruleHandleProps(marker, label) {
	return Object.keys(marker).length === 0 ? {} : {
		...marker,
		role: "button",
		tabIndex: 0,
		"aria-label": `Reorder sort ${label}`
	};
}
/**
* One active sort rule: the list-navigation ref (scroll into view) and the
* DnD kit registration ref on the same element. Both refs are stable per
* (index, row), so a re-render mid-drag never unregisters the row.
*/
function SortRuleRow({ index, getItemRef, dragProps, label, dropSide, className, onMouseMove, children }) {
	const navRef = React.useMemo(() => getItemRef(index), [getItemRef, index]);
	const dragRef = dragProps.ref;
	const ref = React.useCallback((el) => {
		navRef(el);
		const off = dragRef?.(el);
		return () => {
			off?.();
			navRef(null);
		};
	}, [navRef, dragRef]);
	return /* @__PURE__ */ jsx("div", {
		ref,
		"data-dnd-label": label,
		onMouseMove,
		className: cn(className, dropSide === "before" && "border-t-2 border-t-primary", dropSide === "after" && "border-b-2 border-b-primary"),
		children
	});
}
//#endregion
export { DataGridSort };
