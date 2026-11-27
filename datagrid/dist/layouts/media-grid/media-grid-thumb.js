import { cn } from "@kitora/ui/utils";
import { jsx, jsxs } from "react/jsx-runtime";
import { Archive, Code, File, FileText, Folder, Image, Music, Video } from "lucide-react";
//#region src/layouts/media-grid/media-grid-thumb.tsx
/**
* MediaGrid - Thumb renderer.
*
* Default thumb for a media card. Renders:
*   - <img> when `src` is provided AND `kind === 'image'`
*   - <video> poster (first-frame) when `kind === 'video'` + `src`
*   - kind-specific Lucide icon for non-image kinds + fallback
*
* Override via `options.Thumb` to render canvas previews, blurhash
* placeholders, server-rendered <picture> with srcset, etc.
*/
const KIND_ICONS = {
	image: Image,
	video: Video,
	audio: Music,
	pdf: FileText,
	document: FileText,
	archive: Archive,
	code: Code,
	folder: Folder,
	unknown: File
};
const ASPECT_CLASS = {
	square: "aspect-square",
	"4/3": "aspect-[4/3]",
	"16/9": "aspect-[16/9]",
	"3/4": "aspect-[3/4]",
	auto: ""
};
/** The media grid card's default thumb: the image or video when there is a source, else an icon for the asset kind. Replace it with `options.Thumb`. */
function MediaGridThumb({ kind, src, aspect }) {
	const Icon = KIND_ICONS[kind] ?? KIND_ICONS.unknown;
	const aspectCls = ASPECT_CLASS[aspect] ?? ASPECT_CLASS.square;
	if (kind === "image" && src) return /* @__PURE__ */ jsx("div", {
		className: cn("relative w-full overflow-hidden bg-muted", aspectCls),
		children: /* @__PURE__ */ jsx("img", {
			src,
			alt: "",
			loading: "lazy",
			className: "absolute inset-0 size-full object-cover",
			draggable: false
		})
	});
	if (kind === "video" && src) return /* @__PURE__ */ jsxs("div", {
		className: cn("relative w-full overflow-hidden bg-muted", aspectCls),
		children: [/* @__PURE__ */ jsx("video", {
			"aria-hidden": "true",
			src,
			preload: "metadata",
			muted: true,
			playsInline: true,
			className: "absolute inset-0 size-full object-cover"
		}), /* @__PURE__ */ jsx("div", {
			className: "pointer-events-none absolute inset-0 grid place-items-center",
			children: /* @__PURE__ */ jsx("div", {
				className: "rounded-full bg-background/70 p-2 backdrop-blur",
				children: /* @__PURE__ */ jsx(Video, { className: "size-5 text-foreground" })
			})
		})]
	});
	return /* @__PURE__ */ jsx("div", {
		className: cn("relative grid w-full place-items-center bg-muted text-muted-foreground", aspectCls),
		children: /* @__PURE__ */ jsx(Icon, { className: "size-8" })
	});
}
//#endregion
export { MediaGridThumb };
