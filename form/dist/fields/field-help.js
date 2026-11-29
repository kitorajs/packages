"use client";
import { sharedWord } from "../core/messages.js";
import { textOf } from "../core/model/runtime.js";
import { isSafeHelpHref } from "../core/model/json.js";
import { useMessages } from "../react/messages.js";
import { useFormHelp } from "../react/help.js";
import { useFieldConfig } from "./field-config.js";
import { createContext, useContext } from "react";
import { Fragment, jsx, jsxs } from "react/jsx-runtime";
import { cn } from "@kitora/ui/utils";
import { useUIDefaults } from "@kitora/ui/defaults";
import { ContextualHelp } from "@kitora/ui/contextual-help";
//#region src/fields/field-help.tsx
/** Picks the label-row slots and help settings out of a field's props, to spread on `FieldShell`. */
function labelSlotsOf(p) {
	return {
		labelAddon: p.labelAddon,
		labelEnd: p.labelEnd,
		help: p.help,
		renderHelp: p.renderHelp,
		helpDisplay: p.helpDisplay
	};
}
/** The definition's node of the field being drawn (set by AutoForm / AutoFields), for a help render hook. */
const FieldNodeContext = /* @__PURE__ */ createContext(void 0);
/** Paragraphs of a help text: a blank line starts a new one. */
function paragraphs(text) {
	const parts = text.split(/\n\s*\n/);
	return parts.length === 1 ? text : parts.map((p, i) => /* @__PURE__ */ jsx("p", {
		className: i > 0 ? "mt-1.5" : void 0,
		children: p
	}, i));
}
/** The help's links that are safe to render (http(s), mailto, relative), as `fromJSON` requires. */
function safeLinks(help, msg) {
	return help.links?.filter((l) => isSafeHelpHref(l.href)).map((l) => ({
		label: textOf(l.label, "", msg),
		href: l.href,
		external: l.external
	}));
}
/** Drops the keys a help's data leaves unset, so the defaults under it show through. */
function defined(o) {
	return Object.fromEntries(Object.entries(o).filter(([, v]) => v !== void 0));
}
/** A field's help as a help button and panel (`ContextualHelp`), from data a definition can hold. */
function FieldHelpButton({ help, fieldLabel, className, defaults }) {
	const msg = useMessages();
	const cfg = useFieldConfig();
	const ui = useUIDefaults("contextualHelp").labels;
	const base = defaults ?? cfg.helpProps;
	const title = textOf(help.title, "", msg);
	const named = help.label !== void 0 ? textOf(help.label, "", msg) : msg.t("help.about", { label: typeof fieldLabel === "string" && fieldLabel !== "" ? fieldLabel : title });
	const own = defined({
		side: help.side,
		align: help.align,
		width: help.width,
		maxHeight: help.maxHeight,
		arrow: help.arrow,
		closeButton: help.closeButton,
		openOnHover: help.openOnHover
	});
	return /* @__PURE__ */ jsx(ContextualHelp, {
		...base,
		...own,
		label: named,
		title,
		className,
		sections: help.sections?.map((s) => ({
			title: textOf(s.title, "", msg),
			body: paragraphs(textOf(s.body, "", msg))
		})),
		links: safeLinks(help, msg),
		labels: {
			opensInNewTab: sharedWord(msg, "help.opensInNewTab", ui?.opensInNewTab),
			close: sharedWord(msg, "help.close", ui?.close),
			loading: sharedWord(msg, "help.loading", ui?.loading),
			...base.labels
		},
		children: help.body === void 0 ? void 0 : paragraphs(textOf(help.body, "", msg))
	});
}
/** A field's help drawn inline under the field (no popover): the title, body, sections and links as text. */
function FieldHelpInline({ help, fieldLabel, className }) {
	const msg = useMessages();
	const ui = useUIDefaults("contextualHelp").labels;
	const links = safeLinks(help, msg);
	const title = textOf(help.title, "", msg);
	return /* @__PURE__ */ jsxs("div", {
		"data-field-help-inline": "",
		className: cn("flex flex-col gap-1 text-xs text-muted-foreground", className),
		children: [
			title !== "" && title !== fieldLabel ? /* @__PURE__ */ jsx("p", {
				className: "font-medium text-foreground",
				children: title
			}) : null,
			help.body !== void 0 ? /* @__PURE__ */ jsx("div", { children: paragraphs(textOf(help.body, "", msg)) }) : null,
			help.sections?.map((s, i) => /* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("span", {
				className: "text-[11px] font-medium tracking-wide uppercase",
				children: textOf(s.title, "", msg)
			}), /* @__PURE__ */ jsx("div", { children: paragraphs(textOf(s.body, "", msg)) })] }, i)),
			links && links.length > 0 ? /* @__PURE__ */ jsx("ul", {
				className: "flex flex-wrap gap-x-3",
				children: links.map((l, i) => {
					const external = l.external ?? /^https?:\/\//i.test(l.href);
					return /* @__PURE__ */ jsx("li", { children: /* @__PURE__ */ jsxs("a", {
						href: l.href,
						...external ? {
							target: "_blank",
							rel: "noreferrer"
						} : {},
						className: "font-medium text-primary underline-offset-2 hover:underline",
						children: [l.label, external ? /* @__PURE__ */ jsxs("span", {
							className: "sr-only",
							children: [" ", sharedWord(msg, "help.opensInNewTab", ui?.opensInNewTab)]
						}) : null]
					}) }, i);
				})
			}) : null
		]
	});
}
/**
* A title that is not a `<label>` (a group's heading, a display's caption) with the label-row slots: the title, then the
* help and `labelAddon`, `labelEnd` at the far end; inline help goes under it. `titleId` lets a group point
* `aria-labelledby` at the title text alone.
*/
function GroupTitle({ name, label, titleId, className, ...slots }) {
	const { display, node } = useResolvedHelp({
		name,
		label,
		...slots
	});
	const shown = (n) => n !== void 0 && n !== null && n !== false;
	const addon = display === "popover" && shown(node) ? /* @__PURE__ */ jsxs(Fragment, { children: [node, slots.labelAddon] }) : slots.labelAddon;
	return /* @__PURE__ */ jsxs(Fragment, { children: [/* @__PURE__ */ jsxs("span", {
		"data-field-label-row": "",
		className: cn("flex min-w-0 items-center gap-1", className),
		children: [
			/* @__PURE__ */ jsx("span", {
				id: titleId,
				children: label
			}),
			shown(addon) ? /* @__PURE__ */ jsx("span", {
				"data-label-addon": "",
				className: "-my-1.5 inline-flex shrink-0 items-center gap-1 font-normal",
				children: addon
			}) : null,
			shown(slots.labelEnd) ? /* @__PURE__ */ jsx("span", {
				"data-label-end": "",
				className: "-my-1.5 ms-auto inline-flex shrink-0 items-center gap-1 ps-2 text-xs font-normal",
				children: slots.labelEnd
			}) : null
		]
	}), display === "inline" && shown(node) ? node : null] });
}
/**
* Resolves a field's help through the three levels (field, form, app) and draws it: the node for the label row
* (`popover`) or for under the field (`inline`), or nothing.
*/
function useResolvedHelp(p) {
	const cfg = useFieldConfig();
	const form = useFormHelp();
	const fieldNode = useContext(FieldNodeContext);
	const help = p.help;
	const display = p.helpDisplay ?? help?.display ?? form.helpDisplay ?? cfg.helpDisplay;
	const builtIn = () => help === void 0 ? null : display === "inline" ? /* @__PURE__ */ jsx(FieldHelpInline, {
		help,
		fieldLabel: p.label
	}) : /* @__PURE__ */ jsx(FieldHelpButton, {
		help,
		fieldLabel: p.label
	});
	const chain = [
		p.renderHelp,
		form.renderHelp,
		cfg.renderHelp
	].filter((r) => r !== void 0);
	const at = (i) => () => {
		const render = chain[i];
		if (render === void 0) return builtIn();
		return render({
			name: p.name,
			label: p.label,
			help,
			node: fieldNode,
			display,
			defaultRender: at(i + 1)
		}) ?? null;
	};
	return {
		display,
		node: at(0)()
	};
}
//#endregion
export { FieldHelpButton, FieldHelpInline, FieldNodeContext, GroupTitle, labelSlotsOf, useResolvedHelp };
