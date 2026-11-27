"use client";
import { fileKind } from "../core/validate.js";
import { useObjectUrl } from "../react/use-object-url.js";
import { useState } from "react";
import { jsx } from "react/jsx-runtime";
import { File as File$1, FileArchive, FileAudio, FileImage, FileText, FileType2, FileVideo } from "lucide-react";
import { cn } from "@kitora/ui/utils";
//#region src/ui/file-icon.tsx
const ICONS = {
	image: FileImage,
	video: FileVideo,
	audio: FileAudio,
	pdf: FileType2,
	archive: FileArchive,
	text: FileText,
	other: File$1
};
/** Per-kind tint, light and dark. */
const KIND_TINT = {
	image: "text-sky-600 bg-sky-500/10 dark:text-sky-400",
	video: "text-violet-600 bg-violet-500/10 dark:text-violet-400",
	audio: "text-amber-600 bg-amber-500/10 dark:text-amber-400",
	pdf: "text-red-600 bg-red-500/10 dark:text-red-400",
	archive: "text-stone-600 bg-stone-500/10 dark:text-stone-300",
	text: "text-emerald-600 bg-emerald-500/10 dark:text-emerald-400",
	other: "text-muted-foreground bg-muted"
};
/** The icon for a kind, in a tinted square. */
function FileKindIcon({ kind, className }) {
	const Icon = ICONS[kind];
	return /* @__PURE__ */ jsx("span", {
		"aria-hidden": true,
		className: cn("grid size-8 shrink-0 place-items-center rounded-md", KIND_TINT[kind], className),
		children: /* @__PURE__ */ jsx(Icon, { className: "size-4" })
	});
}
/** A thumbnail for a local file: the image itself when it is one, else its kind icon. */
function FileThumb({ file, name, className }) {
	const kind = fileKind({
		name: file instanceof File ? file.name : name ?? "",
		type: file.type
	});
	const url = useObjectUrl(kind === "image" ? file : void 0);
	const [broken, setBroken] = useState();
	if (kind === "image" && url && broken !== url) return /* @__PURE__ */ jsx("img", {
		src: url,
		alt: "",
		onError: () => setBroken(url),
		className: cn("size-8 shrink-0 rounded-md object-cover ring-1 ring-border", className)
	});
	return /* @__PURE__ */ jsx(FileKindIcon, {
		kind,
		className
	});
}
//#endregion
export { FileKindIcon, FileThumb, KIND_TINT };
