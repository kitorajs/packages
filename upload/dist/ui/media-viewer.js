"use client";
import { useUploadFormatters } from "../react/format-context.js";
import { FileKindIcon } from "./file-icon.js";
import { ImageViewer } from "./image-viewer.js";
import { PdfViewer } from "./pdf-viewer.js";
import { AudioPlayer, VideoPlayer } from "./media-player.js";
import { useEffect, useRef, useState } from "react";
import { jsx, jsxs } from "react/jsx-runtime";
import { ChevronLeft, ChevronRight, Download } from "lucide-react";
import { cn } from "@kitora/ui/utils";
import { Button, buttonVariants } from "@kitora/ui/button";
import { TruncatedText } from "@kitora/ui/truncate";
import { EnsureOverlayUi, Modal } from "@kitora/overlay";
//#region src/ui/media-viewer.tsx
/** Renders the right viewer for `item.kind`; kinds with no viewer get a download panel. */
function MediaViewer({ item, className }) {
	const format = useUploadFormatters();
	if (!item.url) return /* @__PURE__ */ jsx(NoPreview, {
		item,
		className
	});
	switch (item.kind) {
		case "image": return /* @__PURE__ */ jsx(ImageViewer, {
			src: item.url,
			alt: item.name,
			className
		});
		case "pdf": return /* @__PURE__ */ jsx(PdfViewer, {
			src: item.url,
			name: item.name,
			className
		});
		case "video": return /* @__PURE__ */ jsx(VideoPlayer, {
			src: item.url,
			poster: item.thumbUrl,
			title: item.name,
			className
		});
		case "audio": return /* @__PURE__ */ jsx("div", {
			className: cn("grid place-items-center p-6", className),
			children: /* @__PURE__ */ jsx(AudioPlayer, {
				src: item.url,
				title: item.name,
				subtitle: format.bytes(item.size),
				artwork: item.thumbUrl,
				className: "w-full max-w-lg"
			})
		});
		default: return /* @__PURE__ */ jsx(NoPreview, {
			item,
			className
		});
	}
}
function NoPreview({ item, className }) {
	return /* @__PURE__ */ jsx("div", {
		className: cn("grid place-items-center p-6 text-center text-[13px] text-muted-foreground", className),
		children: /* @__PURE__ */ jsxs("div", {
			className: "flex flex-col items-center gap-2",
			children: [
				/* @__PURE__ */ jsx(FileKindIcon, {
					kind: item.kind,
					className: "size-12 [&_svg]:size-6"
				}),
				/* @__PURE__ */ jsx("div", {
					className: "font-medium text-foreground",
					children: item.name
				}),
				/* @__PURE__ */ jsx("div", { children: "No preview for this file type." }),
				item.url ? /* @__PURE__ */ jsxs("a", {
					href: item.url,
					download: item.name,
					className: buttonVariants({
						size: "sm",
						variant: "outline"
					}),
					children: [/* @__PURE__ */ jsx(Download, {}), " Download"]
				}) : null
			]
		})
	});
}
const dateFormat = /* @__PURE__ */ new Intl.DateTimeFormat(void 0, {
	dateStyle: "medium",
	timeStyle: "short"
});
/**
* The preview body: the old 64rem × min(86vh, 760px) dialog, never wider than the viewport minus a 1rem
* margin each side. `flex-none` replaces the overlay body's `flex-1`, whose zero basis would ignore the
* height inside the auto-height dialog and collapse the viewer. The 3rem off is the overlay header,
* which sits outside the body, so the whole dialog keeps its old height.
*/
const PREVIEW_BODY_CLASS = "flex flex-none h-[calc(min(86vh,760px)-3rem)] w-[min(64rem,calc(100vw-2rem))] max-w-full p-0";
/**
* A large preview dialog with details and previous / next (buttons, or `[` and `]`). It opens through
* the overlay kit's managed `Modal`, so it stacks, traps focus and closes innermost-first with every
* other overlay on the page. The last item is kept while the dialog animates out.
*/
function MediaPreviewDialog({ item, items = item ? [item] : [], onItemChange }) {
	const format = useUploadFormatters();
	const [shown, setShown] = useState(item);
	if (item !== void 0 && item !== shown) setShown(item);
	const current = item ?? shown;
	const index = current ? items.findIndex((i) => i.id === current.id) : -1;
	const prev = index > 0 ? items[index - 1] : void 0;
	const next = index >= 0 && index < items.length - 1 ? items[index + 1] : void 0;
	return /* @__PURE__ */ jsx(EnsureOverlayUi, { children: /* @__PURE__ */ jsx(Modal, {
		open: item !== void 0,
		onOpenChange: (open) => {
			if (!open) onItemChange(void 0);
		},
		size: "auto",
		bodyClassName: PREVIEW_BODY_CLASS,
		title: current ? /* @__PURE__ */ jsxs("span", {
			className: "flex min-w-0 items-center gap-2",
			children: [/* @__PURE__ */ jsx(FileKindIcon, {
				kind: current.kind,
				className: "size-6 shrink-0 [&_svg]:size-3.5"
			}), /* @__PURE__ */ jsx(TruncatedText, {
				className: "text-[13px] font-semibold",
				children: current.name
			})]
		}) : "",
		headerActions: current ? /* @__PURE__ */ jsxs("div", {
			className: "flex items-center gap-0.5",
			children: [
				/* @__PURE__ */ jsx("span", {
					className: "me-1 shrink-0 text-[12px] text-muted-foreground tabular-nums",
					children: items.length > 1 ? `${index + 1} of ${items.length}` : ""
				}),
				/* @__PURE__ */ jsx(Button, {
					type: "button",
					size: "icon-xs",
					variant: "ghost",
					"aria-label": "Previous ([)",
					disabled: !prev,
					onClick: () => prev && onItemChange(prev),
					children: /* @__PURE__ */ jsx(ChevronLeft, { className: "rtl:rotate-180" })
				}),
				/* @__PURE__ */ jsx(Button, {
					type: "button",
					size: "icon-xs",
					variant: "ghost",
					"aria-label": "Next (])",
					disabled: !next,
					onClick: () => next && onItemChange(next),
					children: /* @__PURE__ */ jsx(ChevronRight, { className: "rtl:rotate-180" })
				}),
				current.url ? /* @__PURE__ */ jsx("a", {
					href: current.url,
					download: current.name,
					className: buttonVariants({
						size: "icon-xs",
						variant: "ghost"
					}),
					"aria-label": "Download",
					children: /* @__PURE__ */ jsx(Download, {})
				}) : null
			]
		}) : null,
		children: current ? /* @__PURE__ */ jsxs(PreviewBody, {
			onPrev: prev ? () => onItemChange(prev) : void 0,
			onNext: next ? () => onItemChange(next) : void 0,
			children: [/* @__PURE__ */ jsx(MediaViewer, {
				item: current,
				className: "min-h-0 flex-1 rounded-none border-0"
			}, current.id), /* @__PURE__ */ jsxs("dl", {
				className: "hidden w-52 shrink-0 space-y-2 border-s p-3 text-[12px] md:block",
				children: [
					/* @__PURE__ */ jsx(Detail, {
						label: "Type",
						children: current.kind
					}),
					/* @__PURE__ */ jsx(Detail, {
						label: "Size",
						children: /* @__PURE__ */ jsx("bdi", { children: format.bytes(current.size) })
					}),
					current.width && current.height ? /* @__PURE__ */ jsx(Detail, {
						label: "Dimensions",
						children: /* @__PURE__ */ jsxs("bdi", {
							dir: "ltr",
							children: [
								current.width,
								" × ",
								current.height
							]
						})
					}) : null,
					current.duration !== void 0 ? /* @__PURE__ */ jsx(Detail, {
						label: "Duration",
						children: /* @__PURE__ */ jsx("bdi", { children: format.duration(current.duration) })
					}) : null,
					/* @__PURE__ */ jsx(Detail, {
						label: "Added",
						children: dateFormat.format(current.createdAt)
					})
				]
			})]
		}) : null
	}) });
}
/** The dialogs a preview body can sit in; `[` / `]` listen on the nearest one so the header buttons count too. */
const DIALOG_SELECTOR = "[role=\"dialog\"], [role=\"alertdialog\"]";
/**
* The viewer + details row. `[` and `]` step through the items from anywhere inside the dialog
* (header buttons included), so the listener sits on the dialog element, not on this row; a key from
* a nested overlay never reaches it because that overlay is a different dialog element.
*/
function PreviewBody({ onPrev, onNext, children }) {
	const ref = useRef(null);
	const handlers = useRef({
		onPrev,
		onNext
	});
	useEffect(() => {
		handlers.current = {
			onPrev,
			onNext
		};
	});
	useEffect(() => {
		const dialog = ref.current?.closest(DIALOG_SELECTOR);
		if (!dialog) return void 0;
		const onKey = (e) => {
			if (e.key === "[") handlers.current.onPrev?.();
			else if (e.key === "]") handlers.current.onNext?.();
		};
		dialog.addEventListener("keydown", onKey);
		return () => dialog.removeEventListener("keydown", onKey);
	}, []);
	return /* @__PURE__ */ jsx("div", {
		ref,
		className: "flex min-h-0 flex-1",
		children
	});
}
function Detail({ label, children }) {
	return /* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("dt", {
		className: "text-muted-foreground",
		children: label
	}), /* @__PURE__ */ jsx("dd", {
		className: "font-medium tabular-nums",
		children
	})] });
}
//#endregion
export { MediaPreviewDialog, MediaViewer };
