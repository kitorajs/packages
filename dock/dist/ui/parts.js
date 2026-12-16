"use client";
import { DOCK_UI_CSS, DOCK_UI_STYLE_HREF } from "./styles.js";
import { Fragment } from "react";
import { Fragment as Fragment$1, jsx, jsxs } from "react/jsx-runtime";
import { WindowsStyles, neutralChrome } from "@kitora/windows";
import { ContextMenu, ContextMenuContent, ContextMenuItem, ContextMenuSeparator, ContextMenuShortcut, ContextMenuTrigger } from "@kitora/ui/context-menu";
import { IconName } from "@kitora/ui/icon-name";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@kitora/ui/dropdown-menu";
import { TruncatedText } from "@kitora/ui/truncate";
//#region src/ui/parts.tsx
/** Puts the dock stylesheet into the document once; React dedupes it by `href`, on the server too. */
function DockStyles() {
	return /* @__PURE__ */ jsxs(Fragment$1, { children: [/* @__PURE__ */ jsx("style", {
		href: DOCK_UI_STYLE_HREF,
		precedence: "default",
		children: DOCK_UI_CSS
	}), /* @__PURE__ */ jsx(WindowsStyles, {})] });
}
const ICON_PROPS = {
	width: 14,
	height: 14,
	viewBox: "0 0 16 16",
	fill: "none",
	stroke: "currentColor",
	strokeWidth: 1.4,
	strokeLinecap: "round",
	strokeLinejoin: "round",
	"aria-hidden": true
};
/** The 12 px cross the styled tabs use as their close icon. */
function CloseGlyph() {
	return /* @__PURE__ */ jsx("svg", {
		...ICON_PROPS,
		width: 12,
		height: 12,
		children: /* @__PURE__ */ jsx("path", { d: "M4 4l8 8M12 4l-8 8" })
	});
}
function ChevronGlyph() {
	return /* @__PURE__ */ jsx("svg", {
		...ICON_PROPS,
		children: /* @__PURE__ */ jsx("path", { d: "M4 6l4 4 4-4" })
	});
}
function SplitGlyph() {
	return /* @__PURE__ */ jsxs("svg", {
		...ICON_PROPS,
		children: [/* @__PURE__ */ jsx("rect", {
			x: "2.5",
			y: "3",
			width: "11",
			height: "10",
			rx: "1"
		}), /* @__PURE__ */ jsx("path", { d: "M8 3v10" })]
	});
}
function MaximizeGlyph({ restore }) {
	return restore ? /* @__PURE__ */ jsx("svg", {
		...ICON_PROPS,
		children: /* @__PURE__ */ jsx("path", { d: "M6 2.5v3.5H2.5M10 2.5v3.5h3.5M6 13.5V10H2.5M10 13.5V10h3.5" })
	}) : /* @__PURE__ */ jsx("svg", {
		...ICON_PROPS,
		children: /* @__PURE__ */ jsx("path", { d: "M2.5 6V2.5H6M13.5 6V2.5H10M2.5 10v3.5H6M13.5 10v3.5H10" })
	});
}
function PinGlyph({ pinned }) {
	return /* @__PURE__ */ jsxs("svg", {
		...ICON_PROPS,
		children: [
			/* @__PURE__ */ jsx("path", { d: "M6 2.5h4l-.5 4 2 2v1h-7v-1l2-2z" }),
			/* @__PURE__ */ jsx("path", { d: "M8 9.5v4" }),
			pinned ? null : /* @__PURE__ */ jsx("path", { d: "M2.5 2.5l11 11" })
		]
	});
}
function MoreGlyph() {
	return /* @__PURE__ */ jsxs("svg", {
		...ICON_PROPS,
		fill: "currentColor",
		stroke: "none",
		children: [
			/* @__PURE__ */ jsx("circle", {
				cx: "3.5",
				cy: "8",
				r: "1.2"
			}),
			/* @__PURE__ */ jsx("circle", {
				cx: "8",
				cy: "8",
				r: "1.2"
			}),
			/* @__PURE__ */ jsx("circle", {
				cx: "12.5",
				cy: "8",
				r: "1.2"
			})
		]
	});
}
/** Context menu over the tab strip, listing the right-clicked tab's commands (DK26). */
function TabMenu({ children, commands, label }) {
	return /* @__PURE__ */ jsxs(ContextMenu, { children: [/* @__PURE__ */ jsx(ContextMenuTrigger, {
		className: "contents",
		children
	}), /* @__PURE__ */ jsx(ContextMenuContent, {
		"aria-label": label,
		className: "min-w-48 text-[13px]",
		children: commands.map((c) => /* @__PURE__ */ jsxs(Fragment, { children: [c.separatorBefore ? /* @__PURE__ */ jsx(ContextMenuSeparator, {}) : null, /* @__PURE__ */ jsxs(ContextMenuItem, {
			disabled: c.disabled,
			onClick: () => c.run(),
			children: [c.label, c.shortcut ? /* @__PURE__ */ jsx(ContextMenuShortcut, { children: c.shortcut }) : null]
		})] }, c.id))
	})] });
}
/** Overflow menu (DK18): every tab of the group; highlighted while the strip overflows. */
function OverflowMenu({ panels, group, onSelect, overflowing }) {
	return /* @__PURE__ */ jsxs(DropdownMenu, { children: [/* @__PURE__ */ jsx(DropdownMenuTrigger, {
		className: "dkd-icon-button",
		"aria-label": "All tabs in this group",
		"data-overflowing": overflowing ? "" : void 0,
		"data-dock-overflow": "",
		children: /* @__PURE__ */ jsx(ChevronGlyph, {})
	}), /* @__PURE__ */ jsx(DropdownMenuContent, {
		align: "end",
		className: "w-auto min-w-48 text-[13px]",
		children: panels.map((p) => /* @__PURE__ */ jsx(DropdownMenuItem, {
			onClick: () => onSelect(p),
			children: /* @__PURE__ */ jsx("span", {
				className: p.id === group.active ? "font-medium" : "text-muted-foreground",
				children: p.title
			})
		}, p.id))
	})] });
}
function commandItems(commands) {
	return commands.map((c) => /* @__PURE__ */ jsxs(Fragment, { children: [c.separatorBefore ? /* @__PURE__ */ jsx(DropdownMenuSeparator, {}) : null, /* @__PURE__ */ jsx(DropdownMenuItem, {
		disabled: c.disabled,
		onClick: () => c.run(),
		children: c.label
	})] }, c.id));
}
/** Group header actions (DK29, DK44): split right and maximise as buttons, the rest in a "more" menu. */
function GroupActions({ commands, group }) {
	const split = commands.find((c) => c.id === "split-right");
	const maximize = commands.find((c) => c.id === "maximize");
	const rest = commands.filter((c) => c.id !== "split-right" && c.id !== "maximize");
	const restoring = maximize?.label.startsWith("Restore") ?? false;
	return /* @__PURE__ */ jsxs(Fragment$1, { children: [
		maximize && (!maximize.disabled || restoring) ? /* @__PURE__ */ jsx(IconName, {
			label: maximize.label,
			children: /* @__PURE__ */ jsx("button", {
				type: "button",
				className: "dkd-icon-button",
				"aria-label": maximize.label,
				"aria-pressed": restoring,
				onClick: () => maximize.run(),
				"data-dock-action": "maximize",
				"data-group": group.id,
				children: /* @__PURE__ */ jsx(MaximizeGlyph, { restore: restoring })
			})
		}) : null,
		split ? /* @__PURE__ */ jsx(IconName, {
			label: split.label,
			children: /* @__PURE__ */ jsx("button", {
				type: "button",
				className: "dkd-icon-button",
				"aria-label": split.label,
				disabled: split.disabled,
				onClick: () => split.run(),
				"data-dock-action": split.id,
				children: /* @__PURE__ */ jsx(SplitGlyph, {})
			})
		}) : null,
		/* @__PURE__ */ jsxs(DropdownMenu, { children: [/* @__PURE__ */ jsx(DropdownMenuTrigger, {
			className: "dkd-icon-button",
			"aria-label": "More group actions",
			"data-dock-action": "more",
			children: /* @__PURE__ */ jsx(MoreGlyph, {})
		}), /* @__PURE__ */ jsx(DropdownMenuContent, {
			align: "end",
			className: "w-auto min-w-44 text-[13px]",
			children: commandItems(rest)
		})] })
	] });
}
function Watermark({ group }) {
	return /* @__PURE__ */ jsx("div", {
		"data-dock-watermark": "",
		children: /* @__PURE__ */ jsxs("div", {
			className: "flex flex-col items-center gap-1 text-[12px]",
			children: [/* @__PURE__ */ jsx("span", {
				className: "text-[13px] font-medium text-foreground/70",
				children: group ? "Empty group" : "No open panels"
			}), /* @__PURE__ */ jsx("span", { children: group ? "Drop a tab here or open a panel." : "Open a panel to start." })]
		})
	});
}
function UnknownPanel({ panel, close }) {
	return /* @__PURE__ */ jsxs("div", {
		"data-dock-unknown": "",
		children: [
			/* @__PURE__ */ jsx("p", {
				className: "text-[13px] font-medium text-foreground/80",
				children: "This panel is not available"
			}),
			/* @__PURE__ */ jsxs("p", {
				className: "text-[12px]",
				children: [
					"Saved as ",
					/* @__PURE__ */ jsx("code", {
						className: "font-mono",
						children: panel.component
					}),
					", which this app no longer provides."
				]
			}),
			/* @__PURE__ */ jsx("button", {
				type: "button",
				className: "mx-auto h-7 rounded-md border px-2.5 text-[12px] hover:bg-muted",
				onClick: close,
				children: "Remove tab"
			})
		]
	});
}
/** The drop overlay (DK33): a tinted area with an accent outline, or a solid insertion marker for a strip or a bar (DK34). */
function DropOverlay({ zone, rect }) {
	const marker = rect.width <= 3 || rect.height <= 3;
	return /* @__PURE__ */ jsx("div", {
		"data-dock-drop-preview": "",
		"data-zone": zone,
		"data-marker": marker ? "" : void 0
	});
}
function PanelError({ panel, error, retry }) {
	return /* @__PURE__ */ jsxs("div", {
		"data-dock-panel-error": "",
		role: "alert",
		children: [
			/* @__PURE__ */ jsxs("p", {
				className: "text-[13px] font-medium text-foreground/80",
				children: [panel.title, " stopped working"]
			}),
			/* @__PURE__ */ jsx(TruncatedText, {
				render: /* @__PURE__ */ jsx("p", {}),
				className: "max-w-80 font-mono text-[11px]",
				children: error instanceof Error ? error.message : String(error)
			}),
			/* @__PURE__ */ jsx("button", {
				type: "button",
				className: "mx-auto h-7 rounded-md border px-2.5 text-[12px] hover:bg-muted",
				onClick: retry,
				children: "Retry"
			})
		]
	});
}
function PanelPending({ panel }) {
	return /* @__PURE__ */ jsx("div", {
		"data-dock-panel-pending": "",
		"aria-busy": "true",
		children: /* @__PURE__ */ jsxs("span", {
			className: "text-[12px]",
			children: [
				"Loading ",
				panel.title,
				"…"
			]
		})
	});
}
/** A bar button's inside: the icon on a side bar's activity bar (DK48), the title on a top or bottom panel's bar. */
function BorderTab({ panel, side, icon }) {
	if (side === "top" || side === "bottom") return /* @__PURE__ */ jsx("span", {
		"data-dock-border-tab-title": "",
		children: panel.title
	});
	return /* @__PURE__ */ jsx("span", {
		"data-dock-border-icon": "",
		children: icon ?? panel.title.slice(0, 1).toUpperCase()
	});
}
function BorderHeader({ panel, inline, unpinned, togglePin, hide }) {
	return /* @__PURE__ */ jsxs("div", {
		"data-dock-border-header": "",
		"data-inline": inline ? "" : void 0,
		children: [
			inline ? null : /* @__PURE__ */ jsx("span", {
				"data-dock-border-title": "",
				children: panel.title
			}),
			/* @__PURE__ */ jsx(IconName, {
				label: unpinned ? "Keep open" : "Auto-hide",
				children: /* @__PURE__ */ jsx("button", {
					type: "button",
					className: "dkd-icon-button",
					"aria-label": unpinned ? "Keep open (pin)" : "Auto-hide (unpin)",
					"aria-pressed": !unpinned,
					onClick: togglePin,
					"data-dock-action": "pin",
					children: /* @__PURE__ */ jsx(PinGlyph, { pinned: !unpinned })
				})
			}),
			/* @__PURE__ */ jsx(IconName, {
				label: "Hide",
				children: /* @__PURE__ */ jsx("button", {
					type: "button",
					className: "dkd-icon-button",
					"aria-label": "Hide",
					onClick: hide,
					"data-dock-action": "hide",
					children: /* @__PURE__ */ jsx(CloseGlyph, {})
				})
			})
		]
	});
}
/** The styled parts set. */
const DOCK_UI = {
	TabMenu,
	OverflowMenu,
	GroupActions,
	GroupPrefix: null,
	Watermark,
	UnknownPanel,
	renderTab: null,
	closeIcon: /* @__PURE__ */ jsx(CloseGlyph, {}),
	DropOverlay,
	PanelError,
	PanelPending,
	BorderTab,
	BorderHeader,
	floatChrome: neutralChrome
};
//#endregion
export { CloseGlyph, DOCK_UI, DockStyles };
