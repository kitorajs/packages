"use client";
import { useControllableState } from "../react/controllable.js";
import { Masonry, MasonryItem } from "./masonry.js";
import { useCallback } from "react";
import { jsx, jsxs } from "react/jsx-runtime";
import { cn } from "@kitora/ui/utils";
import { EnsureOverlayUi, Lightbox } from "@kitora/overlay";
import { Image, ImagePreviewProvider } from "@kitora/ui/image";
//#region src/ui/image.tsx
/** An inline image with an optional aspect ratio and caption that opens full size in the overlay kit's `Lightbox`. */
function ZoomImage({ image, aspect, fit = "cover", open: openProp, defaultOpen = false, onOpenChange, className }) {
	const [open, setOpen] = useControllableState({
		value: openProp,
		defaultValue: defaultOpen,
		onChange: onOpenChange
	});
	const preview = useCallback(() => setOpen(true), [setOpen]);
	return /* @__PURE__ */ jsx(EnsureOverlayUi, { children: /* @__PURE__ */ jsxs("figure", {
		className: cn("text-[12px]", className),
		children: [
			/* @__PURE__ */ jsx(ImagePreviewProvider, {
				open: preview,
				children: /* @__PURE__ */ jsx(Image, {
					src: image.thumb ?? image.src,
					alt: image.alt,
					fit,
					preview: { src: image.src },
					className: "block w-full rounded-lg border bg-muted",
					style: aspect ? { aspectRatio: aspect } : void 0,
					imageClassName: "transition-transform duration-300 group-hover/image:scale-[1.02] motion-reduce:transition-none"
				})
			}),
			image.caption ? /* @__PURE__ */ jsx("figcaption", {
				className: "mt-1.5 text-muted-foreground",
				children: image.caption
			}) : null,
			/* @__PURE__ */ jsx(Lightbox, {
				items: [image],
				open,
				onOpenChange: (next) => setOpen(next),
				title: image.alt,
				thumbnails: false
			})
		]
	}) });
}
const COLS = {
	2: "grid-cols-2",
	3: "grid-cols-2 sm:grid-cols-3",
	4: "grid-cols-2 sm:grid-cols-4",
	5: "grid-cols-3 sm:grid-cols-5"
};
/** `COLS` for the masonry layout: the same counts at the same (viewport) breakpoint. */
const MASONRY_COLS = {
	2: 2,
	3: {
		base: 2,
		sm: 3
	},
	4: {
		base: 2,
		sm: 4
	},
	5: {
		base: 3,
		sm: 5
	}
};
/** The grid's `gap-1.5` in pixels, for the masonry layout. */
const MASONRY_GAP = 6;
/** A grid of thumbnails (uniform, a mosaic with the first image large, or a masonry) that opens the overlay kit's `Lightbox` at the clicked image. */
function ImageGallery({ images, layout = "grid", columns = 4, max, loop = true, label = "Gallery", renderOverlay, open: openProp, defaultOpen = false, onOpenChange, index: indexProp, defaultIndex = 0, onIndexChange, className, classNames }) {
	const [open, setOpen] = useControllableState({
		value: openProp,
		defaultValue: defaultOpen,
		onChange: onOpenChange
	});
	const [index, setIndex] = useControllableState({
		value: indexProp,
		defaultValue: defaultIndex,
		onChange: onIndexChange
	});
	const shown = max === void 0 ? images : images.slice(0, max);
	const rest = images.length - shown.length;
	const masonry = layout === "masonry";
	const tile = (image, i) => {
		const more = rest > 0 && i === shown.length - 1;
		return /* @__PURE__ */ jsxs("button", {
			type: "button",
			onClick: () => {
				setIndex(i);
				setOpen(true);
			},
			"aria-label": more ? `Open gallery, ${rest} more images` : `Open image ${i + 1} of ${images.length}: ${image.alt}`,
			className: cn("group/tile relative block overflow-hidden rounded-md bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring", masonry ? "w-full" : "aspect-square size-full", classNames?.tile),
			"data-gallery-tile": i,
			children: [
				/* @__PURE__ */ jsx("img", {
					src: image.thumb ?? image.src,
					alt: "",
					loading: "lazy",
					className: cn("transition-transform duration-300 group-hover/tile:scale-[1.04]", masonry ? "block h-auto w-full" : "size-full object-cover")
				}),
				renderOverlay && !more ? /* @__PURE__ */ jsx("span", {
					className: "absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/65 to-transparent px-2 pt-6 pb-1.5 text-start text-[12px] text-white",
					children: renderOverlay(image, i)
				}) : null,
				more ? /* @__PURE__ */ jsxs("span", {
					className: "absolute inset-0 flex items-center justify-center bg-black/55 text-[18px] font-semibold text-white tabular-nums",
					children: ["+", rest]
				}) : null
			]
		});
	};
	return /* @__PURE__ */ jsxs(EnsureOverlayUi, { children: [masonry ? /* @__PURE__ */ jsx(Masonry, {
		as: "ul",
		label,
		columns: MASONRY_COLS[columns],
		gap: MASONRY_GAP,
		className: cn(className, classNames?.root),
		"data-gallery-layout": "masonry",
		children: shown.map((image, i) => /* @__PURE__ */ jsx(MasonryItem, {
			className: "relative",
			children: tile(image, i)
		}, `${image.src}-${i}`))
	}) : /* @__PURE__ */ jsx("ul", {
		className: cn("grid gap-1.5", COLS[columns], layout === "mosaic" && "auto-rows-[minmax(0,1fr)]", className, classNames?.root),
		"aria-label": label,
		children: shown.map((image, i) => /* @__PURE__ */ jsx("li", {
			className: cn("relative", layout === "mosaic" && i === 0 && "col-span-2 row-span-2"),
			children: tile(image, i)
		}, `${image.src}-${i}`))
	}), /* @__PURE__ */ jsx(Lightbox, {
		items: images,
		open,
		onOpenChange: (next) => setOpen(next),
		index,
		onIndexChange: setIndex,
		loop,
		title: label
	})] });
}
//#endregion
export { ImageGallery, ZoomImage };
