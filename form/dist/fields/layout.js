import { FIELD_GAP_CLASS, resolveCols, resolveGap, resolveSpan } from "./layout-model.js";
import { jsx, jsxs } from "react/jsx-runtime";
import { clsx } from "clsx";
//#region src/fields/layout.tsx
/** Responsive form grid: `cols={{ base: 1, md: 2, lg: 3 }}` → reflows to one column on small screens. */
function FormGrid({ cols = 1, gap, className, children }) {
	return /* @__PURE__ */ jsx("div", {
		className: clsx("grid", gap === void 0 ? FIELD_GAP_CLASS : resolveGap(gap), resolveCols(cols), className),
		children
	});
}
/** A grid cell that can span multiple columns: `span={{ base: 'full', md: 1 }}`. */
function Cell({ span = 1, className, children }) {
	return /* @__PURE__ */ jsx("div", {
		className: clsx(resolveSpan(span), className),
		children
	});
}
/**
* Title of a group of fields (an address, a payment card): one step above a field label (semibold,
* with room below) so the group name never reads as another field's label sitting on top of it.
*/
const GROUP_TITLE_CLASS = "mb-2 block text-[13px] font-semibold text-foreground";
/**
* A titled form section. When `cols` is set, wraps its fields in a FormGrid.
* A flex column with `gap` (not `space-y`): fields inside `<When>` / `<Variant.Case>` sit in
* `display: contents` wrappers, and only `gap` spaces them (see ModelBranch).
*/
function Section({ title, description, cols, gap, className, children }) {
	return /* @__PURE__ */ jsxs("section", {
		className: clsx("flex flex-col", FIELD_GAP_CLASS, className),
		children: [title || description ? /* @__PURE__ */ jsxs("div", {
			className: "flex flex-col gap-1.5",
			children: [title ? /* @__PURE__ */ jsx("h3", {
				className: "border-b pb-1.5 text-[13px] font-semibold",
				children: title
			}) : null, description ? /* @__PURE__ */ jsx("p", {
				className: "text-[13px] text-muted-foreground",
				children: description
			}) : null]
		}) : null, cols ? /* @__PURE__ */ jsx(FormGrid, {
			cols,
			gap,
			children
		}) : children]
	});
}
//#endregion
export { Cell, FormGrid, GROUP_TITLE_CLASS, Section };
