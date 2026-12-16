"use client";
import { cn } from "./utils.js";
import { BUTTON_HIT_AREA_CLASS } from "./button.js";
import { IconName } from "./icon-name.js";
import { ProgressIndicator, ProgressRoot, ProgressTrack } from "./progress.js";
import { TruncatedText } from "./truncate.js";
import { useDefaultLocale } from "@kitora/primitives/react";
import "react";
import { FileText, ImageIcon, X } from "lucide-react";
import { Fragment, jsx, jsxs } from "react/jsx-runtime";
//#region src/attachment.tsx
/** The attachment densities. */
const ATTACHMENT_VARIANTS = ["card", "chip"];
/** Bytes as "12 KB" / "1.4 MB" in the locale (`B`, `KB`, `MB`, `GB`; one decimal under 10). */
function formatFileSize(bytes, locale) {
	const units = [
		"B",
		"KB",
		"MB",
		"GB",
		"TB"
	];
	let value = bytes;
	let unit = 0;
	while (value >= 1024 && unit < units.length - 1) {
		value /= 1024;
		unit += 1;
	}
	const digits = unit === 0 || value >= 10 ? 0 : 1;
	return `${new Intl.NumberFormat(locale, { maximumFractionDigits: digits }).format(value)} ${units[unit]}`;
}
/** One file card: icon, name, size, optional upload progress and a named remove button. */
function Attachment({ name, size, kind, icon, variant = "card", progress, onRemove, removeLabel, progressLabel, className, ...props }) {
	const locale = useDefaultLocale();
	const sizeText = typeof size === "number" ? formatFileSize(size, locale) : size;
	const image = kind === "image" || (kind?.startsWith("image/") ?? false);
	const chip = variant === "chip";
	return /* @__PURE__ */ jsxs("div", {
		"data-slot": "attachment",
		"data-variant": variant,
		"data-kind": kind,
		"data-uploading": progress === void 0 ? void 0 : "",
		className: cn("relative flex min-w-0 items-center border bg-card text-xs", chip ? "h-8 max-w-56 gap-1.5 rounded-lg py-1 ps-1 pe-1 text-[12px]" : "h-11 max-w-60 gap-2 rounded-md ps-1 pe-2.5 shadow-xs", className),
		...props,
		children: [
			/* @__PURE__ */ jsx("span", {
				"data-slot": "attachment-icon",
				className: cn("grid shrink-0 place-items-center overflow-hidden rounded bg-muted text-muted-foreground [&>img]:size-full [&>img]:object-cover", chip ? "size-6 [&_svg]:size-3.5" : "size-9 [&_svg]:size-4"),
				children: icon ?? (image ? /* @__PURE__ */ jsx(ImageIcon, { "aria-hidden": true }) : /* @__PURE__ */ jsx(FileText, { "aria-hidden": true }))
			}),
			chip ? /* @__PURE__ */ jsxs(Fragment, { children: [/* @__PURE__ */ jsx(TruncatedText, {
				"data-slot": "attachment-name",
				className: "font-medium",
				children: name
			}), sizeText === void 0 ? null : /* @__PURE__ */ jsx("span", {
				"data-slot": "attachment-size",
				className: "shrink-0 text-[11px] text-muted-foreground tabular-nums",
				children: /* @__PURE__ */ jsx("bdi", { children: sizeText })
			})] }) : /* @__PURE__ */ jsxs("span", {
				className: "min-w-0 flex-1",
				children: [/* @__PURE__ */ jsx(TruncatedText, {
					"data-slot": "attachment-name",
					className: "block font-medium",
					children: name
				}), sizeText === void 0 ? null : /* @__PURE__ */ jsx("span", {
					"data-slot": "attachment-size",
					className: "block text-[11px] text-muted-foreground tabular-nums",
					children: /* @__PURE__ */ jsx("bdi", { children: sizeText })
				})]
			}),
			onRemove ? /* @__PURE__ */ jsx(IconName, {
				label: removeLabel ?? `Remove ${name}`,
				children: /* @__PURE__ */ jsx("button", {
					type: "button",
					"data-slot": "attachment-remove",
					"aria-label": removeLabel ?? `Remove ${name}`,
					onClick: onRemove,
					className: cn("relative inline-flex size-5 shrink-0 items-center justify-center rounded text-muted-foreground outline-none hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring", !chip && "-me-1.5", BUTTON_HIT_AREA_CLASS),
					children: /* @__PURE__ */ jsx(X, {
						"aria-hidden": true,
						className: "size-3"
					})
				})
			}) : chip ? /* @__PURE__ */ jsx("span", {
				"aria-hidden": true,
				className: "w-1 shrink-0"
			}) : null,
			progress === void 0 ? null : /* @__PURE__ */ jsx(ProgressRoot, {
				value: progress,
				"aria-label": progressLabel ?? `Uploading ${name}`,
				className: "absolute inset-x-0 bottom-0 overflow-hidden rounded-b-[inherit]",
				children: /* @__PURE__ */ jsx(ProgressTrack, {
					className: "h-0.5 rounded-none bg-transparent",
					children: /* @__PURE__ */ jsx(ProgressIndicator, {})
				})
			})
		]
	});
}
//#endregion
export { ATTACHMENT_VARIANTS, Attachment, formatFileSize };
