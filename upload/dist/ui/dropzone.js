"use client";
import { DEFAULT_FORMATTERS } from "../core/format.js";
import { describeAccept } from "../core/validate.js";
import { useUploadFormatters } from "../react/format-context.js";
import { useDropzone } from "../react/use-dropzone.js";
import { createContext, useContext } from "react";
import { Fragment, jsx, jsxs } from "react/jsx-runtime";
import { AlertCircle, CloudUpload, X } from "lucide-react";
import { cn } from "@kitora/ui/utils";
import { Button } from "@kitora/ui/button";
import { TruncatedText } from "@kitora/ui/truncate";
//#region src/ui/dropzone.tsx
const DropzoneContext = /* @__PURE__ */ createContext(null);
/** The nearest {@link DropzoneRoot}'s state; throws outside one, so a misplaced part fails loudly instead of rendering inert. */
function useDropzoneContext() {
	const value = useContext(DropzoneContext);
	if (!value) throw new Error("Dropzone parts must sit inside <Dropzone.Root>");
	return value;
}
/** The hint line the rules imply: "images, .pdf · up to 10 MB · max 5 files". */
function rulesHint(options, format = DEFAULT_FORMATTERS) {
	const parts = [];
	const accept = describeAccept(options.accept);
	if (accept) parts.push(accept);
	if (options.maxSize !== void 0) parts.push(`up to ${format.bytes(options.maxSize)}`);
	if (options.multiple === false) parts.push("one file");
	else if (options.maxFiles !== void 0) parts.push(`max ${options.maxFiles} files`);
	return parts.join(" · ");
}
/** Runs the dropzone and shares it with the parts inside. */
function DropzoneRoot({ zone, ...props }) {
	return zone ? /* @__PURE__ */ jsx(RootFrame, {
		...props,
		zone
	}) : /* @__PURE__ */ jsx(OwnZone, { ...props });
}
function OwnZone(props) {
	const zone = useDropzone(props);
	return /* @__PURE__ */ jsx(RootFrame, {
		...props,
		zone
	});
}
function RootFrame({ zone, size = "default", className, children, ...options }) {
	return /* @__PURE__ */ jsx(DropzoneContext.Provider, {
		value: {
			zone,
			options,
			size
		},
		children: /* @__PURE__ */ jsx("div", {
			"data-drag": zone.drag,
			"data-size": size,
			"data-disabled": options.disabled || void 0,
			className: cn("flex flex-col gap-2", className),
			children
		})
	});
}
/** The drop target itself; renders the hidden file input. */
function DropzoneArea({ label = "Upload files", className, children }) {
	const { zone, options, size } = useDropzoneContext();
	return /* @__PURE__ */ jsxs("div", {
		...zone.getRootProps(),
		"aria-label": label,
		"data-drag": zone.drag,
		"data-size": size,
		"data-disabled": options.disabled || void 0,
		className: cn("group relative flex cursor-pointer items-center rounded-lg border border-dashed border-border-strong bg-surface-1/40 text-[13px] text-muted-foreground transition-colors outline-none", "hover:border-primary/60 hover:bg-primary/[0.03] focus-visible:border-primary focus-visible:ring-3 focus-visible:ring-ring/40", "data-[drag=accept]:border-primary data-[drag=accept]:bg-primary/[0.06] data-[drag=reject]:border-destructive data-[drag=reject]:bg-destructive/[0.06]", "data-disabled:cursor-not-allowed data-disabled:opacity-50", size === "compact" ? "h-9 gap-2 px-3" : "min-h-32 flex-col justify-center gap-2 px-4 py-6 text-center", className),
		children: [/* @__PURE__ */ jsx("input", {
			...zone.getInputProps(),
			ref: zone.inputRef
		}), children]
	});
}
/** The upload glyph; `children` replaces it. */
function DropzoneIcon({ className, children }) {
	const { size } = useDropzoneContext();
	const glyph = children ?? /* @__PURE__ */ jsx(CloudUpload, {
		className: size === "compact" ? "size-4" : "size-4.5",
		"aria-hidden": true
	});
	if (size === "compact") return /* @__PURE__ */ jsx("span", {
		className: cn("shrink-0 text-primary", className),
		children: glyph
	});
	return /* @__PURE__ */ jsx("span", {
		className: cn("grid size-9 place-items-center rounded-full bg-primary/10 text-primary transition-transform group-data-[drag=accept]:scale-110", className),
		children: glyph
	});
}
/** The headline, following the drag state. */
function DropzoneTitle({ children, accepting = "Drop to upload", rejecting = "Some of these files are not allowed", className }) {
	const { zone, size } = useDropzoneContext();
	const idle = children ?? (size === "compact" ? "Drop files" : "Drop files here");
	const text = size === "compact" ? idle : zone.drag === "reject" ? rejecting : zone.drag === "accept" ? accepting : idle;
	return /* @__PURE__ */ jsx("span", {
		"data-drag": zone.drag,
		className: cn("font-medium text-foreground", className),
		children: text
	});
}
/** "or browse" (plus "or paste" when paste is on); `children` replaces it. */
function DropzoneBrowse({ className, children }) {
	const { options } = useDropzoneContext();
	return /* @__PURE__ */ jsx("span", {
		className: cn("shrink-0", className),
		children: children ?? /* @__PURE__ */ jsxs(Fragment, { children: [
			"or ",
			/* @__PURE__ */ jsx("span", {
				className: "font-medium text-primary underline-offset-2 group-hover:underline",
				children: "browse"
			}),
			options.paste === false ? "" : " or paste"
		] })
	});
}
/** The rules line; `children` replaces the text built from the rules. Renders nothing when there is nothing to say. */
function DropzoneHint({ className, children }) {
	const { options, size } = useDropzoneContext();
	const format = useUploadFormatters();
	const text = children ?? rulesHint(options, format);
	if (!text) return null;
	const cls = cn("text-[12px] tabular-nums", size === "compact" ? "ms-auto" : "block", className);
	return size === "compact" ? /* @__PURE__ */ jsx(TruncatedText, {
		className: cls,
		children: text
	}) : /* @__PURE__ */ jsx("span", {
		className: cls,
		children: text
	});
}
/** The last batch's refusals, dismissible; nothing when every file was accepted. */
function DropzoneRejections({ className, renderReason, title, dismissLabel }) {
	const { zone } = useDropzoneContext();
	if (zone.rejections.length === 0) return null;
	return /* @__PURE__ */ jsx(RejectionList, {
		rejections: zone.rejections,
		onDismiss: zone.clearRejections,
		className,
		renderReason,
		title,
		dismissLabel
	});
}
function RenderZone({ children }) {
	return children(useDropzoneContext().zone);
}
/** The ready-made dropzone: the parts above in their usual order. */
function DropzonePreset({ size = "default", title, hint, children, showRejections = true, className, classNames = {}, label, ...options }) {
	return /* @__PURE__ */ jsxs(DropzoneRoot, {
		...options,
		size,
		className: cn(className, classNames.root),
		children: [/* @__PURE__ */ jsx(DropzoneArea, {
			label,
			className: classNames.area,
			children: children ? /* @__PURE__ */ jsx(RenderZone, { children }) : size === "compact" ? /* @__PURE__ */ jsxs(Fragment, { children: [
				/* @__PURE__ */ jsx(DropzoneIcon, { className: classNames.icon }),
				/* @__PURE__ */ jsxs("span", {
					className: "shrink-0",
					children: [
						/* @__PURE__ */ jsx(DropzoneTitle, {
							className: classNames.title,
							children: title
						}),
						" ",
						/* @__PURE__ */ jsxs(DropzoneBrowse, {
							className: classNames.browse,
							children: ["or ", /* @__PURE__ */ jsx("span", {
								className: "font-medium text-primary",
								children: "browse"
							})]
						})
					]
				}),
				/* @__PURE__ */ jsx(DropzoneHint, {
					className: classNames.hint,
					children: hint
				})
			] }) : /* @__PURE__ */ jsxs(Fragment, { children: [
				/* @__PURE__ */ jsx(DropzoneIcon, { className: classNames.icon }),
				/* @__PURE__ */ jsx(DropzoneTitle, {
					className: classNames.title,
					children: title
				}),
				/* @__PURE__ */ jsxs("span", { children: [/* @__PURE__ */ jsx(DropzoneBrowse, { className: classNames.browse }), /* @__PURE__ */ jsx(DropzoneHint, {
					className: cn("pt-0.5", classNames.hint),
					children: hint
				})] })
			] })
		}), showRejections ? /* @__PURE__ */ jsx(DropzoneRejections, { className: classNames.rejections }) : null]
	});
}
/** A drag-and-drop, click and paste file target: the preset, with every part attached (`Dropzone.Root`, `Dropzone.Area`, …). */
const Dropzone = /* @__PURE__ */ Object.assign(DropzonePreset, {
	Root: DropzoneRoot,
	Area: DropzoneArea,
	Icon: DropzoneIcon,
	Title: DropzoneTitle,
	Browse: DropzoneBrowse,
	Hint: DropzoneHint,
	Rejections: DropzoneRejections
});
const defaultTitle = (count) => `${count} file${count === 1 ? "" : "s"} not added`;
const defaultReason = (r) => r.errors.map((e) => e.message).join("; ");
/** The refusals of a batch, one row per file with every reason. */
function RejectionList({ rejections, onDismiss, className, renderReason = defaultReason, title = defaultTitle, dismissLabel = "Dismiss" }) {
	return /* @__PURE__ */ jsxs("div", {
		role: "alert",
		className: cn("rounded-md border border-destructive/30 bg-destructive/[0.04] px-2.5 py-1.5 text-[12px]", className),
		children: [/* @__PURE__ */ jsxs("div", {
			className: "flex items-center gap-1.5 font-medium text-destructive",
			children: [
				/* @__PURE__ */ jsx(AlertCircle, {
					className: "size-3.5",
					"aria-hidden": true
				}),
				title(rejections.length),
				onDismiss ? /* @__PURE__ */ jsx(Button, {
					type: "button",
					size: "icon-xs",
					variant: "ghost",
					onClick: onDismiss,
					"aria-label": dismissLabel,
					className: "ms-auto size-5 text-muted-foreground",
					children: /* @__PURE__ */ jsx(X, { className: "size-3" })
				}) : null
			]
		}), /* @__PURE__ */ jsx("ul", {
			className: "mt-1 space-y-0.5",
			children: rejections.map((r, i) => /* @__PURE__ */ jsxs("li", {
				"data-codes": r.errors.map((e) => e.code).join(" "),
				className: "flex min-w-0 gap-2",
				children: [/* @__PURE__ */ jsx(TruncatedText, {
					measure: "rest",
					className: "max-w-[45%] shrink-0 font-medium text-foreground",
					children: r.file.name
				}), /* @__PURE__ */ jsx(TruncatedText, {
					measure: "rest",
					className: "text-muted-foreground",
					children: renderReason(r)
				})]
			}, `${r.file.name}-${i}`))
		})]
	});
}
//#endregion
export { Dropzone, DropzoneArea, DropzoneBrowse, DropzoneHint, DropzoneIcon, DropzoneRejections, DropzoneRoot, DropzoneTitle, RejectionList, rulesHint, useDropzoneContext };
