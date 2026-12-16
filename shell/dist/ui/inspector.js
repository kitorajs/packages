"use client";
import { useShell } from "../react/context.js";
import { HEADER_ICON_BUTTON } from "./header.js";
import { jsx, jsxs } from "react/jsx-runtime";
import { cn } from "@kitora/ui/utils";
import { TruncatedText } from "@kitora/ui/truncate";
import { X } from "lucide-react";
import { Button } from "@kitora/ui/button";
//#region src/ui/inspector.tsx
/** The inspector's frame: a full-height column for the header, body and footer; `data-mode` says whether it is a split pane or a sheet. */
function InspectorRoot({ children, className }) {
	const shell = useShell();
	return /* @__PURE__ */ jsx("div", {
		"data-shell-inspector-body": "",
		"data-mode": shell.regions.inspector ?? void 0,
		className: cn("flex h-full min-h-0 w-full flex-col", className),
		children
	});
}
/** The title row; renders nothing inside the phone sheet (the sheet has its own). */
function InspectorHeader({ children, className }) {
	if (useShell().regions.inspector === "sheet") return null;
	return /* @__PURE__ */ jsx("div", {
		className: cn("flex h-11 shrink-0 items-center gap-1 border-b px-3", className),
		children
	});
}
/** The inspector's heading (an `h2`), inside `Inspector.Header`. */
function InspectorTitle({ children, className }) {
	return /* @__PURE__ */ jsx(TruncatedText, {
		render: (props) => /* @__PURE__ */ jsx("h2", {
			...props,
			children: props.children
		}),
		className: cn("flex-1 text-[13px] font-semibold", className),
		children
	});
}
/** The button that closes the inspector, inside `Inspector.Header`; an X unless `children` replaces it. */
function InspectorClose({ className, label = "Close details", children }) {
	const shell = useShell();
	return /* @__PURE__ */ jsx(Button, {
		type: "button",
		variant: "ghost",
		size: "icon-sm",
		"aria-label": label,
		onClick: () => shell.setInspectorOpen(false),
		className: cn(HEADER_ICON_BUTTON, className),
		children: children ?? /* @__PURE__ */ jsx(X, { "aria-hidden": true })
	});
}
/** The inspector's scrolling content. */
function InspectorBody({ children, className }) {
	return /* @__PURE__ */ jsx("div", {
		className: cn("min-h-0 flex-1 overflow-y-auto p-3", className),
		children
	});
}
/** A bar under the body for the inspector's actions. */
function InspectorFooter({ children, className }) {
	return /* @__PURE__ */ jsx("div", {
		className: cn("shrink-0 border-t px-3 py-2", className),
		children
	});
}
/** A label and value row for an inspector's property list (inside a `<dl>`). */
function InspectorField({ label, children, className }) {
	return /* @__PURE__ */ jsxs("div", {
		className: cn("grid grid-cols-[96px_1fr] items-center gap-2 py-1 text-[13px]", className),
		children: [/* @__PURE__ */ jsx(TruncatedText, {
			render: /* @__PURE__ */ jsx("dt", {}),
			className: "text-muted-foreground",
			children: label
		}), /* @__PURE__ */ jsx("dd", {
			className: "min-w-0",
			children
		})]
	});
}
/** The inspector compound parts. */
const Inspector = {
	Root: InspectorRoot,
	Header: InspectorHeader,
	Title: InspectorTitle,
	Close: InspectorClose,
	Body: InspectorBody,
	Footer: InspectorFooter,
	Field: InspectorField
};
/** The preset: title row with actions and a close button, a scrolling body, an optional footer. */
function ShellInspector({ title, actions, children, footer, className, classNames = {} }) {
	return /* @__PURE__ */ jsxs(Inspector.Root, {
		className: cn(className, classNames.root),
		children: [
			/* @__PURE__ */ jsxs(Inspector.Header, {
				className: classNames.header,
				children: [
					/* @__PURE__ */ jsx(Inspector.Title, {
						className: classNames.title,
						children: title
					}),
					actions,
					/* @__PURE__ */ jsx(Inspector.Close, { className: classNames.close })
				]
			}),
			/* @__PURE__ */ jsx(Inspector.Body, {
				className: classNames.body,
				children
			}),
			footer ? /* @__PURE__ */ jsx(Inspector.Footer, {
				className: classNames.footer,
				children: footer
			}) : null
		]
	});
}
//#endregion
export { Inspector, InspectorField, ShellInspector };
