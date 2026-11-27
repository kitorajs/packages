"use client";
import { isAbortError } from "../core/adapter.js";
import { useUploadFormatters } from "../react/format-context.js";
import { useObjectUrl } from "../react/use-object-url.js";
import { useDropzone } from "../react/use-dropzone.js";
import { ImageCropper } from "./image-cropper.js";
import { useRef, useState } from "react";
import { Fragment, jsx, jsxs } from "react/jsx-runtime";
import { Camera, Loader2, Trash2 } from "lucide-react";
import { cn } from "@kitora/ui/utils";
import { Button } from "@kitora/ui/button";
import { EnsureOverlayUi, Modal } from "@kitora/overlay";
//#region src/ui/avatar-upload.tsx
const DEFAULT_MAX = 10485760;
const RING_STROKE = 3;
function initials(name) {
	return (name ?? "").split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]?.toUpperCase() ?? "").join("");
}
/** A round avatar that uploads a cropped image. */
function AvatarUpload({ value, onChange, adapter, name, size = 72, outputSize = 256, maxSize = DEFAULT_MAX, className }) {
	const format = useUploadFormatters();
	const [source, setSource] = useState();
	const sourceUrl = useObjectUrl(source);
	const [progress, setProgress] = useState();
	const [error, setError] = useState();
	const [pending, setPending] = useState();
	const pendingUrl = useObjectUrl(pending);
	const cropper = useRef(null);
	const abort = useRef(null);
	const zone = useDropzone({
		accept: "image/*",
		maxSize,
		multiple: false,
		paste: "zone",
		onDrop: (accepted, rejected) => {
			const first = accepted[0];
			if (first) {
				setError(void 0);
				setSource(first);
			} else if (rejected[0]) setError(rejected[0].errors[0]?.message);
		}
	});
	const upload = async (blob) => {
		abort.current?.abort();
		const controller = new AbortController();
		abort.current = controller;
		setPending(blob);
		setError(void 0);
		setProgress(0);
		try {
			const file = new File([blob], `avatar-${Date.now()}.png`, { type: blob.type });
			const result = await adapter.upload(file, {
				signal: controller.signal,
				onProgress: (p) => setProgress(p.total > 0 ? p.loaded / p.total : 0)
			});
			onChange?.(result.url, result);
			setPending(void 0);
		} catch (e) {
			if (!isAbortError(e)) setError(e instanceof Error ? e.message : "Upload failed");
			else setPending(void 0);
		} finally {
			setProgress(void 0);
		}
	};
	const save = async () => {
		const blob = await cropper.current?.toBlob({
			width: outputSize,
			type: "image/png"
		});
		setSource(void 0);
		if (blob) upload(blob);
	};
	const shown = pendingUrl ?? value;
	const uploading = progress !== void 0;
	const r = size / 2 - RING_STROKE / 2;
	const circumference = 2 * Math.PI * r;
	return /* @__PURE__ */ jsxs("div", {
		className: cn("flex items-center gap-3", className),
		children: [
			/* @__PURE__ */ jsxs("div", {
				...zone.getRootProps(),
				"aria-label": shown ? `Change ${name ? `${name}'s ` : ""}avatar` : "Upload avatar",
				"data-drag": zone.drag,
				className: "group relative shrink-0 cursor-pointer rounded-full outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
				style: {
					width: size,
					height: size
				},
				children: [
					/* @__PURE__ */ jsx("input", {
						...zone.getInputProps(),
						ref: zone.inputRef
					}),
					/* @__PURE__ */ jsx("div", {
						className: "grid size-full place-items-center overflow-hidden rounded-full bg-gradient-to-br from-primary/20 to-primary/5 text-primary ring-1 ring-border group-data-[drag=accept]:ring-2 group-data-[drag=accept]:ring-primary",
						children: shown ? /* @__PURE__ */ jsx("img", {
							src: shown,
							alt: "",
							className: cn("size-full object-cover", uploading && "opacity-60")
						}) : /* @__PURE__ */ jsx("span", {
							className: "font-semibold",
							style: { fontSize: size * .32 },
							children: initials(name) || /* @__PURE__ */ jsx(Camera, { className: "size-5" })
						})
					}),
					/* @__PURE__ */ jsx("div", {
						className: cn("absolute inset-0 grid place-items-center rounded-full bg-black/45 text-white opacity-0 transition-opacity", !uploading && "group-hover:opacity-100 group-focus-visible:opacity-100 group-data-[drag=accept]:opacity-100"),
						children: /* @__PURE__ */ jsx(Camera, {
							className: "size-4",
							"aria-hidden": true
						})
					}),
					uploading ? /* @__PURE__ */ jsxs("svg", {
						className: "absolute inset-0 -rotate-90",
						width: size,
						height: size,
						"aria-hidden": true,
						children: [/* @__PURE__ */ jsx("circle", {
							cx: size / 2,
							cy: size / 2,
							r,
							fill: "none",
							stroke: "currentColor",
							strokeWidth: RING_STROKE,
							className: "text-black/10 dark:text-white/15"
						}), /* @__PURE__ */ jsx("circle", {
							cx: size / 2,
							cy: size / 2,
							r,
							fill: "none",
							stroke: "currentColor",
							strokeWidth: RING_STROKE,
							strokeLinecap: "round",
							className: "text-primary transition-[stroke-dashoffset] duration-150",
							strokeDasharray: circumference,
							strokeDashoffset: circumference * (1 - (progress ?? 0))
						})]
					}) : null
				]
			}),
			/* @__PURE__ */ jsxs("div", {
				className: "min-w-0 text-[13px]",
				children: [
					/* @__PURE__ */ jsx("div", {
						className: "font-medium",
						children: name ?? "Profile photo"
					}),
					/* @__PURE__ */ jsx("div", {
						className: cn("text-[12px]", error ? "text-destructive" : "text-muted-foreground"),
						"aria-live": "polite",
						children: error ?? (uploading ? `Uploading… ${Math.round((progress ?? 0) * 100)}%` : `PNG, JPG or WebP · up to ${format.bytes(maxSize)}`)
					}),
					/* @__PURE__ */ jsxs("div", {
						className: "mt-1 flex gap-1",
						children: [
							/* @__PURE__ */ jsxs(Button, {
								type: "button",
								size: "xs",
								variant: "outline",
								onClick: zone.open,
								disabled: uploading,
								children: [uploading ? /* @__PURE__ */ jsx(Loader2, { className: "animate-spin" }) : null, shown ? "Change" : "Upload"]
							}),
							error && pending ? /* @__PURE__ */ jsx(Button, {
								type: "button",
								size: "xs",
								variant: "ghost",
								onClick: () => void upload(pending),
								children: "Retry"
							}) : null,
							uploading ? /* @__PURE__ */ jsx(Button, {
								type: "button",
								size: "xs",
								variant: "ghost",
								onClick: () => abort.current?.abort(),
								children: "Cancel"
							}) : shown ? /* @__PURE__ */ jsxs(Button, {
								type: "button",
								size: "xs",
								variant: "ghost",
								onClick: () => {
									setPending(void 0);
									setError(void 0);
									onChange?.(void 0);
								},
								children: [/* @__PURE__ */ jsx(Trash2, {}), " Remove"]
							}) : null
						]
					})
				]
			}),
			/* @__PURE__ */ jsx(EnsureOverlayUi, { children: /* @__PURE__ */ jsx(Modal, {
				open: source !== void 0,
				onOpenChange: (open) => open ? void 0 : setSource(void 0),
				title: "Crop your photo",
				description: "Drag to position, scroll or pinch to zoom.",
				size: "lg",
				footer: /* @__PURE__ */ jsxs(Fragment, { children: [/* @__PURE__ */ jsx(Button, {
					type: "button",
					variant: "ghost",
					size: "sm",
					onClick: () => setSource(void 0),
					children: "Cancel"
				}), /* @__PURE__ */ jsx(Button, {
					type: "button",
					size: "sm",
					onClick: () => void save(),
					children: "Save photo"
				})] }),
				children: sourceUrl ? /* @__PURE__ */ jsx(ImageCropper, {
					ref: cropper,
					src: sourceUrl,
					shape: "round",
					height: 300
				}) : null
			}) })
		]
	});
}
//#endregion
export { AvatarUpload };
