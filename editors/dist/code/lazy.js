import { EditorShell } from "../shell/shell.js";
import { Suspense, lazy } from "react";
import { jsx } from "react/jsx-runtime";
//#region src/code/lazy.tsx
/** One CodeMirror line in the kit theme (12.5px × line-height 1.6) and the content's vertical padding (8px × 2). */
const LINE_PX = 20;
const CONTENT_PADDING_PX = 16;
const CodeEditorChunk = /* @__PURE__ */ lazy(() => import("./editor.js").then((m) => ({ default: m.CodeEditorPreset })));
/** `CodeEditor`, loaded on first render behind a shell the size of the document. */
function LazyCodeEditor(props) {
	const lines = (props.value ?? props.defaultValue ?? "").split("\n").length;
	const shell = /* @__PURE__ */ jsx(EditorShell, {
		kind: "code",
		header: props.header ?? props.filename !== void 0 ? "code" : false,
		statusBar: props.statusBar !== false,
		bodyStyle: {
			height: props.height ?? lines * LINE_PX + CONTENT_PADDING_PX,
			minHeight: props.minHeight,
			maxHeight: props.maxHeight
		},
		className: props.className
	});
	return /* @__PURE__ */ jsx(Suspense, {
		fallback: shell,
		children: /* @__PURE__ */ jsx(CodeEditorChunk, { ...props })
	});
}
//#endregion
export { LazyCodeEditor };
