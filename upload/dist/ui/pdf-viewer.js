import { CARD_SURFACE } from "./surfaces.js";
import { jsx, jsxs } from "react/jsx-runtime";
import { Download, ExternalLink, FileType2 } from "lucide-react";
import { cn } from "@kitora/ui/utils";
import { buttonVariants } from "@kitora/ui/button";
import { TruncatedText } from "@kitora/ui/truncate";
//#region src/ui/pdf-viewer.tsx
/** True when the browser says it renders PDFs inline (`navigator.pdfViewerEnabled`); unknown counts as yes. */
function canRenderPdfInline() {
	if (typeof navigator === "undefined") return true;
	return navigator.pdfViewerEnabled !== false;
}
/** Builds the URL with PDF open parameters. */
function pdfUrl(src, options = {}) {
	const params = [];
	if (options.page !== void 0) params.push(`page=${options.page}`);
	if (options.hideBrowserToolbar) params.push("toolbar=0");
	return params.length > 0 ? `${src.split("#")[0]}#${params.join("&")}` : src;
}
/** An inline PDF with open and download actions. */
function PdfViewer({ src, name = "document.pdf", page, hideBrowserToolbar, className }) {
	const inline = canRenderPdfInline();
	return /* @__PURE__ */ jsxs("div", {
		className: cn("flex min-h-0 flex-col overflow-hidden", CARD_SURFACE, className),
		children: [/* @__PURE__ */ jsxs("div", {
			className: "flex h-8 shrink-0 items-center gap-2 border-b px-2 text-[13px]",
			children: [
				/* @__PURE__ */ jsx(FileType2, {
					className: "size-3.5 text-red-600 dark:text-red-400",
					"aria-hidden": true
				}),
				/* @__PURE__ */ jsx(TruncatedText, {
					className: "font-medium",
					children: name
				}),
				/* @__PURE__ */ jsxs("a", {
					href: src,
					target: "_blank",
					rel: "noreferrer",
					className: cn(buttonVariants({
						size: "xs",
						variant: "ghost"
					}), "ms-auto"),
					children: [/* @__PURE__ */ jsx(ExternalLink, {}), " Open"]
				}),
				/* @__PURE__ */ jsxs("a", {
					href: src,
					download: name,
					className: buttonVariants({
						size: "xs",
						variant: "ghost"
					}),
					children: [/* @__PURE__ */ jsx(Download, {}), " Download"]
				})
			]
		}), inline ? /* @__PURE__ */ jsx("iframe", {
			title: name,
			src: pdfUrl(src, {
				page,
				hideBrowserToolbar
			}),
			className: "min-h-0 w-full flex-1 bg-muted"
		}) : /* @__PURE__ */ jsx("div", {
			className: "grid flex-1 place-items-center p-6 text-center text-[13px] text-muted-foreground",
			children: /* @__PURE__ */ jsxs("div", { children: [
				"This browser cannot show PDFs inline.",
				" ",
				/* @__PURE__ */ jsxs("a", {
					href: src,
					target: "_blank",
					rel: "noreferrer",
					className: "font-medium text-primary underline-offset-2 hover:underline",
					children: ["Open ", name]
				})
			] })
		})]
	});
}
//#endregion
export { PdfViewer, canRenderPdfInline, pdfUrl };
