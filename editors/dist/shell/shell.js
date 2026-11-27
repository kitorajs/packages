import { cn } from "@kitora/ui/utils";
import { jsx, jsxs } from "react/jsx-runtime";
//#region src/shell/shell.tsx
/** The frame every editor root draws (rich text and code alike). */
const EDITOR_FRAME_CLASS = "flex min-w-0 flex-col overflow-hidden rounded-lg border border-border bg-background text-[13px] focus-within:border-ring/60";
/** The editor toolbar's band (`EditorToolbar`). */
const EDITOR_TOOLBAR_CLASS = "flex min-h-8 flex-wrap items-center gap-0.5 border-b border-border px-1 py-0.5";
/** The code editor's header band (filename, language, actions). */
const CODE_EDITOR_HEADER_CLASS = "flex h-8 shrink-0 items-center gap-1 border-b border-border bg-muted/30 px-2";
/** The status band under every editor. */
const EDITOR_STATUS_BAR_CLASS = "flex h-6 shrink-0 items-center gap-3 border-t border-border px-3 text-[11px] text-muted-foreground tabular-nums";
const PULSE_CLASS = "w-full animate-pulse rounded bg-muted/60";
/** A loading editor: the frame, a pulsing header band, an empty body of the editor's size and the status band. */
function EditorShell({ kind, header, statusBar, bodyStyle, className }) {
	return /* @__PURE__ */ jsxs("div", {
		"data-editor": kind,
		"data-loading": "",
		"aria-busy": "true",
		className: cn(EDITOR_FRAME_CLASS, className),
		children: [
			/* @__PURE__ */ jsx("span", {
				className: "sr-only",
				children: "Loading editor…"
			}),
			header === "toolbar" ? /* @__PURE__ */ jsx("div", {
				className: EDITOR_TOOLBAR_CLASS,
				children: /* @__PURE__ */ jsx("div", {
					"aria-hidden": true,
					className: cn("h-6", PULSE_CLASS)
				})
			}) : header === "code" ? /* @__PURE__ */ jsx("div", {
				className: CODE_EDITOR_HEADER_CLASS,
				children: /* @__PURE__ */ jsx("div", {
					"aria-hidden": true,
					className: cn("h-5", PULSE_CLASS)
				})
			}) : null,
			/* @__PURE__ */ jsx("div", {
				className: "min-h-0 flex-1",
				style: bodyStyle
			}),
			statusBar ? /* @__PURE__ */ jsx("div", { className: EDITOR_STATUS_BAR_CLASS }) : null
		]
	});
}
//#endregion
export { CODE_EDITOR_HEADER_CLASS, EDITOR_FRAME_CLASS, EDITOR_STATUS_BAR_CLASS, EDITOR_TOOLBAR_CLASS, EditorShell };
