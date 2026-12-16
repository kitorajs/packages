"use client";
import { useSearchBox } from "../react/use-search-box.js";
import { ArrowRightIcon, ClockIcon, ReturnIcon } from "./icons.js";
import { createContext, useContext, useMemo } from "react";
import { Kbd } from "@kitora/keyboard";
import { SearchIcon, XIcon } from "@kitora/collections";
import { cn } from "@kitora/ui/utils";
import { Fragment, jsx, jsxs } from "react/jsx-runtime";
import { Button } from "@kitora/ui/button";
import { Highlight } from "@kitora/ui/highlight";
import { TruncatedText } from "@kitora/ui/truncate";
//#region src/ui/search-box.tsx
const SearchBoxContext = /* @__PURE__ */ createContext(null);
/** The controller the enclosing `SearchBox.Root` provides; throws outside one (a wiring mistake, not a runtime state). */
function useSearchBoxContext() {
	const value = useContext(SearchBoxContext);
	if (!value) throw new Error("SearchBox parts must sit inside <SearchBox.Root controller={…}>");
	return value;
}
/** Provides the controller to the parts and closes the popover when focus leaves it. `data-open`, `data-variant`, `data-status`. */
function SearchBoxRoot({ controller, className, children }) {
	return /* @__PURE__ */ jsx(SearchBoxContext.Provider, {
		value: controller,
		children: /* @__PURE__ */ jsx("div", {
			"data-search-box": "",
			...controller.getRootProps(),
			className: cn("relative w-full text-[13px]", className),
			children
		})
	});
}
/** The bordered field around the icon, input and trailing control. */
function SearchBoxControl({ className, children }) {
	return /* @__PURE__ */ jsx("div", {
		"data-search-box-control": "",
		className: cn("flex h-8 items-center gap-2 rounded-lg border border-input bg-background px-2.5 transition-colors focus-within:border-ring focus-within:ring-3 focus-within:ring-ring/30 dark:bg-input/30", className),
		children: children ?? /* @__PURE__ */ jsxs(Fragment, { children: [
			/* @__PURE__ */ jsx(SearchIcon, { className: "size-3.5 shrink-0 text-muted-foreground" }),
			/* @__PURE__ */ jsx(SearchBoxInput, {}),
			/* @__PURE__ */ jsx(SearchBoxClear, {}),
			/* @__PURE__ */ jsx(SearchBoxShortcut, {})
		] })
	});
}
/** The combobox input. */
function SearchBoxInput({ className, placeholder = "Search…" }) {
	const box = useSearchBoxContext();
	return /* @__PURE__ */ jsx("input", {
		...box.getInputProps(),
		placeholder,
		className: cn("h-full min-w-0 flex-1 bg-transparent outline-none placeholder:text-muted-foreground", className)
	});
}
/** Clears the query; renders only while there is one. */
function SearchBoxClear({ className }) {
	const box = useSearchBoxContext();
	if (!box.query) return null;
	return /* @__PURE__ */ jsx(Button, {
		type: "button",
		variant: "ghost",
		size: "icon-xs",
		"aria-label": "Clear search",
		onClick: box.clear,
		className: cn("size-5 text-muted-foreground", className),
		children: /* @__PURE__ */ jsx(XIcon, { className: "size-3" })
	});
}
/** The focus key's caps (the keyboard kit's `Kbd`), while the query is empty and there is a shortcut. */
function SearchBoxShortcut({ className }) {
	const box = useSearchBoxContext();
	if (box.query || box.shortcut === void 0) return null;
	return /* @__PURE__ */ jsx(Kbd, {
		binding: box.shortcut,
		className
	});
}
/** The dropdown (popover) or panel (inline); renders only while the list should show. */
function SearchBoxPopup({ className, children }) {
	const box = useSearchBoxContext();
	if (!box.showList) return null;
	return /* @__PURE__ */ jsx("div", {
		"data-search-box-popup": "",
		"data-variant": box.variant,
		className: cn("overflow-hidden text-popover-foreground", box.variant === "popover" ? "absolute inset-x-0 top-full z-50 mt-1 rounded-lg bg-[color:var(--dk-menu-bg,var(--popover))] [backdrop-filter:var(--dk-menu-filter,none)] shadow-lg ring-1 ring-foreground/10" : "mt-2 rounded-lg border bg-popover", className),
		children
	});
}
/** The listbox the options sit in. */
function SearchBoxList({ className, children, maxHeight = 360 }) {
	const box = useSearchBoxContext();
	return /* @__PURE__ */ jsx("div", {
		...box.getListProps(),
		className: cn("overflow-y-auto p-1", className),
		style: { maxHeight },
		children
	});
}
/** A labelled group of options. `count` shows after the label; `action` sits at the end of the heading row. */
function SearchBoxGroup({ label, count, action, className, labelClassName, children }) {
	const headingId = `${useSearchBoxContext().ids.list}-g-${typeof label === "string" ? label.replace(/\W+/g, "-") : "group"}`;
	return /* @__PURE__ */ jsxs("div", {
		role: "group",
		"aria-labelledby": label === void 0 ? void 0 : headingId,
		"aria-label": label === void 0 ? "Results" : void 0,
		"data-search-box-group": "",
		className: cn("pb-1", className),
		children: [label === void 0 ? null : /* @__PURE__ */ jsxs("div", {
			className: cn("flex items-center gap-1.5 px-2 pt-1.5 pb-0.5 text-[11px] font-medium tracking-wide text-muted-foreground uppercase", labelClassName),
			children: [
				/* @__PURE__ */ jsx("span", {
					id: headingId,
					children: label
				}),
				count === void 0 ? null : /* @__PURE__ */ jsx("span", {
					className: "tabular-nums opacity-70",
					children: count
				}),
				action ? /* @__PURE__ */ jsx("span", {
					className: "ml-auto normal-case tracking-normal",
					children: action
				}) : null
			]
		}), children]
	});
}
/** One option row, at `index` in the controller's arrow-key order. `data-active` while highlighted, `data-kind`. */
function SearchBoxOption({ index, className, children }) {
	const box = useSearchBoxContext();
	return /* @__PURE__ */ jsx("div", {
		...box.getOptionProps(index),
		className: cn("group/row flex h-8 cursor-pointer items-center gap-2 rounded-md px-2 text-[13px] data-active:bg-[color:var(--dk-menu-hl-bg,var(--accent))] data-active:text-[color:var(--dk-menu-hl-fg,var(--accent-foreground))] data-active:[--row-muted:var(--dk-menu-hl-muted,var(--muted-foreground))] data-active:[--row-ink:var(--dk-menu-hl-ink)] data-active:[--row-tint:var(--dk-menu-hl-tint)]", className),
		children
	});
}
/** A centred message row (no results, type to search). */
function SearchBoxEmpty({ className, children }) {
	return /* @__PURE__ */ jsx("p", {
		"data-search-box-empty": "",
		className: cn("px-2 py-6 text-center text-muted-foreground", className),
		children
	});
}
/** "Searching…" while an async source is answering, the error when it failed; nothing otherwise. */
function SearchBoxStatusRow({ className, loading = "Searching…", failed = "Search failed. Try again." }) {
	const box = useSearchBoxContext();
	if (box.status !== "loading" && box.status !== "error") return null;
	return /* @__PURE__ */ jsx("p", {
		role: "status",
		"data-search-box-status": box.status,
		className: cn("px-2 py-1.5 text-[12px] text-muted-foreground", box.status === "error" && "text-destructive", className),
		children: box.status === "loading" ? loading : failed
	});
}
/** The key hints under the list. */
function SearchBoxFooter({ className, children }) {
	const box = useSearchBoxContext();
	return /* @__PURE__ */ jsx("div", {
		"data-search-box-footer": "",
		className: cn("flex items-center gap-3 border-t px-2.5 py-1.5 text-[11px] text-muted-foreground", className),
		children: children ?? /* @__PURE__ */ jsxs(Fragment, { children: [
			/* @__PURE__ */ jsxs("span", {
				className: "flex items-center gap-1",
				children: [
					/* @__PURE__ */ jsx(Kbd, { binding: "Up" }),
					/* @__PURE__ */ jsx(Kbd, { binding: "Down" }),
					" move"
				]
			}),
			/* @__PURE__ */ jsxs("span", {
				className: "flex items-center gap-1",
				children: [/* @__PURE__ */ jsx(Kbd, { binding: "Enter" }), " open"]
			}),
			/* @__PURE__ */ jsxs("span", {
				className: "flex items-center gap-1",
				children: [
					/* @__PURE__ */ jsx(Kbd, { binding: "Escape" }),
					" ",
					box.variant === "popover" ? "close" : "clear"
				]
			})
		] })
	});
}
const NO_GROUPS = [];
/** The styled search box: `useSearchBox` drawn with the public parts. */
function SearchBoxPreset(props) {
	const { getLabel, getDescription, getIcon, getMeta, groups = NO_GROUPS, placeholder, className, classNames = {}, listHeight = 360, renderItem, renderEmpty, footer, ...options } = props;
	const groupOrder = useMemo(() => groups.map((g) => g.id), [groups]);
	const box = useSearchBox({
		...options,
		groupOrder
	});
	const meta = (id) => groups.find((g) => g.id === id);
	return /* @__PURE__ */ jsxs(SearchBoxRoot, {
		controller: box,
		className: cn(className, classNames.root),
		children: [/* @__PURE__ */ jsxs(SearchBoxControl, {
			className: classNames.control,
			children: [
				/* @__PURE__ */ jsx(SearchIcon, { className: "size-3.5 shrink-0 text-muted-foreground" }),
				/* @__PURE__ */ jsx(SearchBoxInput, {
					placeholder,
					className: classNames.input
				}),
				/* @__PURE__ */ jsx(SearchBoxClear, {}),
				/* @__PURE__ */ jsx(SearchBoxShortcut, {})
			]
		}), /* @__PURE__ */ jsxs(SearchBoxPopup, {
			className: classNames.popup,
			children: [/* @__PURE__ */ jsxs(SearchBoxList, {
				maxHeight: listHeight,
				className: classNames.list,
				children: [
					!box.trimmed ? box.recentOptions.length > 0 ? /* @__PURE__ */ jsx(SearchBoxGroup, {
						label: "Recent",
						className: classNames.group,
						labelClassName: classNames.groupLabel,
						action: /* @__PURE__ */ jsx("button", {
							type: "button",
							onMouseDown: (event) => event.preventDefault(),
							onClick: () => box.recent?.clear(),
							className: "text-[11px] text-muted-foreground hover:text-foreground",
							children: "Clear"
						}),
						children: box.recentOptions.map((option) => /* @__PURE__ */ jsxs(SearchBoxOption, {
							index: option.index,
							className: classNames.option,
							children: [
								/* @__PURE__ */ jsx(ClockIcon, { className: "size-3.5 shrink-0 text-[color:var(--row-muted,var(--muted-foreground))]" }),
								/* @__PURE__ */ jsx(TruncatedText, {
									measure: "rest",
									className: "flex-1",
									children: option.query
								}),
								/* @__PURE__ */ jsx(Button, {
									type: "button",
									variant: "ghost",
									size: "icon-xs",
									"aria-label": `Remove ${option.query}`,
									onMouseDown: (event) => event.preventDefault(),
									onClick: (event) => {
										event.stopPropagation();
										box.recent?.remove(option.query);
									},
									className: "size-5 text-[color:var(--row-muted,var(--muted-foreground))] opacity-0 group-hover/row:opacity-100 group-data-active/row:opacity-100",
									children: /* @__PURE__ */ jsx(XIcon, { className: "size-3" })
								})
							]
						}, option.key))
					}) : /* @__PURE__ */ jsx(SearchBoxEmpty, {
						className: classNames.empty,
						children: "Type to search"
					}) : box.hitCount === 0 ? box.status === "ready" ? /* @__PURE__ */ jsx(SearchBoxEmpty, {
						className: classNames.empty,
						children: renderEmpty ? renderEmpty(box.trimmed) : /* @__PURE__ */ jsxs(Fragment, { children: [
							"No results for “",
							box.trimmed,
							"”"
						] })
					}) : null : box.groups.map((group) => {
						const info = meta(group.id);
						return /* @__PURE__ */ jsx(SearchBoxGroup, {
							label: group.id ? info?.label ?? group.id : void 0,
							count: group.id ? group.total : void 0,
							className: classNames.group,
							labelClassName: classNames.groupLabel,
							children: group.options.map((option) => {
								const item = option.hit.item;
								const description = getDescription?.(item);
								return /* @__PURE__ */ jsx(SearchBoxOption, {
									index: option.index,
									className: classNames.option,
									children: renderItem ? renderItem(item, {
										query: box.trimmed,
										active: option.index === box.active,
										group: info
									}) : /* @__PURE__ */ jsxs(Fragment, { children: [
										/* @__PURE__ */ jsx("span", {
											className: "grid size-5 shrink-0 place-items-center text-[color:var(--row-muted,var(--muted-foreground))]",
											children: getIcon?.(item) ?? info?.icon
										}),
										/* @__PURE__ */ jsxs("span", {
											className: "flex min-w-0 flex-1 items-baseline gap-2",
											children: [/* @__PURE__ */ jsx(TruncatedText, {
												measure: "rest",
												className: "font-medium",
												children: /* @__PURE__ */ jsx(Highlight, {
													text: getLabel(item),
													query: box.trimmed,
													variant: "tint"
												})
											}), description ? /* @__PURE__ */ jsx(TruncatedText, {
												measure: "rest",
												className: "text-[12px] text-[color:var(--row-muted,var(--muted-foreground))]",
												children: /* @__PURE__ */ jsx(Highlight, {
													text: description,
													query: box.trimmed,
													variant: "tint"
												})
											}) : null]
										}),
										getMeta ? /* @__PURE__ */ jsx("span", {
											className: "shrink-0 text-[12px] text-[color:var(--row-muted,var(--muted-foreground))] tabular-nums",
											children: getMeta(item)
										}) : null,
										/* @__PURE__ */ jsx(ReturnIcon, { className: "size-3.5 shrink-0 text-[color:var(--row-muted,var(--muted-foreground))] opacity-0 group-data-active/row:opacity-100" })
									] })
								}, option.key);
							})
						}, group.id || "all");
					}),
					/* @__PURE__ */ jsx(SearchBoxStatusRow, {}),
					box.allOption ? /* @__PURE__ */ jsxs(SearchBoxOption, {
						index: box.allOption.index,
						className: classNames.option,
						children: [
							/* @__PURE__ */ jsx("span", {
								className: "grid size-5 shrink-0 place-items-center text-[color:var(--row-muted,var(--muted-foreground))]",
								children: /* @__PURE__ */ jsx(SearchIcon, { className: "size-3.5" })
							}),
							/* @__PURE__ */ jsxs("span", {
								className: "flex-1 truncate",
								children: ["See all results for ", /* @__PURE__ */ jsxs("span", {
									className: "font-medium",
									children: [
										"“",
										box.trimmed,
										"”"
									]
								})]
							}),
							/* @__PURE__ */ jsx("span", {
								className: "text-[12px] text-[color:var(--row-muted,var(--muted-foreground))] tabular-nums",
								children: box.hitCount
							}),
							/* @__PURE__ */ jsx(ArrowRightIcon, { className: "size-3.5 shrink-0 text-[color:var(--row-muted,var(--muted-foreground))]" })
						]
					}) : null
				]
			}), footer === false ? null : footer === void 0 ? /* @__PURE__ */ jsx(SearchBoxFooter, { className: classNames.footer }) : /* @__PURE__ */ jsx(SearchBoxFooter, {
				className: classNames.footer,
				children: footer
			})]
		})]
	});
}
/** The styled search box, with its parts as statics (`SearchBox.Root`, `SearchBox.Input`, …) to compose your own. */
const SearchBox = /* @__PURE__ */ Object.assign(SearchBoxPreset, {
	Root: SearchBoxRoot,
	Control: SearchBoxControl,
	Input: SearchBoxInput,
	Clear: SearchBoxClear,
	Shortcut: SearchBoxShortcut,
	Popup: SearchBoxPopup,
	List: SearchBoxList,
	Group: SearchBoxGroup,
	Option: SearchBoxOption,
	Empty: SearchBoxEmpty,
	Status: SearchBoxStatusRow,
	Footer: SearchBoxFooter
});
//#endregion
export { SearchBox, SearchBoxClear, SearchBoxControl, SearchBoxEmpty, SearchBoxFooter, SearchBoxGroup, SearchBoxInput, SearchBoxList, SearchBoxOption, SearchBoxPopup, SearchBoxRoot, SearchBoxShortcut, SearchBoxStatusRow, useSearchBoxContext };
