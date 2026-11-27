import { jsx, jsxs } from "react/jsx-runtime";
//#region src/ui/icons.tsx
function Glyph({ children }) {
	return /* @__PURE__ */ jsx("svg", {
		viewBox: "0 0 10 10",
		fill: "none",
		stroke: "currentColor",
		strokeWidth: "1",
		"aria-hidden": "true",
		focusable: "false",
		children
	});
}
const MinimizeGlyph = () => /* @__PURE__ */ jsx(Glyph, { children: /* @__PURE__ */ jsx("path", { d: "M0 5.5h10" }) });
const MaximizeGlyph = () => /* @__PURE__ */ jsx(Glyph, { children: /* @__PURE__ */ jsx("rect", {
	x: "0.5",
	y: "0.5",
	width: "9",
	height: "9",
	rx: "1"
}) });
const RestoreGlyph = () => /* @__PURE__ */ jsxs(Glyph, { children: [/* @__PURE__ */ jsx("rect", {
	x: "0.5",
	y: "2.5",
	width: "7",
	height: "7",
	rx: "1"
}), /* @__PURE__ */ jsx("path", { d: "M2.5 2.5V1.5a1 1 0 0 1 1-1h5a1 1 0 0 1 1 1v5a1 1 0 0 1-1 1h-1" })] });
const CloseGlyph = () => /* @__PURE__ */ jsx(Glyph, { children: /* @__PURE__ */ jsx("path", { d: "M0.5 0.5l9 9M9.5 0.5l-9 9" }) });
/** The macOS green button's glyph: two diagonal arrowheads. */
const ZoomGlyph = () => /* @__PURE__ */ jsx("svg", {
	viewBox: "0 0 10 10",
	"aria-hidden": "true",
	focusable: "false",
	fill: "currentColor",
	children: /* @__PURE__ */ jsx("path", { d: "M2 2h4.2L2 6.2zM8 8H3.8L8 3.8z" })
});
const MacMinimizeGlyph = () => /* @__PURE__ */ jsx("svg", {
	viewBox: "0 0 10 10",
	"aria-hidden": "true",
	focusable: "false",
	stroke: "currentColor",
	strokeWidth: "1.4",
	children: /* @__PURE__ */ jsx("path", { d: "M1.5 5h7" })
});
const MacCloseGlyph = () => /* @__PURE__ */ jsx("svg", {
	viewBox: "0 0 10 10",
	"aria-hidden": "true",
	focusable: "false",
	stroke: "currentColor",
	strokeWidth: "1.3",
	children: /* @__PURE__ */ jsx("path", { d: "M2.2 2.2l5.6 5.6M7.8 2.2l-5.6 5.6" })
});
const FullscreenGlyph = () => /* @__PURE__ */ jsx(Glyph, { children: /* @__PURE__ */ jsx("path", { d: "M0.5 3.5v-3h3M6.5 0.5h3v3M9.5 6.5v3h-3M3.5 9.5h-3v-3" }) });
const CheckGlyph = () => /* @__PURE__ */ jsx("svg", {
	viewBox: "0 0 10 10",
	fill: "none",
	stroke: "currentColor",
	strokeWidth: "1.5",
	"aria-hidden": "true",
	focusable: "false",
	width: "10",
	height: "10",
	children: /* @__PURE__ */ jsx("path", { d: "M1.5 5.2l2.3 2.3 4.7-5" })
});
//#endregion
export { CheckGlyph, CloseGlyph, FullscreenGlyph, MacCloseGlyph, MacMinimizeGlyph, MaximizeGlyph, MinimizeGlyph, RestoreGlyph, ZoomGlyph };
