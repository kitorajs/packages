"use client";
import { ROOT_ID } from "../core/types.js";
import { describeCondition } from "../core/conditions.js";
import { entryFor } from "../core/catalog.js";
import { containerDndId } from "../core/dnd.js";
import { useBuilder } from "../react/context.js";
import { useAccept } from "../react/dnd.js";
import { FieldPreview } from "./field-preview.js";
import { useBuilderSlots } from "./slots.js";
import { TypeIcon } from "./icons.js";
import { textOf } from "@kitora/form/core";
import { createContext, useContext } from "react";
import { Fragment, jsx, jsxs } from "react/jsx-runtime";
import { DragHandle, useDroppable, useSortable } from "@kitora/dnd";
import { cn } from "@kitora/ui/utils";
import { IconName } from "@kitora/ui/icon-name";
import { Button } from "@kitora/ui/button";
import { AlertTriangle, Copy, Eye, Lock, MousePointerClick, Trash2 } from "lucide-react";
import { TruncatedText } from "@kitora/ui/truncate";
//#region src/ui/canvas.tsx
const CanvasClassContext = /* @__PURE__ */ createContext({});
/** The canvas; the form as cards. */
function BuilderCanvas({ className, classNames = {}, emptyHint }) {
	const { doc, dispatch } = useBuilder();
	const slots = useBuilderSlots();
	const accept = useAccept(ROOT_ID);
	const { ref, isOver } = useDroppable({
		id: containerDndId(ROOT_ID),
		kind: "container",
		accept
	});
	const hint = emptyHint ?? slots.emptyCanvas;
	return /* @__PURE__ */ jsx(CanvasClassContext.Provider, {
		value: classNames,
		children: /* @__PURE__ */ jsx("div", {
			role: "presentation",
			className: cn("h-full w-full min-h-0 overflow-y-auto bg-muted/30", classNames.root, className),
			"data-fb": "canvas",
			"data-over": isOver || void 0,
			"data-empty": doc.items.length === 0 || void 0,
			onClick: (e) => {
				if (e.target === e.currentTarget || e.target instanceof HTMLElement && e.target.dataset.fbCanvasList !== void 0) dispatch({
					type: "select",
					id: null
				});
			},
			children: /* @__PURE__ */ jsx("div", {
				ref,
				role: doc.items.length > 0 ? "list" : void 0,
				"aria-label": "Form fields",
				"data-fb-canvas-list": "",
				className: cn("mx-auto flex min-h-full max-w-2xl flex-col gap-2 p-4", isOver && "bg-primary/5", classNames.list),
				children: doc.items.length === 0 ? /* @__PURE__ */ jsxs("div", {
					className: cn("flex min-h-48 flex-1 flex-col items-center justify-center gap-1.5 rounded-lg border-2 border-dashed text-center text-[13px] text-muted-foreground", classNames.empty),
					children: [/* @__PURE__ */ jsx(MousePointerClick, {
						"aria-hidden": true,
						className: "size-5"
					}), hint ?? /* @__PURE__ */ jsxs(Fragment, { children: [/* @__PURE__ */ jsx("span", {
						className: "font-medium text-foreground",
						children: "Your form is empty"
					}), /* @__PURE__ */ jsx("span", { children: "Drag a field from the palette, or click one to add it." })] })]
				}) : doc.items.map((item, index) => /* @__PURE__ */ jsx(ItemCard, {
					item,
					index,
					containerId: ROOT_ID
				}, item.id))
			})
		})
	});
}
function ItemCard({ item, index, containerId }) {
	const accept = useAccept(containerId);
	const { ref, isDragging } = useSortable({
		id: item.id,
		container: containerDndId(containerId),
		parent: containerDndId(containerId),
		index,
		data: item.id,
		accept
	});
	return /* @__PURE__ */ jsx("div", {
		ref,
		role: "listitem",
		"data-fb-item": item.id,
		"data-fb-kind": item.kind,
		"data-dragging": isDragging || void 0,
		className: cn(isDragging && "opacity-40"),
		children: item.kind === "field" ? /* @__PURE__ */ jsx(FieldCard, { item }) : item.kind === "raw" ? /* @__PURE__ */ jsx(RawCard, { item }) : /* @__PURE__ */ jsx(ContainerCard, { item })
	});
}
/** Shared chrome: selection ring, the grip, a title row and the hover actions. */
function CardShell({ item, title, label, meta, children, tone = "field" }) {
	const { state, dispatch, problems } = useBuilder();
	const cls = useContext(CanvasClassContext);
	const selected = state.selectedId === item.id;
	const mine = problems.filter((p) => p.itemId === item.id);
	return /* @__PURE__ */ jsxs("div", {
		"data-selected": selected || void 0,
		"data-kind": item.kind,
		"data-problems": mine.length > 0 || void 0,
		className: cn("relative rounded-lg border bg-card shadow-xs transition-[box-shadow,border-color]", tone === "step" && "border-primary/30", tone === "section" && "bg-card/80", selected ? "border-primary ring-2 ring-primary/25" : "hover:border-foreground/25", cls.card),
		role: "presentation",
		onClick: (e) => {
			e.stopPropagation();
			dispatch({
				type: "select",
				id: item.id
			});
		},
		children: [/* @__PURE__ */ jsxs("div", {
			className: cn("group/head flex h-8 items-center gap-1 pr-1 pl-0.5", tone !== "field" && "border-b bg-muted/40", cls.cardHeader),
			children: [
				/* @__PURE__ */ jsx(DragHandle, { label: `Drag ${label}` }),
				/* @__PURE__ */ jsxs("button", {
					type: "button",
					"aria-pressed": selected,
					"data-fb-select": item.id,
					"aria-label": `Select ${label}`,
					className: "flex h-7 min-w-0 flex-1 items-center gap-1.5 overflow-hidden rounded px-1 text-left text-[13px] focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none",
					onClick: (e) => {
						e.stopPropagation();
						dispatch({
							type: "select",
							id: item.id
						});
					},
					children: [title !== void 0 ? /* @__PURE__ */ jsx(TruncatedText, {
						measure: "rest",
						className: "shrink font-medium",
						children: title
					}) : null, meta]
				}),
				mine.length > 0 ? /* @__PURE__ */ jsx(IconName, {
					label: mine.map((p) => p.message).join("\n"),
					hint: true,
					children: /* @__PURE__ */ jsxs("span", {
						className: "flex items-center gap-1 rounded px-1 text-[11px] text-amber-700 dark:text-amber-400",
						children: [
							/* @__PURE__ */ jsx(AlertTriangle, {
								"aria-hidden": true,
								className: "size-3.5"
							}),
							/* @__PURE__ */ jsx("span", {
								className: "sr-only",
								children: mine.map((p) => p.message).join(". ")
							}),
							/* @__PURE__ */ jsx("span", {
								"aria-hidden": true,
								className: "tabular-nums",
								children: mine.length
							})
						]
					})
				}) : null,
				/* @__PURE__ */ jsxs("div", {
					className: cn("flex items-center gap-0.5 opacity-0 transition-opacity group-hover/head:opacity-100 focus-within:opacity-100", selected && "opacity-100"),
					children: [/* @__PURE__ */ jsx(IconButton, {
						label: "Duplicate",
						onClick: () => dispatch({
							type: "duplicate",
							id: item.id
						}),
						children: /* @__PURE__ */ jsx(Copy, { className: "size-3.5" })
					}), /* @__PURE__ */ jsx(IconButton, {
						label: "Delete",
						danger: true,
						onClick: () => dispatch({
							type: "remove",
							id: item.id
						}),
						children: /* @__PURE__ */ jsx(Trash2, { className: "size-3.5" })
					})]
				})
			]
		}), children]
	});
}
function IconButton({ label, onClick, children, danger }) {
	return /* @__PURE__ */ jsx(IconName, {
		label,
		children: /* @__PURE__ */ jsx(Button, {
			variant: "ghost",
			size: "icon-xs",
			"aria-label": label,
			onClick: (e) => {
				e.stopPropagation();
				onClick();
			},
			className: cn("text-muted-foreground", danger && "hover:bg-destructive/10 hover:text-destructive"),
			children
		})
	});
}
function Chip({ children, title }) {
	const cls = useContext(CanvasClassContext);
	return /* @__PURE__ */ jsx(IconName, {
		label: title,
		hint: true,
		children: /* @__PURE__ */ jsx("span", {
			className: cn("inline-flex h-4.5 shrink-0 items-center gap-1 rounded bg-muted px-1.5 text-[11px] font-normal text-muted-foreground", cls.chip),
			children
		})
	});
}
function FieldCard({ item }) {
	const { palette, widgets } = useBuilder();
	const slots = useBuilderSlots();
	const cls = useContext(CanvasClassContext);
	const { node } = item;
	const entry = entryFor(palette, node.type);
	const label = node.label === void 0 ? node.name : textOf(node.label);
	const conditional = node.visibleIf !== void 0;
	const requiredWhen = node.required !== void 0 && typeof node.required !== "boolean";
	return /* @__PURE__ */ jsx(CardShell, {
		item,
		label: label || node.name,
		meta: /* @__PURE__ */ jsxs(Fragment, { children: [
			/* @__PURE__ */ jsxs(Chip, {
				title: `Type: ${node.type}`,
				children: [/* @__PURE__ */ jsx(TypeIcon, {
					type: node.type,
					className: "size-3"
				}), entry.label]
			}),
			/* @__PURE__ */ jsx(TruncatedText, {
				measure: "rest",
				className: "font-mono text-[11px] font-normal text-muted-foreground",
				children: node.name
			}),
			requiredWhen ? /* @__PURE__ */ jsx(Chip, {
				title: "Required when a condition holds",
				children: "required when"
			}) : null,
			conditional ? /* @__PURE__ */ jsxs(Chip, {
				title: `Shown when ${describeCondition(node.visibleIf)}`,
				children: [/* @__PURE__ */ jsx(Eye, {
					"aria-hidden": true,
					className: "size-3"
				}), "when"]
			}) : null
		] }),
		children: /* @__PURE__ */ jsx("div", {
			className: cn("px-3 pt-0.5 pb-3", cls.cardBody),
			children: slots.fieldPreview ? slots.fieldPreview(node, widgets) : /* @__PURE__ */ jsx(FieldPreview, {
				node,
				widgets
			})
		})
	});
}
function RawCard({ item }) {
	const name = "name" in item.node && typeof item.node.name === "string" ? item.node.name : "id" in item.node && typeof item.node.id === "string" ? item.node.id : "";
	return /* @__PURE__ */ jsx(CardShell, {
		item,
		label: `${item.node.kind} ${name}`,
		title: `${item.node.kind}${name ? ` ${name}` : ""}`,
		meta: /* @__PURE__ */ jsxs(Chip, {
			title: "The builder does not edit this node kind; it is kept and exported unchanged",
			children: [/* @__PURE__ */ jsx(Lock, {
				"aria-hidden": true,
				className: "size-3"
			}), "kept as is"]
		})
	});
}
function ContainerCard({ item }) {
	const { doc } = useBuilder();
	const cls = useContext(CanvasClassContext);
	const accept = useAccept(item.id);
	const inner = useDroppable({
		id: containerDndId(item.id),
		kind: "container",
		parent: item.id,
		accept
	});
	const isStep = item.kind === "step";
	const title = isStep ? item.node.label === void 0 ? item.node.id : textOf(item.node.label) : item.node.title === void 0 ? "Section" : textOf(item.node.title);
	const stepNo = isStep ? doc.items.filter((i) => i.kind === "step").indexOf(item) + 1 : 0;
	const cols = item.kind === "section" && typeof item.node.cols === "number" ? item.node.cols : 1;
	return /* @__PURE__ */ jsx(CardShell, {
		item,
		tone: item.kind,
		label: title,
		title,
		meta: /* @__PURE__ */ jsxs(Fragment, { children: [/* @__PURE__ */ jsxs(Chip, { children: [/* @__PURE__ */ jsx(TypeIcon, {
			type: isStep ? "$step" : "$section",
			className: "size-3"
		}), isStep ? `Step ${stepNo}` : `Section${cols > 1 ? ` · ${cols} columns` : ""}`] }), item.node.visibleIf !== void 0 ? /* @__PURE__ */ jsxs(Chip, {
			title: `Shown when ${describeCondition(item.node.visibleIf)}`,
			children: [/* @__PURE__ */ jsx(Eye, {
				"aria-hidden": true,
				className: "size-3"
			}), "when"]
		}) : null] }),
		children: /* @__PURE__ */ jsx("div", {
			ref: inner.ref,
			role: item.children.length > 0 ? "list" : void 0,
			"aria-label": `${title} fields`,
			"data-over": inner.isOver || void 0,
			className: cn("flex min-h-14 flex-col gap-2 p-2", cols > 1 && "grid", inner.isOver && "bg-primary/5", cls.dropZone),
			style: cols > 1 ? { gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` } : void 0,
			children: item.children.length === 0 ? /* @__PURE__ */ jsx("div", {
				className: "col-span-full flex h-12 items-center justify-center rounded-md border border-dashed text-[12px] text-muted-foreground",
				children: "Drop fields here"
			}) : item.children.map((child, index) => /* @__PURE__ */ jsx(ItemCard, {
				item: child,
				index,
				containerId: item.id
			}, child.id))
		})
	});
}
//#endregion
export { BuilderCanvas };
