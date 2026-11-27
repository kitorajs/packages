"use client";
import { copyText, downloadText } from "../dom/io.js";
import { useBuilder } from "../react/context.js";
import { useShell } from "./slots.js";
import { useMemo, useState } from "react";
import { jsx, jsxs } from "react/jsx-runtime";
import { cn } from "@kitora/ui/utils";
import { Button } from "@kitora/ui/button";
import { Check, Copy, Download, Upload } from "lucide-react";
import { Modal } from "@kitora/overlay";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@kitora/ui/tabs";
import { Textarea } from "@kitora/ui/textarea";
//#region src/ui/json-panel.tsx
const TABS = ["export", "import"];
const isTab = (v) => TABS.some((t) => t === v);
/** How long the Copy button says "Copied". */
const COPIED_MS = 1200;
const download = (text, codec) => downloadText(text, codec.fileName, codec.mimeType);
/** The export / import body; put it in a dialog (`BuilderJsonDialog`) or anywhere else. */
function BuilderJsonPanel({ onImported, className, classNames, onCopy = copyText, onDownload = download }) {
	const { doc, dispatch, codec, importOptions, newId } = useBuilder();
	const [tab, setTab] = useState("export");
	const exported = useMemo(() => codec.encode(doc), [codec, doc]);
	const [draft, setDraft] = useState("");
	const [error, setError] = useState(null);
	const [copied, setCopied] = useState(false);
	const runImport = () => {
		const result = codec.decode(draft, importOptions, newId);
		if (!result.ok) {
			setError(result.error);
			return;
		}
		setError(null);
		dispatch({
			type: "replace",
			doc: result.doc
		});
		onImported?.();
	};
	const btn = cn("h-7 text-[12px] font-normal", classNames?.button);
	return /* @__PURE__ */ jsx("div", {
		className: cn("flex min-h-0 flex-col gap-2", classNames?.root, className),
		"data-fb": "json",
		"data-tab": tab,
		"data-error": error !== null || void 0,
		children: /* @__PURE__ */ jsxs(Tabs, {
			value: tab,
			onValueChange: (v) => isTab(v) && setTab(v),
			className: "min-h-0 gap-2",
			children: [
				/* @__PURE__ */ jsx(TabsList, {
					"aria-label": codec.label,
					className: cn("h-7 self-start", classNames?.tabs),
					children: TABS.map((t) => /* @__PURE__ */ jsx(TabsTrigger, {
						value: t,
						className: "px-3 text-[12px] capitalize",
						children: t
					}, t))
				}),
				/* @__PURE__ */ jsxs(TabsContent, {
					value: "export",
					className: "flex min-h-0 flex-col gap-2",
					children: [
						/* @__PURE__ */ jsx("pre", {
							tabIndex: 0,
							"data-fb-export": "",
							className: cn("max-h-[50vh] min-h-40 overflow-auto rounded-md border bg-muted/40 p-3 text-[11px] leading-relaxed", classNames?.code),
							children: exported.text
						}),
						exported.warnings.length > 0 ? /* @__PURE__ */ jsx("p", {
							className: "text-[12px] text-amber-700 dark:text-amber-400",
							children: exported.warnings.join("; ")
						}) : null,
						/* @__PURE__ */ jsxs("div", {
							className: "flex gap-1.5",
							children: [/* @__PURE__ */ jsxs(Button, {
								variant: "outline",
								size: "xs",
								onClick: () => {
									onCopy(exported.text).then((ok) => {
										if (!ok) return;
										setCopied(true);
										setTimeout(() => setCopied(false), COPIED_MS);
									});
								},
								className: btn,
								children: [copied ? /* @__PURE__ */ jsx(Check, { className: "size-3.5" }) : /* @__PURE__ */ jsx(Copy, { className: "size-3.5" }), copied ? "Copied" : "Copy"]
							}), /* @__PURE__ */ jsxs(Button, {
								variant: "outline",
								size: "xs",
								onClick: () => onDownload(exported.text, codec),
								className: btn,
								children: [
									/* @__PURE__ */ jsx(Download, { className: "size-3.5" }),
									"Download ",
									codec.fileName
								]
							})]
						})
					]
				}),
				/* @__PURE__ */ jsxs(TabsContent, {
					value: "import",
					className: "flex min-h-0 flex-col gap-2",
					children: [
						/* @__PURE__ */ jsx(Textarea, {
							"aria-label": `Definition ${codec.label}`,
							value: draft,
							onChange: (e) => setDraft(e.target.value),
							placeholder: "{ \"version\": 1, \"fields\": [ … ] }",
							spellCheck: false,
							className: cn("min-h-48 resize-y rounded-md p-2 font-mono text-[11px] md:text-[11px] field-sizing-fixed focus-visible:ring-2", classNames?.textarea)
						}),
						error ? /* @__PURE__ */ jsx("p", {
							role: "alert",
							className: cn("rounded-md bg-destructive/10 px-2 py-1.5 text-[12px] text-destructive", classNames?.error),
							children: error
						}) : null,
						/* @__PURE__ */ jsxs("div", {
							className: "flex gap-1.5",
							children: [/* @__PURE__ */ jsxs(Button, {
								size: "xs",
								onClick: runImport,
								disabled: draft.trim() === "",
								className: cn("h-7 text-[12px]", classNames?.button),
								children: [/* @__PURE__ */ jsx(Upload, { className: "size-3.5" }), "Replace the form"]
							}), /* @__PURE__ */ jsx(Button, {
								variant: "outline",
								size: "xs",
								onClick: () => setDraft(exported.text),
								className: btn,
								children: "Start from the current form"
							})]
						})
					]
				})
			]
		})
	});
}
/** The panel in a dialog. Inside `FormBuilder.Root` it follows the root's JSON button when `open` is omitted. */
function BuilderJsonDialog({ open, onOpenChange, ...panel }) {
	const shell = useShell();
	const isOpen = open ?? shell?.jsonOpen ?? false;
	const setOpen = (next) => {
		onOpenChange?.(next);
		shell?.setJsonOpen(next);
	};
	return /* @__PURE__ */ jsx(Modal, {
		open: isOpen,
		onOpenChange: setOpen,
		size: "lg",
		title: "Form definition",
		description: "The form engine's JSON model: render it anywhere with AutoForm, validate it on a server, or paste one in.",
		children: /* @__PURE__ */ jsx(BuilderJsonPanel, {
			...panel,
			onImported: () => setOpen(false)
		})
	});
}
//#endregion
export { BuilderJsonDialog, BuilderJsonPanel };
