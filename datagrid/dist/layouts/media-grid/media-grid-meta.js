import { jsx, jsxs } from "react/jsx-runtime";
//#region src/layouts/media-grid/media-grid-meta.tsx
/** The media grid card's default title and subtitle under the thumb; renders nothing when both are empty. Replace it with `options.Meta`. */
function MediaGridMeta({ title, subtitle }) {
	if (!title && !subtitle) return null;
	return /* @__PURE__ */ jsxs("div", {
		className: "px-2 py-1.5",
		children: [title ? /* @__PURE__ */ jsx("div", {
			className: "truncate text-[12.5px] font-medium text-foreground",
			children: title
		}) : null, subtitle ? /* @__PURE__ */ jsx("div", {
			className: "truncate text-[11px] text-muted-foreground",
			children: subtitle
		}) : null]
	});
}
//#endregion
export { MediaGridMeta };
