"use client";
import { downloadText } from "../dom/index.js";
import { useControllable } from "../react/use-controllable.js";
import { CHAT_ICON_BUTTON_CLASS } from "./icon-class.js";
import { Markdown } from "./markdown.js";
import { Fragment, jsx, jsxs } from "react/jsx-runtime";
import { Code2, Download, Eye, FileText, PanelRight, X } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@kitora/ui/tabs";
import { cn } from "@kitora/ui/utils";
import { CopyButton } from "@kitora/display";
import { IconButton } from "@kitora/ui/icon-button";
import { TruncatedText } from "@kitora/ui/truncate";
//#region src/ui/artifact-panel.tsx
/** File extension per language, for Download's file name; unknown languages fall back to `.txt`. */
const EXTENSIONS = {
	typescript: "ts",
	tsx: "tsx",
	javascript: "js",
	jsx: "jsx",
	python: "py",
	go: "go",
	rust: "rs",
	sql: "sql",
	json: "json",
	css: "css",
	bash: "sh",
	yaml: "yml"
};
/** The file name Download saves an artifact as: its slugged title with an extension for its kind or language. */
function artifactFileName(artifact) {
	const base = artifact.title.toLowerCase().replace(/[^\w]+/g, "-").replace(/^-|-$/g, "") || "artifact";
	const ext = artifact.kind === "html" ? "html" : artifact.kind === "document" ? "md" : EXTENSIONS[artifact.language ?? ""] ?? "txt";
	return base.endsWith(`.${ext}`) ? base : `${base}.${ext}`;
}
function download(artifact) {
	downloadText(artifactFileName(artifact), artifact.content, artifact.kind === "html" ? "text/html" : "text/plain");
}
/** The default code view: numbered lines, monospace, no highlighting. */
function CodeLines({ text }) {
	const lines = text.split("\n");
	return /* @__PURE__ */ jsx("pre", {
		dir: "ltr",
		tabIndex: 0,
		"aria-label": "Code",
		className: "min-h-full overflow-auto py-2 font-mono text-[12px] leading-[1.6] outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset",
		children: /* @__PURE__ */ jsx("code", {
			className: "grid grid-cols-[auto_1fr]",
			children: lines.map((line, i) => /* @__PURE__ */ jsxs("span", {
				className: "contents",
				children: [/* @__PURE__ */ jsx("span", {
					"aria-hidden": true,
					className: "pr-3 pl-3 text-right text-muted-foreground tabular-nums select-none",
					children: i + 1
				}), /* @__PURE__ */ jsx("span", {
					className: "pr-4 whitespace-pre",
					children: line || " "
				})]
			}, i))
		})
	});
}
const isView = (value) => value === "code" || value === "preview";
/** The side panel for an artifact: title, Preview / Code tabs, copy, download and close, with a sandboxed preview for pages. */
function ArtifactPanel({ artifact, onClose, view: viewProp, defaultView, onViewChange, renderCode, renderPreview, markdown, className, classNames }) {
	const previewable = artifact.kind !== "code";
	const [view, setView] = useControllable(viewProp, defaultView ?? (previewable ? "preview" : "code"), onViewChange);
	const shown = previewable ? view : "code";
	const Icon = artifact.kind === "code" ? Code2 : artifact.kind === "html" ? PanelRight : FileText;
	const tabs = [{
		id: "preview",
		label: "Preview",
		icon: Eye
	}, {
		id: "code",
		label: artifact.kind === "document" ? "Source" : "Code",
		icon: Code2
	}];
	const bodyFor = (v) => v === "code" ? renderCode ? renderCode(artifact) : /* @__PURE__ */ jsx(CodeLines, { text: artifact.content }) : artifact.kind === "html" ? renderPreview ? renderPreview(artifact) : /* @__PURE__ */ jsx("iframe", {
		title: artifact.title,
		srcDoc: artifact.content,
		sandbox: "allow-scripts",
		className: "h-full w-full border-0 bg-white"
	}) : /* @__PURE__ */ jsx(Markdown, {
		text: artifact.content,
		renderers: markdown,
		className: "mx-auto max-w-2xl px-5 py-4"
	});
	const bodyClass = cn("min-h-0 flex-1 overflow-auto text-[13px]", classNames?.body);
	const header = /* @__PURE__ */ jsxs("header", {
		className: cn("flex h-10 shrink-0 items-center gap-2 border-b px-2.5", classNames?.header),
		children: [
			/* @__PURE__ */ jsx(Icon, { className: "size-3.5 shrink-0 text-muted-foreground" }),
			/* @__PURE__ */ jsx(TruncatedText, {
				render: (props) => /* @__PURE__ */ jsx("h2", {
					...props,
					children: props.children
				}),
				className: "flex-1 text-[13px] font-semibold",
				children: artifact.title
			}),
			previewable ? /* @__PURE__ */ jsx(TabsList, {
				"aria-label": "View",
				className: "h-7",
				children: tabs.map((t) => /* @__PURE__ */ jsxs(TabsTrigger, {
					value: t.id,
					className: "h-6 gap-1 px-2 text-[12px]",
					children: [/* @__PURE__ */ jsx(t.icon, { className: "size-3" }), t.label]
				}, t.id))
			}) : /* @__PURE__ */ jsx("span", {
				className: "rounded bg-muted px-1.5 py-0.5 font-mono text-[11px] text-muted-foreground",
				children: artifact.language ?? "code"
			}),
			/* @__PURE__ */ jsx(CopyButton, {
				value: artifact.content,
				label: "Copy artifact"
			}),
			/* @__PURE__ */ jsx(IconButton, {
				size: "xs",
				label: "Download",
				onClick: () => download(artifact),
				className: CHAT_ICON_BUTTON_CLASS,
				children: /* @__PURE__ */ jsx(Download, {})
			}),
			onClose ? /* @__PURE__ */ jsx(IconButton, {
				size: "xs",
				label: "Close artifact",
				onClick: onClose,
				className: CHAT_ICON_BUTTON_CLASS,
				children: /* @__PURE__ */ jsx(X, {})
			}) : null
		]
	});
	return /* @__PURE__ */ jsx("section", {
		"aria-label": `Artifact: ${artifact.title}`,
		className: cn("flex h-full min-h-0 w-full flex-col bg-background", className),
		"data-artifact-panel": "",
		"data-kind": artifact.kind,
		"data-view": shown,
		children: previewable ? /* @__PURE__ */ jsxs(Tabs, {
			value: shown,
			onValueChange: (next) => isView(next) && setView(next),
			className: "min-h-0 flex-1 gap-0",
			children: [header, tabs.map((t) => /* @__PURE__ */ jsx(TabsContent, {
				value: t.id,
				className: bodyClass,
				children: bodyFor(t.id)
			}, t.id))]
		}) : /* @__PURE__ */ jsxs(Fragment, { children: [header, /* @__PURE__ */ jsx("div", {
			className: bodyClass,
			children: bodyFor("code")
		})] })
	});
}
//#endregion
export { ArtifactPanel, CodeLines, artifactFileName };
