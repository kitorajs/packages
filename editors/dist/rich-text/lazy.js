import { EditorShell } from "../shell/shell.js";
import { Suspense, lazy } from "react";
import { jsx } from "react/jsx-runtime";
//#region src/rich-text/lazy.tsx
const RichTextEditorChunk = /* @__PURE__ */ lazy(() => import("./editor.js").then((m) => ({ default: m.RichTextEditorPreset })));
/** `RichTextEditor`, loaded on first render behind a same-size shell. */
function LazyRichTextEditor(props) {
	const shell = /* @__PURE__ */ jsx(EditorShell, {
		kind: "rich-text",
		header: props.toolbar === false ? false : "toolbar",
		statusBar: props.statusBar !== false,
		bodyStyle: {
			minHeight: props.minHeight ?? 160,
			maxHeight: props.maxHeight
		},
		className: props.className
	});
	return /* @__PURE__ */ jsx(Suspense, {
		fallback: shell,
		children: /* @__PURE__ */ jsx(RichTextEditorChunk, { ...props })
	});
}
//#endregion
export { LazyRichTextEditor };
