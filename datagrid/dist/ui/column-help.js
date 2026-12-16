"use client";
import { useProviderColumnMeaning } from "../ui-provider.js";
import { hasDescription } from "./column-description.js";
import * as React from "react";
import { cn } from "@kitora/ui/utils";
import { Fragment, jsx, jsxs } from "react/jsx-runtime";
import { useUIDefaults } from "@kitora/ui/defaults";
import { ExternalLinkIcon } from "lucide-react";
import { DropdownMenuItem } from "@kitora/ui/dropdown-menu";
import { CONTEXTUAL_HELP_LABELS, ContextualHelp } from "@kitora/ui/contextual-help";
//#region src/ui/column-help.tsx
/** The forms {@link DataGridColumnMeaning} takes. */
const DATA_GRID_COLUMN_MEANINGS = [
	"tooltip",
	"help",
	"both"
];
/** Whether a `help` value is the data form (a plain object that is not an element or a list). */
function isColumnHelpData(help) {
	return typeof help === "object" && help !== null && !React.isValidElement(help) && !Array.isArray(help) && !(Symbol.iterator in help);
}
/** Whether a help value has something to show. */
function hasColumnHelp(help) {
	return help !== void 0 && help !== null && help !== false && help !== "";
}
/**
* Decides what a header shows from a column's (or group's) `description` and `help` and the form in effect. The
* description is the tooltip in `"tooltip"` and `"both"`; it is the help's body in `"help"` and `"both"` (and in any form
* when a `help` without a body is given). A given `help` always shows its button.
*/
function resolveColumnMeaning({ description, help, title, meaning }) {
	const described = hasDescription(description);
	const tip = described && meaning !== "help" ? description : null;
	if (hasColumnHelp(help)) {
		const data = isColumnHelpData(help) ? help : { body: help };
		return {
			tip,
			help: {
				...data,
				title: data.title ?? title,
				body: data.body ?? (described ? description : void 0)
			}
		};
	}
	if (described && meaning !== "tooltip") return {
		tip,
		help: {
			title,
			body: description
		}
	};
	return {
		tip,
		help: null
	};
}
/**
* The form a column's meaning takes: the column's own `meta.meaning`, else the grid's `columnMeaning`, else
* `DataGridUIProvider columnMeaning`, else `"help"` when the app turned tooltips off (`UIDefaultsProvider iconButton={{
* name: "label" }}`), else `"tooltip"`. Pass the column's and the grid's settings; the provider is read here.
*/
function useDataGridColumnMeaning(gridMeaning) {
	const provider = useProviderColumnMeaning();
	const iconName = useUIDefaults("iconButton").name;
	const base = gridMeaning ?? provider ?? (iconName === "label" ? "help" : "tooltip");
	return React.useCallback((columnMeaning) => columnMeaning ?? base, [base]);
}
/** Whether a link address is safe to draw (http(s), mailto, or a relative address), as a form field's help requires. */
function isSafeColumnHelpHref(href) {
	const scheme = /^([a-z][a-z0-9+.-]*):/i.exec(href.trim());
	return scheme === null || /^(https?|mailto)$/i.test(scheme[1]);
}
/** The help's safe links. */
function safeLinks(help) {
	return help.links?.filter((link) => isSafeColumnHelpHref(link.href));
}
/** Paragraphs of a string body: a blank line starts a new one; any other node is left as it is. */
function paragraphs(body) {
	if (typeof body !== "string") return body;
	const parts = body.split(/\n\s*\n/);
	return parts.length === 1 ? body : parts.map((p, i) => /* @__PURE__ */ jsx("p", {
		className: i > 0 ? "mt-1.5" : void 0,
		children: p
	}, i));
}
/** Fills `{column}` in a message with the header's text. */
function columnHelpLabel(template, header) {
	return template.replace("{column}", header);
}
/** The classes of the help button in a header: a 16px "?" like the column menu's button, with a larger hit area on touch. */
const COLUMN_HELP_BUTTON_CLASS = "relative size-4 shrink-0 rounded text-muted-foreground/80 hover:bg-muted hover:text-foreground pointer-coarse:after:absolute pointer-coarse:after:-inset-2 [&_svg]:size-3";
/**
* A column's (or group's) help button and panel: `ContextualHelp` from the resolved help data. `name` is the button's
* accessible name; the header's own name never includes it (the button sits beside the label, not in it).
*/
function ColumnHelpButton({ help, name, className }) {
	const own = Object.fromEntries(Object.entries({
		side: help.side,
		align: help.align,
		width: help.width,
		maxHeight: help.maxHeight,
		arrow: help.arrow,
		closeButton: help.closeButton,
		openOnHover: help.openOnHover
	}).filter(([, v]) => v !== void 0));
	return /* @__PURE__ */ jsx("span", {
		"data-slot": "column-help",
		className: "inline-flex shrink-0 normal-case tracking-normal",
		children: /* @__PURE__ */ jsx(ContextualHelp, {
			...own,
			label: help.label ?? name,
			title: help.title,
			sections: help.sections,
			links: safeLinks(help),
			className: cn(COLUMN_HELP_BUTTON_CLASS, className),
			children: help.body === void 0 || help.body === null ? void 0 : paragraphs(help.body)
		})
	});
}
/** Whether `ColumnMeaningBlock` draws a text block (a description, a help body or sections), which a menu can name in `aria-describedby`; links alone draw none. */
function hasColumnMeaningText(description, help) {
	if (hasDescription(description)) return true;
	if (!hasColumnHelp(help)) return false;
	const data = isColumnHelpData(help) ? help : { body: help };
	return data.body !== void 0 && data.body !== null && data.body !== description || Boolean(data.sections?.length);
}
/**
* The column's meaning as a block of text for a menu (the column menu's top): the description, the help's own body when
* it adds one, its sections, and its links as menu items (so the keyboard reaches them). Renders nothing without either.
*/
function ColumnMeaningBlock({ description, help, id, className }) {
	const described = hasDescription(description);
	const data = hasColumnHelp(help) ? isColumnHelpData(help) ? help : { body: help } : null;
	const body = data?.body !== void 0 && data.body !== null && data.body !== description ? data.body : null;
	const links = data ? safeLinks(data) : void 0;
	const newTab = useUIDefaults("contextualHelp").labels?.opensInNewTab ?? CONTEXTUAL_HELP_LABELS.opensInNewTab;
	if (!described && body === null && !data?.sections?.length && !links?.length) return null;
	return /* @__PURE__ */ jsxs(Fragment, { children: [described || body !== null || data?.sections?.length ? /* @__PURE__ */ jsxs("div", {
		id,
		"data-slot": "column-menu-description",
		className: cn("flex max-w-64 flex-col gap-1.5 px-2 py-1.5 text-xs text-pretty text-muted-foreground", className),
		children: [
			described ? /* @__PURE__ */ jsx("div", { children: description }) : null,
			body !== null ? /* @__PURE__ */ jsx("div", {
				"data-slot": "column-menu-help-body",
				children: paragraphs(body)
			}) : null,
			data?.sections?.map((section, i) => /* @__PURE__ */ jsxs("div", {
				"data-slot": "column-menu-help-section",
				children: [/* @__PURE__ */ jsx("div", {
					className: "text-[10px] font-medium tracking-wide uppercase",
					children: section.title
				}), /* @__PURE__ */ jsx("div", { children: section.body })]
			}, i))
		]
	}) : null, links?.map((link, i) => {
		const external = link.external ?? /^https?:\/\//i.test(link.href);
		return /* @__PURE__ */ jsxs(DropdownMenuItem, {
			"data-slot": "column-menu-help-link",
			className: "h-7 gap-1.5 px-2 py-0 text-xs text-primary",
			render: (props) => /* @__PURE__ */ jsx("a", {
				...props,
				href: link.href,
				...external ? {
					target: "_blank",
					rel: "noreferrer"
				} : {},
				children: props.children
			}),
			children: [link.label, external ? /* @__PURE__ */ jsxs(Fragment, { children: [/* @__PURE__ */ jsx(ExternalLinkIcon, {
				"aria-hidden": true,
				className: "size-3 shrink-0 rtl:-scale-x-100"
			}), /* @__PURE__ */ jsxs("span", {
				className: "sr-only",
				children: [" ", newTab]
			})] }) : null]
		}, i);
	})] });
}
/** The text a columns panel shows as a column's second line: its description, else its help's body. */
function columnMeaningLine(description, help) {
	if (hasDescription(description)) return description;
	if (!hasColumnHelp(help)) return null;
	const body = isColumnHelpData(help) ? help.body : help;
	return hasDescription(body) ? body : null;
}
//#endregion
export { COLUMN_HELP_BUTTON_CLASS, ColumnHelpButton, ColumnMeaningBlock, DATA_GRID_COLUMN_MEANINGS, columnHelpLabel, columnMeaningLine, hasColumnHelp, hasColumnMeaningText, isColumnHelpData, isSafeColumnHelpHref, resolveColumnMeaning, useDataGridColumnMeaning };
