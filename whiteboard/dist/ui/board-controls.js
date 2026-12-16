"use client";
import { DASH_STYLES, STICKY_COLORS, TEXT_ALIGNS, holdsText } from "../core/shapes.js";
import { DEFAULT_KEYMAP } from "../core/keys.js";
import { TOOLS } from "../core/board.js";
import { formatCombo, shortcutBinding } from "../react/keys.js";
import { useBoardState, useWhiteboard } from "../react/context.js";
import { useBoardActions } from "../react/actions.js";
import { Divider, Field, IconButton, NoFillButton, Panel, ToolbarPanel } from "./parts.js";
import { jsx, jsxs } from "react/jsx-runtime";
import { cn } from "@kitora/ui/utils";
import { AlignCenter, AlignLeft, AlignRight, ArrowDown, ArrowUp, BringToFront, Circle, Copy, Diamond, Ellipsis, FileJson, FolderOpen, Group, Hand, ImageDown, Lock, LockOpen, Maximize, Minus, MousePointer2, MoveUpRight, Pencil, Plus, Redo2, SendToBack, Square, StickyNote, Trash2, Type, Undo2, Ungroup } from "lucide-react";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuShortcut, DropdownMenuTrigger } from "@kitora/ui/dropdown-menu";
import { Button } from "@kitora/ui/button";
import { ColorSwatches } from "@kitora/pickers";
import { IconName } from "@kitora/ui/icon-name";
//#region src/ui/board-controls.tsx
/** Each tool's icon and name, in TOOLS order. */
const TOOL_META = {
	select: {
		label: "Select",
		icon: /* @__PURE__ */ jsx(MousePointer2, {})
	},
	hand: {
		label: "Hand",
		icon: /* @__PURE__ */ jsx(Hand, {})
	},
	rect: {
		label: "Rectangle",
		icon: /* @__PURE__ */ jsx(Square, {})
	},
	ellipse: {
		label: "Ellipse",
		icon: /* @__PURE__ */ jsx(Circle, {})
	},
	diamond: {
		label: "Diamond",
		icon: /* @__PURE__ */ jsx(Diamond, {})
	},
	line: {
		label: "Line",
		icon: /* @__PURE__ */ jsx(Minus, {})
	},
	arrow: {
		label: "Arrow",
		icon: /* @__PURE__ */ jsx(MoveUpRight, {})
	},
	text: {
		label: "Text",
		icon: /* @__PURE__ */ jsx(Type, {})
	},
	sticky: {
		label: "Sticky note",
		icon: /* @__PURE__ */ jsx(StickyNote, {})
	},
	draw: {
		label: "Draw",
		icon: /* @__PURE__ */ jsx(Pencil, {})
	}
};
/** The first key bound to `command`, as display text for this platform ("⇧⌘Z" / "Ctrl+Shift+Z"). */
function shortcutLabel(command, keymap = DEFAULT_KEYMAP) {
	const binding = shortcutBinding(command, keymap);
	return binding ? formatCombo(binding) : void 0;
}
/** The raw first binding of `command` for `IconButton`'s key caps, from the host's keymap or the default. */
const keyOf = (command, keymap = DEFAULT_KEYMAP) => shortcutBinding(command, keymap);
/** The tool bar: a keep-tool lock and one button per tool, with tooltips that show each tool's shortcut. */
function WhiteboardToolbar({ tools = TOOLS, toolMeta, keymap, className, children }) {
	const { store } = useWhiteboard();
	const tool = useBoardState((s) => s.tool);
	const locked = useBoardState((s) => s.toolLocked);
	return /* @__PURE__ */ jsxs(ToolbarPanel, {
		label: "Tools",
		"data-whiteboard-toolbar": "",
		"data-tool": tool,
		className: cn("flex items-center gap-0.5 p-1", className),
		children: [
			/* @__PURE__ */ jsx(IconButton, {
				label: locked ? "Keep tool: on" : "Keep tool: off",
				active: locked,
				onClick: () => store.setToolLocked(!locked),
				children: locked ? /* @__PURE__ */ jsx(Lock, {}) : /* @__PURE__ */ jsx(LockOpen, {})
			}),
			/* @__PURE__ */ jsx(Divider, {}),
			tools.map((t) => {
				const meta = toolMeta?.[t] ?? TOOL_META[t];
				return /* @__PURE__ */ jsx(IconButton, {
					label: meta.label,
					shortcut: keyOf(`tool:${t}`, keymap),
					active: tool === t,
					"data-tool": t,
					onClick: () => store.setTool(t),
					children: meta.icon
				}, t);
			}),
			children
		]
	});
}
/** Stroke colours offered by the style panel. */
const STROKE_COLORS = [
	"#1e293b",
	"#e03131",
	"#2f9e44",
	"#1971c2",
	"#f08c00",
	"#9c36b5"
];
/** The `fill` value that draws no fill (the shape stays transparent inside). */
const NO_FILL = "none";
/** Fill colours ("none" first). */
const FILL_COLORS = [
	NO_FILL,
	"#ffc9c9",
	"#b2f2bb",
	"#a5d8ff",
	"#ffec99",
	"#eebefa"
];
/** The fill colours that are colours, drawn as pickers' `ColorSwatches` after the "No fill" button. */
const FILL_SWATCHES = FILL_COLORS.filter((c) => c !== NO_FILL);
/** Stroke widths offered by the style panel, in world units. */
const STROKE_WIDTHS = [
	1,
	2,
	4
];
/** Font sizes offered by the style panel, in world units. */
const FONT_SIZES = [
	12,
	16,
	20,
	28
];
const DASH_ICON = {
	solid: "M2 8 H22",
	dashed: "M2 8 H7 M10 8 H15 M18 8 H22",
	dotted: "M3 8 H3.1 M8 8 H8.1 M13 8 H13.1 M18 8 H18.1"
};
const ALIGN_ICON = {
	start: /* @__PURE__ */ jsx(AlignLeft, {}),
	middle: /* @__PURE__ */ jsx(AlignCenter, {}),
	end: /* @__PURE__ */ jsx(AlignRight, {})
};
/**
* Style for the selection (or for the next shape, while a drawing tool is active), plus arrange
* actions. Hidden when there is nothing to style.
*/
function WhiteboardStylePanel({ className, keymap }) {
	const { store } = useWhiteboard();
	const doc = useBoardState((s) => s.history.present);
	const selection = useBoardState((s) => s.selection);
	const tool = useBoardState((s) => s.tool);
	const current = useBoardState((s) => s.style);
	const selected = doc.order.filter((id) => selection.has(id)).flatMap((id) => doc.shapes[id] ? [doc.shapes[id]] : []);
	const drawing = tool !== "select" && tool !== "hand";
	if (selected.length === 0 && !drawing) return null;
	const style = selected[0]?.style ?? current;
	const kinds = new Set(selected.length > 0 ? selected.map((s) => s.kind) : [tool]);
	const hasFill = [...kinds].some((k) => k === "rect" || k === "ellipse" || k === "diamond");
	const onlySticky = kinds.size === 1 && kinds.has("sticky");
	const hasText = selected.some(holdsText) || kinds.has("text") || kinds.has("sticky");
	const hasStroke = !onlySticky && !(kinds.size === 1 && kinds.has("text"));
	const anyGrouped = selected.some((s) => s.groupId);
	const set = (patch) => store.setStyle(patch);
	return /* @__PURE__ */ jsxs(Panel, {
		"aria-label": "Style",
		"data-whiteboard-style-panel": "",
		"data-count": selected.length,
		className: cn("flex w-[188px] flex-col gap-2.5 p-2.5", className),
		onPointerDown: (e) => e.stopPropagation(),
		children: [
			hasStroke ? /* @__PURE__ */ jsx(Field, {
				label: "Stroke",
				children: /* @__PURE__ */ jsx(ColorSwatches, {
					label: "Stroke colour",
					columns: STROKE_COLORS.length,
					swatches: STROKE_COLORS.map((c) => ({
						value: c,
						label: `Stroke ${c}`
					})),
					value: style.stroke,
					onChange: (c) => set({
						stroke: c,
						...kinds.has("text") ? { textColor: c } : {}
					}),
					className: "w-fit"
				})
			}) : null,
			onlySticky ? /* @__PURE__ */ jsx(Field, {
				label: "Paper",
				children: /* @__PURE__ */ jsx(ColorSwatches, {
					label: "Paper colour",
					columns: STICKY_COLORS.length,
					swatches: STICKY_COLORS.map((c) => ({
						value: c,
						label: `Paper ${c}`
					})),
					value: style.fill,
					onChange: (c) => set({ fill: c }),
					className: "w-fit"
				})
			}) : hasFill ? /* @__PURE__ */ jsxs(Field, {
				label: "Fill",
				children: [/* @__PURE__ */ jsx(NoFillButton, {
					active: style.fill === NO_FILL,
					onClick: () => set({ fill: NO_FILL })
				}), /* @__PURE__ */ jsx(ColorSwatches, {
					label: "Fill colour",
					columns: FILL_SWATCHES.length,
					swatches: FILL_SWATCHES.map((c) => ({
						value: c,
						label: `Fill ${c}`
					})),
					value: style.fill,
					onChange: (c) => set({ fill: c }),
					className: "w-fit"
				})]
			}) : null,
			hasStroke ? /* @__PURE__ */ jsxs("div", {
				className: "flex gap-3",
				children: [/* @__PURE__ */ jsx(Field, {
					label: "Width",
					children: STROKE_WIDTHS.map((w) => /* @__PURE__ */ jsx(IconButton, {
						label: `Stroke width ${w}`,
						active: style.strokeWidth === w,
						onClick: () => set({ strokeWidth: w }),
						children: /* @__PURE__ */ jsx("svg", {
							viewBox: "0 0 24 16",
							"aria-hidden": true,
							children: /* @__PURE__ */ jsx("path", {
								d: "M3 8 H21",
								stroke: "currentColor",
								strokeWidth: w * 1.25,
								strokeLinecap: "round"
							})
						})
					}, w))
				}), !kinds.has("draw") || kinds.size > 1 ? /* @__PURE__ */ jsx(Field, {
					label: "Dash",
					children: DASH_STYLES.map((d) => /* @__PURE__ */ jsx(IconButton, {
						label: `${d[0]?.toUpperCase()}${d.slice(1)}`,
						active: style.dash === d,
						onClick: () => set({ dash: d }),
						children: /* @__PURE__ */ jsx("svg", {
							viewBox: "0 0 24 16",
							"aria-hidden": true,
							children: /* @__PURE__ */ jsx("path", {
								d: DASH_ICON[d],
								stroke: "currentColor",
								strokeWidth: 2,
								strokeLinecap: "round"
							})
						})
					}, d))
				}) : null]
			}) : null,
			hasText ? /* @__PURE__ */ jsxs("div", {
				className: "flex gap-3",
				children: [/* @__PURE__ */ jsx(Field, {
					label: "Text size",
					children: FONT_SIZES.map((f) => /* @__PURE__ */ jsx(Button, {
						variant: "ghost",
						size: "xs",
						"aria-pressed": style.fontSize === f,
						onClick: () => set({ fontSize: f }),
						className: cn("min-w-6 px-1 text-[11px] tabular-nums text-foreground/75", style.fontSize === f && "bg-primary/12 text-primary"),
						children: f
					}, f))
				}), /* @__PURE__ */ jsx(Field, {
					label: "Align",
					children: TEXT_ALIGNS.map((a) => /* @__PURE__ */ jsx(IconButton, {
						label: `Align ${a}`,
						active: style.align === a,
						onClick: () => set({ align: a }),
						children: ALIGN_ICON[a]
					}, a))
				})]
			}) : null,
			/* @__PURE__ */ jsx(Field, {
				label: "Opacity",
				children: /* @__PURE__ */ jsx("input", {
					type: "range",
					"aria-label": "Opacity",
					min: 10,
					max: 100,
					step: 10,
					value: Math.round(style.opacity * 100),
					onChange: (e) => set({ opacity: Number(e.currentTarget.value) / 100 }),
					className: "h-1 w-full accent-primary"
				})
			}),
			selected.length > 0 ? /* @__PURE__ */ jsxs(Field, {
				label: "Arrange",
				children: [
					/* @__PURE__ */ jsx(IconButton, {
						label: "Send to back",
						shortcut: keyOf("toBack", keymap),
						onClick: () => store.run("toBack"),
						children: /* @__PURE__ */ jsx(SendToBack, {})
					}),
					/* @__PURE__ */ jsx(IconButton, {
						label: "Send backward",
						shortcut: keyOf("backward", keymap),
						onClick: () => store.run("backward"),
						children: /* @__PURE__ */ jsx(ArrowDown, {})
					}),
					/* @__PURE__ */ jsx(IconButton, {
						label: "Bring forward",
						shortcut: keyOf("forward", keymap),
						onClick: () => store.run("forward"),
						children: /* @__PURE__ */ jsx(ArrowUp, {})
					}),
					/* @__PURE__ */ jsx(IconButton, {
						label: "Bring to front",
						shortcut: keyOf("toFront", keymap),
						onClick: () => store.run("toFront"),
						children: /* @__PURE__ */ jsx(BringToFront, {})
					})
				]
			}) : null,
			selected.length > 0 ? /* @__PURE__ */ jsxs(Field, {
				label: "Actions",
				children: [
					/* @__PURE__ */ jsx(IconButton, {
						label: "Duplicate",
						shortcut: keyOf("duplicate", keymap),
						onClick: () => store.run("duplicate"),
						children: /* @__PURE__ */ jsx(Copy, {})
					}),
					selected.length > 1 && !anyGrouped ? /* @__PURE__ */ jsx(IconButton, {
						label: "Group",
						shortcut: keyOf("group", keymap),
						onClick: () => store.run("group"),
						children: /* @__PURE__ */ jsx(Group, {})
					}) : null,
					anyGrouped ? /* @__PURE__ */ jsx(IconButton, {
						label: "Ungroup",
						shortcut: keyOf("ungroup", keymap),
						onClick: () => store.run("ungroup"),
						children: /* @__PURE__ */ jsx(Ungroup, {})
					}) : null,
					/* @__PURE__ */ jsx(IconButton, {
						label: "Delete",
						shortcut: keyOf("delete", keymap),
						onClick: () => store.run("delete"),
						className: "hover:text-destructive",
						children: /* @__PURE__ */ jsx(Trash2, {})
					})
				]
			}) : null
		]
	});
}
/** Undo / redo and zoom: −, the percentage (click resets to 100 %), +, fit. */
function WhiteboardZoomControls({ className, keymap }) {
	const { store, viewport } = useWhiteboard();
	const zoom = useBoardState((s) => s.camera.zoom);
	const canUndo = useBoardState((s) => s.history.past.length > 0);
	const canRedo = useBoardState((s) => s.history.future.length > 0);
	return /* @__PURE__ */ jsxs("div", {
		"data-whiteboard-zoom": "",
		"data-zoom": Math.round(zoom * 100),
		className: cn("flex items-center gap-1.5", className),
		children: [/* @__PURE__ */ jsxs(ToolbarPanel, {
			label: "Zoom",
			className: "flex items-center gap-0.5 p-1",
			children: [
				/* @__PURE__ */ jsx(IconButton, {
					label: "Zoom out",
					side: "top",
					shortcut: keyOf("zoomOut", keymap),
					onClick: () => store.run("zoomOut", viewport),
					children: /* @__PURE__ */ jsx(Minus, {})
				}),
				/* @__PURE__ */ jsx(IconName, {
					label: "Reset zoom",
					hint: true,
					children: /* @__PURE__ */ jsxs(Button, {
						variant: "ghost",
						size: "sm",
						"data-roving-item": "",
						"aria-label": "Reset zoom",
						onClick: () => store.run("zoomReset", viewport),
						className: "min-w-12 px-1 text-[12px] tabular-nums text-foreground/80",
						children: [Math.round(zoom * 100), "%"]
					})
				}),
				/* @__PURE__ */ jsx(IconButton, {
					label: "Zoom in",
					side: "top",
					shortcut: keyOf("zoomIn", keymap),
					onClick: () => store.run("zoomIn", viewport),
					children: /* @__PURE__ */ jsx(Plus, {})
				}),
				/* @__PURE__ */ jsx(IconButton, {
					label: "Zoom to fit",
					side: "top",
					shortcut: keyOf("zoomFit", keymap),
					onClick: () => store.run("zoomFit", viewport),
					children: /* @__PURE__ */ jsx(Maximize, {})
				})
			]
		}), /* @__PURE__ */ jsxs(ToolbarPanel, {
			label: "History",
			className: "flex items-center gap-0.5 p-1",
			children: [/* @__PURE__ */ jsx(IconButton, {
				label: "Undo",
				side: "top",
				shortcut: keyOf("undo", keymap),
				disabled: !canUndo,
				onClick: () => store.run("undo"),
				children: /* @__PURE__ */ jsx(Undo2, {})
			}), /* @__PURE__ */ jsx(IconButton, {
				label: "Redo",
				side: "top",
				shortcut: keyOf("redo", keymap),
				disabled: !canRedo,
				onClick: () => store.run("redo"),
				children: /* @__PURE__ */ jsx(Redo2, {})
			})]
		})]
	});
}
/** The ⋯ menu: open and save JSON, export SVG and PNG, clear the board. */
function WhiteboardMenu({ className, actions: given, onError, children }) {
	const { store } = useWhiteboard();
	const own = useBoardActions();
	const actions = given ?? own;
	return /* @__PURE__ */ jsxs(DropdownMenu, { children: [/* @__PURE__ */ jsx(DropdownMenuTrigger, {
		render: /* @__PURE__ */ jsx(Button, {
			variant: "outline",
			size: "icon-lg"
		}),
		"aria-label": "Board menu",
		className: cn("rounded-lg border-border/80 bg-popover/95 text-foreground/80 shadow-sm hover:text-foreground [&_svg]:size-4", className),
		children: /* @__PURE__ */ jsx(Ellipsis, {})
	}), /* @__PURE__ */ jsxs(DropdownMenuContent, {
		align: "start",
		className: "w-52 text-[13px]",
		children: [
			/* @__PURE__ */ jsxs(DropdownMenuItem, {
				onClick: () => void actions.openJson().then((err) => err && onError?.(err)),
				children: [/* @__PURE__ */ jsx(FolderOpen, {}), " Open…"]
			}),
			/* @__PURE__ */ jsxs(DropdownMenuItem, {
				onClick: () => actions.downloadJson(),
				children: [/* @__PURE__ */ jsx(FileJson, {}), " Save as JSON"]
			}),
			/* @__PURE__ */ jsx(DropdownMenuSeparator, {}),
			/* @__PURE__ */ jsxs(DropdownMenuItem, {
				onClick: () => actions.downloadSvg(),
				children: [/* @__PURE__ */ jsx(ImageDown, {}), " Export SVG"]
			}),
			/* @__PURE__ */ jsxs(DropdownMenuItem, {
				onClick: () => void actions.downloadPng().catch((e) => onError?.(e instanceof Error ? e.message : "PNG export failed")),
				children: [/* @__PURE__ */ jsx(ImageDown, {}), " Export PNG"]
			}),
			/* @__PURE__ */ jsx(DropdownMenuSeparator, {}),
			/* @__PURE__ */ jsxs(DropdownMenuItem, {
				variant: "destructive",
				onClick: () => store.change(() => ({
					shapes: {},
					order: []
				})),
				children: [
					/* @__PURE__ */ jsx(Trash2, {}),
					" Clear board",
					/* @__PURE__ */ jsx(DropdownMenuShortcut, { children: "undoable" })
				]
			}),
			children
		]
	})] });
}
/**
* The styled controls as one compound namespace: `WhiteboardControls.Toolbar`, `.StylePanel`,
* `.Zoom` and `.Menu`. Each reads the board in context, so place them anywhere inside a root.
*/
const WhiteboardControls = {
	Toolbar: WhiteboardToolbar,
	StylePanel: WhiteboardStylePanel,
	Zoom: WhiteboardZoomControls,
	Menu: WhiteboardMenu
};
//#endregion
export { FILL_COLORS, FONT_SIZES, NO_FILL, STROKE_COLORS, STROKE_WIDTHS, TOOL_META, WhiteboardControls, WhiteboardMenu, WhiteboardStylePanel, WhiteboardToolbar, WhiteboardZoomControls, shortcutLabel };
