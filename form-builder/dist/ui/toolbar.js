"use client";
import { BUILDER_MODES } from "../core/state.js";
import { useBuilder } from "../react/context.js";
import { useBuilderStatus } from "../react/hooks.js";
import { useShell } from "./slots.js";
import { Fragment, jsx, jsxs } from "react/jsx-runtime";
import { cn } from "@kitora/ui/utils";
import { IconName } from "@kitora/ui/icon-name";
import { Button } from "@kitora/ui/button";
import { AlertTriangle, Braces, Eye, Languages, PencilRuler, Redo2, Undo2 } from "lucide-react";
import { TruncatedText } from "@kitora/ui/truncate";
import { useRoving } from "@kitora/keyboard/roving";
//#region src/ui/toolbar.tsx
const MODE_LABELS = {
	edit: "Edit",
	preview: "Preview"
};
const MODE_ICONS = {
	edit: PencilRuler,
	preview: Eye
};
/** Edit / Preview, as a two-option radio group. */
function BuilderModeSwitch({ className }) {
	const { state, dispatch } = useBuilder();
	return /* @__PURE__ */ jsx("div", {
		role: "radiogroup",
		"aria-label": "Mode",
		"data-mode": state.mode,
		className: cn("inline-flex h-7 items-center rounded-md border bg-background p-0.5", className),
		children: BUILDER_MODES.map((mode) => {
			const Icon = MODE_ICONS[mode];
			return /* @__PURE__ */ jsxs("button", {
				type: "button",
				role: "radio",
				"data-roving-item": "",
				"aria-checked": state.mode === mode,
				"data-active": state.mode === mode || void 0,
				onClick: () => dispatch({
					type: "mode",
					mode
				}),
				className: cn("inline-flex h-full items-center gap-1.5 rounded px-2 text-[12px] text-muted-foreground", state.mode === mode && "bg-primary text-primary-foreground"),
				children: [/* @__PURE__ */ jsx(Icon, {
					"aria-hidden": true,
					className: "size-3.5"
				}), MODE_LABELS[mode]]
			}, mode);
		})
	});
}
/**
* The preview's language, as a radio group of the `translations` setting's languages (renders nothing without one). The
* preview renders through the picked language; the inspector shows each key's entry in it.
*/
function BuilderPreviewLocale({ className }) {
	const { translations, previewLocale, setPreviewLocale } = useBuilder();
	if (!translations || translations.locales.length === 0) return null;
	return /* @__PURE__ */ jsxs("div", {
		role: "radiogroup",
		"aria-label": "Preview language",
		"data-fb-locale": previewLocale,
		className: cn("inline-flex h-7 items-center gap-0.5 rounded-md border bg-background p-0.5", className),
		children: [/* @__PURE__ */ jsx(Languages, {
			"aria-hidden": true,
			className: "mx-1 size-3.5 text-muted-foreground"
		}), translations.locales.map((l) => /* @__PURE__ */ jsx("button", {
			type: "button",
			role: "radio",
			"data-roving-item": "",
			lang: l.locale,
			"aria-checked": previewLocale === l.locale,
			onClick: () => setPreviewLocale(l.locale),
			className: cn("inline-flex h-full items-center rounded px-2 text-[12px] text-muted-foreground", previewLocale === l.locale && "bg-primary text-primary-foreground"),
			children: l.label
		}, l.locale))]
	});
}
const iconBtn = "text-muted-foreground";
/** Undo (⌘/Ctrl Z). */
function BuilderUndoButton({ className, children }) {
	const { dispatch } = useBuilder();
	const { canUndo } = useBuilderStatus();
	return /* @__PURE__ */ jsx(IconName, {
		label: "Undo (⌘Z)",
		children: /* @__PURE__ */ jsx(Button, {
			variant: "ghost",
			size: "icon-sm",
			"data-roving-item": "",
			"aria-label": "Undo",
			disabled: !canUndo,
			onClick: () => dispatch({ type: "undo" }),
			className: cn(iconBtn, className),
			children: children ?? /* @__PURE__ */ jsx(Undo2, {})
		})
	});
}
/** Redo (⌘/Ctrl ⇧ Z). */
function BuilderRedoButton({ className, children }) {
	const { dispatch } = useBuilder();
	const { canRedo } = useBuilderStatus();
	return /* @__PURE__ */ jsx(IconName, {
		label: "Redo (⌘⇧Z)",
		children: /* @__PURE__ */ jsx(Button, {
			variant: "ghost",
			size: "icon-sm",
			"data-roving-item": "",
			"aria-label": "Redo",
			disabled: !canRedo,
			onClick: () => dispatch({ type: "redo" }),
			className: cn(iconBtn, className),
			children: children ?? /* @__PURE__ */ jsx(Redo2, {})
		})
	});
}
/** "3 fields". */
function BuilderFieldCount({ className }) {
	const { fieldCount } = useBuilderStatus();
	return /* @__PURE__ */ jsxs("span", {
		className: cn("text-[12px] text-muted-foreground tabular-nums", className),
		children: [
			fieldCount,
			" ",
			fieldCount === 1 ? "field" : "fields"
		]
	});
}
/** The problem count; clicking it clears the selection so the properties panel lists them. Renders nothing with no problems. */
function BuilderProblemsButton({ className }) {
	const { dispatch } = useBuilder();
	const { problemCount } = useBuilderStatus();
	if (problemCount === 0) return null;
	return /* @__PURE__ */ jsx(IconName, {
		label: "Show the problems",
		hint: true,
		children: /* @__PURE__ */ jsxs(Button, {
			variant: "ghost",
			size: "xs",
			"data-roving-item": "",
			onClick: () => dispatch({
				type: "select",
				id: null
			}),
			className: cn("h-7 text-[12px] font-normal text-amber-700 hover:bg-amber-500/10 dark:text-amber-300", className),
			children: [
				/* @__PURE__ */ jsx(AlertTriangle, { "aria-hidden": true }),
				/* @__PURE__ */ jsx("span", {
					className: "tabular-nums",
					children: problemCount
				}),
				" ",
				problemCount === 1 ? "problem" : "problems"
			]
		})
	});
}
/** Opens the JSON dialog: the root's (inside `FormBuilder.Root`) or `onClick`'s. Renders nothing when there is neither. */
function BuilderJsonButton({ className, onClick }) {
	const shell = useShell();
	const { codec } = useBuilder();
	const open = onClick ?? (shell ? () => shell.setJsonOpen(true) : void 0);
	if (!open) return null;
	return /* @__PURE__ */ jsxs(Button, {
		variant: "outline",
		size: "xs",
		"data-roving-item": "",
		onClick: open,
		className: cn("h-7 text-[12px] font-normal", className),
		children: [/* @__PURE__ */ jsx(Braces, { "aria-hidden": true }), codec.label]
	});
}
/** The toolbar: mode, the preview language (with `translations`), history, problem count, JSON. */
function BuilderToolbar({ title, actions, onJson, className, classNames, children }) {
	const { ref } = useRoving({
		orientation: "horizontal",
		typeahead: false
	});
	return /* @__PURE__ */ jsx("div", {
		ref,
		role: "toolbar",
		"aria-label": "Form builder",
		"aria-orientation": "horizontal",
		className: cn("flex h-10 shrink-0 items-center gap-1 border-b bg-muted/30 px-2", classNames?.root, className),
		children: children ?? /* @__PURE__ */ jsxs(Fragment, { children: [
			/* @__PURE__ */ jsxs("div", {
				className: cn("mr-1 flex min-w-0 items-center gap-2", classNames?.title),
				children: [title ? /* @__PURE__ */ jsx(TruncatedText, {
					className: "text-[13px] font-medium",
					children: title
				}) : null, /* @__PURE__ */ jsx(BuilderFieldCount, {})]
			}),
			/* @__PURE__ */ jsx(BuilderModeSwitch, { className: classNames?.modeSwitch }),
			/* @__PURE__ */ jsx(BuilderPreviewLocale, { className: "ms-1" }),
			/* @__PURE__ */ jsx("div", { className: "mx-1 h-5 w-px bg-border" }),
			/* @__PURE__ */ jsx(BuilderUndoButton, { className: classNames?.button }),
			/* @__PURE__ */ jsx(BuilderRedoButton, { className: classNames?.button }),
			/* @__PURE__ */ jsx("div", { className: "flex-1" }),
			/* @__PURE__ */ jsx(BuilderProblemsButton, {}),
			/* @__PURE__ */ jsx(BuilderJsonButton, { onClick: onJson }),
			actions
		] })
	});
}
//#endregion
export { BuilderFieldCount, BuilderJsonButton, BuilderModeSwitch, BuilderPreviewLocale, BuilderProblemsButton, BuilderRedoButton, BuilderToolbar, BuilderUndoButton };
