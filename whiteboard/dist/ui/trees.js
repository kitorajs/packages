"use client";
import { MindMapCanvas, useMindMap } from "../react/mindmap.js";
import { OrgChartCanvas, useOrgChart } from "../react/orgchart.js";
import { Divider, IconButton, Panel, ToolbarPanel } from "./parts.js";
import { Fragment, jsx, jsxs } from "react/jsx-runtime";
import { cn } from "@kitora/ui/utils";
import { ChevronDown, ChevronUp, FoldVertical, Maximize, Minus, Plus, Trash2, UnfoldVertical } from "lucide-react";
import { Avatar, AvatarFallback } from "@kitora/ui/avatar";
import { SearchInput } from "@kitora/ui/search-input";
import { TruncatedText } from "@kitora/ui/truncate";
//#region src/ui/trees.tsx
const SURFACE = "relative h-full w-full overflow-hidden bg-background text-[13px] select-none";
/** Topic wrapper classes by depth and state; `--topic-color` carries the branch colour. */
const TOPIC_CLASS = /* @__PURE__ */ cn("flex cursor-default items-center rounded-lg transition-shadow", "data-[depth=0]:justify-center data-[depth=0]:rounded-xl data-[depth=0]:bg-foreground data-[depth=0]:px-3 data-[depth=0]:text-[15px] data-[depth=0]:font-semibold data-[depth=0]:text-background", "data-[depth=1]:border-2 data-[depth=1]:border-[var(--topic-color)] data-[depth=1]:bg-[color-mix(in_oklab,var(--topic-color)_10%,var(--background))] data-[depth=1]:px-2.5 data-[depth=1]:font-medium", "[&:not([data-depth='0']):not([data-depth='1'])]:border-b-2 [&:not([data-depth='0']):not([data-depth='1'])]:rounded-none [&:not([data-depth='0']):not([data-depth='1'])]:border-[var(--topic-color)] [&:not([data-depth='0']):not([data-depth='1'])]:px-1.5", "data-selected:ring-2 data-selected:ring-primary data-selected:ring-offset-2 data-selected:ring-offset-background");
/** The mind map preset's topic content: the text, plus a fold button that shows the hidden count on a folded branch. */
function DefaultTopic({ node, isRoot, hiddenCount, controller }) {
	return /* @__PURE__ */ jsxs(Fragment, { children: [/* @__PURE__ */ jsx(TruncatedText, {
		measure: "rest",
		className: "flex-1",
		children: node.text
	}), !isRoot && node.children.length > 0 ? /* @__PURE__ */ jsx("button", {
		type: "button",
		tabIndex: -1,
		"aria-label": node.collapsed ? `Expand ${node.text}, ${hiddenCount} hidden` : `Collapse ${node.text}`,
		onPointerDown: (e) => e.stopPropagation(),
		onClick: () => controller.toggle(node.id),
		className: cn("ml-1 grid h-4 min-w-4 shrink-0 place-items-center rounded-full border border-[var(--topic-color)] bg-background px-1 text-[10px] leading-none font-semibold tabular-nums text-[var(--topic-color)]", !node.collapsed && "opacity-0 group-hover:opacity-100 [[data-selected]_&]:opacity-100"),
		children: node.collapsed ? hiddenCount : "−"
	}) : null] });
}
/** The styled mind map for a controller you hold (`useMindMap`), with an optional tool bar. */
function MindMapView({ controller: c, className, toolbar = true, renderTopic = DefaultTopic, label }) {
	const isRoot = c.selectedId === c.root.id;
	return /* @__PURE__ */ jsx(MindMapCanvas, {
		controller: c,
		label,
		className: cn(SURFACE, className),
		classNames: {
			topic: cn("group", TOPIC_CLASS),
			editor: "h-full w-full min-w-0 rounded-[inherit] bg-transparent px-0 text-inherit outline-none"
		},
		renderTopic,
		children: toolbar ? /* @__PURE__ */ jsxs(ToolbarPanel, {
			label: "Mind map",
			className: "absolute bottom-2 left-2 flex items-center gap-0.5 p-1",
			children: [
				/* @__PURE__ */ jsx(IconButton, {
					side: "top",
					label: "Add child",
					shortcut: "Tab",
					onClick: () => c.addChild(),
					children: /* @__PURE__ */ jsx(Plus, {})
				}),
				/* @__PURE__ */ jsx(IconButton, {
					side: "top",
					label: "Add sibling",
					shortcut: "Enter",
					disabled: isRoot,
					onClick: () => c.addSibling(),
					children: /* @__PURE__ */ jsx(ChevronDown, {})
				}),
				/* @__PURE__ */ jsx(IconButton, {
					side: "top",
					label: "Fold or unfold",
					shortcut: "Space",
					onClick: () => c.toggle(),
					children: /* @__PURE__ */ jsx(FoldVertical, {})
				}),
				/* @__PURE__ */ jsx(IconButton, {
					side: "top",
					label: "Delete topic",
					shortcut: "Delete",
					disabled: isRoot,
					onClick: () => c.remove(),
					children: /* @__PURE__ */ jsx(Trash2, {})
				}),
				/* @__PURE__ */ jsx(Divider, {}),
				/* @__PURE__ */ jsx(IconButton, {
					side: "top",
					label: "Zoom out",
					onClick: () => c.pan.zoomOut(),
					children: /* @__PURE__ */ jsx(Minus, {})
				}),
				/* @__PURE__ */ jsxs("span", {
					className: "min-w-10 text-center text-[12px] tabular-nums text-muted-foreground",
					children: [Math.round(c.pan.camera.zoom * 100), "%"]
				}),
				/* @__PURE__ */ jsx(IconButton, {
					side: "top",
					label: "Zoom in",
					onClick: () => c.pan.zoomIn(),
					children: /* @__PURE__ */ jsx(Plus, {})
				}),
				/* @__PURE__ */ jsx(IconButton, {
					side: "top",
					label: "Fit map",
					onClick: () => c.fit(),
					children: /* @__PURE__ */ jsx(Maximize, {})
				})
			]
		}) : null
	});
}
/** A complete mind map: pass `defaultRoot` (or `root` + `onChange`). */
function MindMap({ className, toolbar, label, ...options }) {
	const c = useMindMap(options);
	return /* @__PURE__ */ jsx(MindMapView, {
		controller: c,
		className,
		toolbar,
		label
	});
}
/** Two-letter initials for an avatar. */
const initials = (name) => name.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]?.toUpperCase() ?? "").join("");
/**
* Avatar hues, picked by a stable hash of the department (or name). Tailwind's 700 shades: each keeps
* the white initials above WCAG AA's 4.5:1 (the 500 shades failed axe's colour-contrast rule).
*/
const AVATAR_HUES = [
	"#4338ca",
	"#0369a1",
	"#047857",
	"#b45309",
	"#b91c1c",
	"#be185d",
	"#6d28d9",
	"#0f766e"
];
/** A stable avatar colour for `key` (a department or name), from a fixed set that keeps white initials readable. */
function avatarColor(key) {
	let h = 0;
	for (const ch of key) h = h * 31 + ch.charCodeAt(0) >>> 0;
	return AVATAR_HUES[h % AVATAR_HUES.length] ?? "#64748b";
}
/** Org card classes by state: search hit, hit in focus, selected. */
const CARD_CLASS = /* @__PURE__ */ cn("group rounded-lg border bg-card text-card-foreground shadow-[0_1px_2px_rgb(0_0_0/0.05)] transition-shadow hover:shadow-md", "data-match:border-amber-400 data-match:bg-amber-50 dark:data-match:bg-amber-500/10", "data-active-match:ring-2 data-active-match:ring-amber-500", "data-selected:ring-2 data-selected:ring-primary");
/** The org chart preset's card: avatar initials, name, title and department, plus a toggle for a manager's reports. */
function DefaultOrgCard({ node, collapsed, total, controller }) {
	const p = node.person;
	return /* @__PURE__ */ jsxs("div", {
		className: "relative flex h-full items-center gap-2.5 px-2.5",
		children: [
			/* @__PURE__ */ jsx(Avatar, {
				"aria-hidden": true,
				size: "lg",
				className: "size-9 after:hidden",
				children: /* @__PURE__ */ jsx(AvatarFallback, {
					className: "text-[12px] font-semibold text-white",
					style: { backgroundColor: avatarColor(p.department ?? p.name) },
					children: initials(p.name)
				})
			}),
			/* @__PURE__ */ jsxs("span", {
				className: "flex min-w-0 flex-col leading-tight",
				children: [
					/* @__PURE__ */ jsx(TruncatedText, {
						measure: "rest",
						className: "font-medium",
						children: p.name
					}),
					p.title ? /* @__PURE__ */ jsx(TruncatedText, {
						measure: "rest",
						className: "text-[12px] text-muted-foreground",
						children: p.title
					}) : null,
					p.department ? /* @__PURE__ */ jsx(TruncatedText, {
						measure: "rest",
						className: "text-[11px] text-muted-foreground",
						children: p.department
					}) : null
				]
			}),
			node.children.length > 0 ? /* @__PURE__ */ jsx("button", {
				type: "button",
				"aria-label": collapsed ? `Show ${total} under ${p.name}` : `Hide reports of ${p.name}`,
				"aria-expanded": !collapsed,
				onPointerDown: (e) => e.stopPropagation(),
				onClick: () => controller.toggle(p.id),
				className: "absolute -bottom-2.5 left-1/2 z-10 flex h-5 min-w-5 -translate-x-1/2 items-center justify-center gap-0.5 rounded-full border bg-background px-1.5 text-[10.5px] font-medium tabular-nums text-muted-foreground shadow-sm hover:text-foreground",
				children: collapsed ? /* @__PURE__ */ jsxs(Fragment, { children: [total, /* @__PURE__ */ jsx(ChevronDown, { className: "size-3" })] }) : /* @__PURE__ */ jsx(ChevronUp, { className: "size-3" })
			}) : null
		]
	});
}
/** The styled org chart for a controller you hold (`useOrgChart`), with search and an optional tool bar. */
function OrgChartView({ controller: c, className, toolbar = true, renderCard = DefaultOrgCard, label }) {
	return /* @__PURE__ */ jsx(OrgChartCanvas, {
		controller: c,
		label,
		className: cn(SURFACE, className),
		classNames: {
			card: CARD_CLASS,
			link: "text-foreground"
		},
		renderCard,
		children: toolbar ? /* @__PURE__ */ jsxs(Fragment, { children: [/* @__PURE__ */ jsxs(Panel, {
			className: "absolute top-2 left-2 flex items-center gap-1 p-1",
			children: [/* @__PURE__ */ jsx(SearchInput, {
				"aria-label": "Search people",
				placeholder: "Search people…",
				value: c.query,
				onValueChange: c.setQuery,
				onKeyDown: (e) => {
					if (e.key === "Enter") {
						c.nextMatch(e.shiftKey ? -1 : 1);
						e.preventDefault();
					} else if (e.key === "Escape") c.setQuery("");
				},
				containerClassName: "h-7 w-52 border-transparent bg-transparent focus-within:ring-0"
			}), c.query ? /* @__PURE__ */ jsxs(Fragment, { children: [
				/* @__PURE__ */ jsx("span", {
					"aria-live": "polite",
					className: "min-w-12 text-right text-[12px] tabular-nums text-muted-foreground",
					children: c.matches.length === 0 ? "No match" : `${c.activeMatch + 1} of ${c.matches.length}`
				}),
				/* @__PURE__ */ jsx(IconButton, {
					label: "Previous match",
					shortcut: "Shift+Enter",
					disabled: c.matches.length < 2,
					onClick: () => c.nextMatch(-1),
					children: /* @__PURE__ */ jsx(ChevronUp, {})
				}),
				/* @__PURE__ */ jsx(IconButton, {
					label: "Next match",
					shortcut: "Enter",
					disabled: c.matches.length < 2,
					onClick: () => c.nextMatch(1),
					children: /* @__PURE__ */ jsx(ChevronDown, {})
				})
			] }) : null]
		}), /* @__PURE__ */ jsxs(ToolbarPanel, {
			label: "Org chart",
			className: "absolute bottom-2 left-2 flex items-center gap-0.5 p-1",
			children: [
				/* @__PURE__ */ jsx(IconButton, {
					side: "top",
					label: "Expand all",
					onClick: () => c.expandAll(),
					children: /* @__PURE__ */ jsx(UnfoldVertical, {})
				}),
				/* @__PURE__ */ jsx(IconButton, {
					side: "top",
					label: "Collapse all",
					onClick: () => c.collapseAll(),
					children: /* @__PURE__ */ jsx(FoldVertical, {})
				}),
				/* @__PURE__ */ jsx(Divider, {}),
				/* @__PURE__ */ jsx(IconButton, {
					side: "top",
					label: "Zoom out",
					onClick: () => c.pan.zoomOut(),
					children: /* @__PURE__ */ jsx(Minus, {})
				}),
				/* @__PURE__ */ jsxs("span", {
					className: "min-w-10 text-center text-[12px] tabular-nums text-muted-foreground",
					children: [Math.round(c.pan.camera.zoom * 100), "%"]
				}),
				/* @__PURE__ */ jsx(IconButton, {
					side: "top",
					label: "Zoom in",
					onClick: () => c.pan.zoomIn(),
					children: /* @__PURE__ */ jsx(Plus, {})
				}),
				/* @__PURE__ */ jsx(IconButton, {
					side: "top",
					label: "Fit chart",
					onClick: () => c.fit(),
					children: /* @__PURE__ */ jsx(Maximize, {})
				})
			]
		})] }) : null
	});
}
/** A complete org chart from a flat people list with manager ids. */
function OrgChart({ className, toolbar, renderCard, label, ...options }) {
	const c = useOrgChart(options);
	return /* @__PURE__ */ jsx(OrgChartView, {
		controller: c,
		className,
		toolbar,
		renderCard,
		label
	});
}
//#endregion
export { CARD_CLASS, DefaultOrgCard, DefaultTopic, MindMap, MindMapView, OrgChart, OrgChartView, TOPIC_CLASS, avatarColor, initials };
