"use client";
import { cn } from "./utils.js";
import * as React from "react";
import { ImageOffIcon, Maximize2Icon } from "lucide-react";
import { Fragment, jsx, jsxs } from "react/jsx-runtime";
import { nextImageLoadingStatus } from "@kitora/primitives/core";
import { loadImage } from "@kitora/primitives/dom";
//#region src/image.tsx
const FIT_CLASS = {
	cover: "object-cover",
	contain: "object-contain",
	fill: "object-fill",
	none: "object-none",
	"scale-down": "object-scale-down"
};
const RADIUS_CLASS = {
	none: "rounded-none",
	sm: "rounded-[calc(var(--radius)*0.5)]",
	default: "rounded-[var(--dk-skeleton-radius,calc(var(--radius)*1))]",
	lg: "rounded-[calc(var(--radius)*2)]",
	full: "rounded-full"
};
/** `undefined`: no provider above (a development warning); `null`: previews turned off on purpose. */
const ImagePreviewContext = /* @__PURE__ */ React.createContext(void 0);
/** Installs the handler that `Image preview` opens (the overlay kit's `Lightbox` handler, or your own viewer); `null` turns previews off below it. */
function ImagePreviewProvider({ open, children }) {
	return /* @__PURE__ */ jsx(ImagePreviewContext.Provider, {
		value: open,
		children
	});
}
const ImagePreviewGroupContext = /* @__PURE__ */ React.createContext(null);
/**
* A gallery: the previewable `Image`s inside it open the handler with all of them, in DOM order, at the clicked one. Renders a
* `<div>` (`className` lays the gallery out).
*/
function ImagePreviewGroup({ className, children, ...props }) {
	const root = React.useRef(null);
	const items = React.useRef(/* @__PURE__ */ new Map());
	const value = React.useMemo(() => ({
		register: (element, item) => {
			items.current.set(element, item);
			return () => {
				items.current.delete(element);
			};
		},
		collect: (element) => {
			const ordered = [...root.current?.querySelectorAll("[data-image-preview]") ?? []].filter((el) => items.current.has(el));
			return {
				items: ordered.map((el) => items.current.get(el)),
				index: Math.max(0, ordered.indexOf(element))
			};
		}
	}), []);
	return /* @__PURE__ */ jsx(ImagePreviewGroupContext.Provider, {
		value,
		children: /* @__PURE__ */ jsx("div", {
			ref: root,
			"data-slot": "image-preview-group",
			className,
			...props,
			children
		})
	});
}
/** The image's English strings, the defaults `labels` overrides. */
const DEFAULT_IMAGE_LABELS = { open: (alt) => alt ? `Open image: ${alt}` : "Open image" };
let warnedNoPreviewHandler = false;
/** An image with a loading skeleton, a fallback source and a fallback node. Renders a `<span>` box around the `<img>`. */
function Image({ src, fallbackSrc, fallback, fit = "cover", radius = "default", skeleton = true, alt = "", width, height, className, style, imageClassName, referrerPolicy, crossOrigin, onLoadingStatusChange, preview, labels: labelsProp, ...imgProps }) {
	const handler = React.useContext(ImagePreviewContext);
	const group = React.useContext(ImagePreviewGroupContext);
	const previewSrc = typeof preview === "object" ? preview.src ?? src : src;
	const previewing = Boolean(preview) && typeof handler === "function" && Boolean(previewSrc);
	const button = React.useRef(null);
	const item = React.useMemo(() => previewing && previewSrc ? {
		src: previewSrc,
		alt,
		thumb: src,
		...typeof preview === "object" && preview.caption !== void 0 ? { caption: preview.caption } : {}
	} : null, [
		previewing,
		previewSrc,
		alt,
		src,
		preview
	]);
	React.useEffect(() => {
		if (preview && handler === void 0 && !warnedNoPreviewHandler && process.env.NODE_ENV !== "production") {
			warnedNoPreviewHandler = true;
			console.warn("kitora: <Image preview> has no ImagePreviewProvider above it, so it renders a plain image. Mount the overlay kit's OverlayUiProvider (or EnsureOverlayUi), or an ImagePreviewProvider with your own viewer.");
		}
	}, [preview, handler]);
	React.useEffect(() => {
		const element = button.current;
		if (!group || !item || !element) return void 0;
		return group.register(element, item);
	}, [group, item]);
	const [useFallbackSrc, setUseFallbackSrc] = React.useState(false);
	const currentSrc = useFallbackSrc ? fallbackSrc : src;
	const [status, setStatus] = React.useState("idle");
	const onStatusRef = React.useRef(onLoadingStatusChange);
	onStatusRef.current = onLoadingStatusChange;
	React.useEffect(() => {
		setUseFallbackSrc(false);
	}, [src]);
	React.useEffect(() => {
		let current = nextImageLoadingStatus("idle", {
			type: "source",
			src: currentSrc
		});
		const report = (next) => {
			current = next;
			if (next === "error" && !useFallbackSrc && fallbackSrc) {
				setUseFallbackSrc(true);
				return;
			}
			setStatus(next);
			if (next !== "idle") onStatusRef.current?.(next);
		};
		report(current);
		if (current !== "loading" || !currentSrc) return void 0;
		return loadImage(currentSrc, {
			referrerPolicy,
			crossOrigin
		}, (event) => report(nextImageLoadingStatus(current, event)));
	}, [
		currentSrc,
		useFallbackSrc,
		fallbackSrc,
		referrerPolicy,
		crossOrigin
	]);
	const box = {
		width,
		height,
		...style
	};
	const boxClassName = cn("relative inline-block max-w-full overflow-hidden align-middle", RADIUS_CLASS[radius], className);
	const content = /* @__PURE__ */ jsx(Fragment, { children: status === "loaded" && currentSrc ? /* @__PURE__ */ jsx("img", {
		"data-slot": "image-img",
		src: currentSrc,
		alt,
		width,
		height,
		referrerPolicy,
		crossOrigin,
		className: cn("block size-full", FIT_CLASS[fit], imageClassName),
		...imgProps
	}) : status === "error" ? fallback ?? /* @__PURE__ */ jsx("span", {
		"data-slot": "image-fallback",
		role: "img",
		"aria-label": alt || void 0,
		"aria-hidden": alt ? void 0 : true,
		className: "flex size-full min-h-10 min-w-10 items-center justify-center bg-muted text-muted-foreground",
		children: /* @__PURE__ */ jsx(ImageOffIcon, {
			className: "size-5",
			"aria-hidden": "true"
		})
	}) : skeleton ? /* @__PURE__ */ jsx("span", {
		"data-slot": "image-skeleton",
		...alt ? {
			role: "img",
			"aria-label": alt,
			"aria-busy": true
		} : { "aria-hidden": true },
		className: "block size-full min-h-10 min-w-10 animate-pulse bg-[color:var(--dk-skeleton-bg,var(--muted))] motion-reduce:animate-none"
	}) : null });
	if (!previewing || !handler || !item) return /* @__PURE__ */ jsx("span", {
		"data-slot": "image",
		"data-status": status,
		className: boxClassName,
		style: box,
		children: content
	});
	const labels = {
		...DEFAULT_IMAGE_LABELS,
		...labelsProp
	};
	const open = (event) => {
		const trigger = event.currentTarget;
		trigger.focus({ preventScroll: true });
		const gallery = group?.collect(trigger);
		if (gallery && gallery.items.length > 0) handler(gallery.items, gallery.index, trigger);
		else handler([item], 0, trigger);
	};
	return /* @__PURE__ */ jsxs("button", {
		ref: button,
		type: "button",
		"data-slot": "image",
		"data-status": status,
		"data-image-preview": "",
		"aria-label": labels.open(alt),
		onClick: open,
		className: cn(boxClassName, "group/image cursor-zoom-in p-0 text-start outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1 focus-visible:ring-offset-background"),
		style: box,
		children: [content, /* @__PURE__ */ jsx("span", {
			"aria-hidden": true,
			className: "pointer-events-none absolute end-2 top-2 inline-flex size-7 items-center justify-center rounded-md bg-black/55 text-white opacity-0 transition-opacity group-hover/image:opacity-100 group-focus-visible/image:opacity-100 motion-reduce:transition-none",
			children: /* @__PURE__ */ jsx(Maximize2Icon, { className: "size-3.5" })
		})]
	});
}
//#endregion
export { DEFAULT_IMAGE_LABELS, Image, ImagePreviewGroup, ImagePreviewProvider };
