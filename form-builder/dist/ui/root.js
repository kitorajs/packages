"use client";
import { FormBuilderProvider, useBuilder } from "../react/context.js";
import { BuilderDndProvider } from "../react/dnd.js";
import { useBuilderShortcuts } from "../react/keyboard.js";
import { BuilderSlotsProvider, ShellContext } from "./slots.js";
import { BuilderPreview } from "./preview.js";
import { Children, useRef, useState } from "react";
import { jsx } from "react/jsx-runtime";
import { cn } from "@kitora/ui/utils";
import { SplitView } from "@kitora/dock";
//#region src/ui/root.tsx
/** State, slots, drag wiring and shortcuts around the parts. */
function BuilderRoot({ builder, slots = {}, height = "100%", className, children, ...options }) {
	return /* @__PURE__ */ jsx(FormBuilderProvider, {
		builder,
		...options,
		children: /* @__PURE__ */ jsx(BuilderSlotsProvider, {
			slots,
			children: /* @__PURE__ */ jsx(BuilderDndProvider, { children: /* @__PURE__ */ jsx(RootFrame, {
				height,
				className,
				children
			}) })
		})
	});
}
function RootFrame({ height, className, children }) {
	const { state } = useBuilder();
	const ref = useRef(null);
	useBuilderShortcuts(() => ref.current);
	const [jsonOpen, setJsonOpen] = useState(false);
	return /* @__PURE__ */ jsx(ShellContext.Provider, {
		value: {
			jsonOpen,
			setJsonOpen
		},
		children: /* @__PURE__ */ jsx("div", {
			ref,
			className: cn("flex min-h-0 flex-col overflow-hidden rounded-xl border bg-background text-[13px]", className),
			style: { height },
			"data-fb": "builder",
			"data-fb-mode": state.mode,
			children
		})
	});
}
/** The edit view in edit mode, the preview (default `BuilderPreview`) in preview mode. */
function BuilderWorkspace({ children, preview, className }) {
	const { state } = useBuilder();
	return /* @__PURE__ */ jsx("div", {
		className: cn("min-h-0 flex-1", className),
		children: state.mode === "edit" ? children : preview ?? /* @__PURE__ */ jsx(BuilderPreview, {})
	});
}
/** Starting pane fractions for three panes: palette, canvas, properties. */
const DEFAULT_PANE_SIZES = [
	.2,
	.5,
	.3
];
/** Pane limits for the three default panes (the side panes collapse). */
const DEFAULT_PANES = [
	{
		minPx: 150,
		maxPx: 320,
		collapsible: true
	},
	{ minPx: 280 },
	{
		minPx: 240,
		maxPx: 520,
		collapsible: true
	}
];
const DEFAULT_LABELS = [
	"Palette",
	"Canvas",
	"Properties"
];
/** Resizable columns, one per child. Defaults fit palette | canvas | properties; pass `sizes`, `panes` and `labels` for any other set. */
function BuilderPanes({ children, sizes, panes, labels, className }) {
	const count = Children.count(children);
	const three = count === DEFAULT_LABELS.length;
	const even = Array.from({ length: count }, () => 1 / count);
	return /* @__PURE__ */ jsx(SplitView, {
		orientation: "horizontal",
		defaultSizes: sizes ?? (three ? DEFAULT_PANE_SIZES : even),
		panes: panes ?? (three ? DEFAULT_PANES : void 0),
		paneLabels: labels ?? (three ? DEFAULT_LABELS : void 0),
		className: cn("h-full", className),
		children
	});
}
//#endregion
export { BuilderPanes, BuilderRoot, BuilderWorkspace, DEFAULT_PANES, DEFAULT_PANE_SIZES };
