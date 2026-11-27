import { seamLanguage, tokenClassName } from "../core/highlight-classes.js";
import { highlightLines, isPendingHighlight } from "@kitora/display/core";
import { Extension } from "@tiptap/core";
import { Plugin, PluginKey } from "@tiptap/pm/state";
import { Decoration, DecorationSet } from "@tiptap/pm/view";
//#region src/rich-text/code-highlight.ts
/** The plugin's key; a transaction carrying it (`true`) redecorates every block (an engine finished loading, or the highlighter changed). */
const codeHighlightKey = /*#__PURE__*/ new PluginKey("kitoraCodeHighlight");
/** The decorations for one block's lines, starting at `start` (the first character of its text). */
function lineDecorations(lines, start) {
	const out = [];
	let at = start;
	for (const line of lines) {
		for (const token of line) {
			const className = tokenClassName(token);
			if (className !== null && token.text.length > 0) out.push(Decoration.inline(at, at + token.text.length, { class: className }));
			at += token.text.length;
		}
		at += 1;
	}
	return out;
}
/**
* Decorations for every code block in `doc`. A block whose engine is still loading gets the fallback's lines now, and
* `onSettled` runs once its exact lines are available (the engine then answers at once on the next build).
*/
function decorate(doc, highlighter, onSettled) {
	const decorations = [];
	doc.descendants((node, pos) => {
		if (node.type.name !== "codeBlock") return true;
		const code = node.textContent;
		const language = seamLanguage(typeof node.attrs.language === "string" ? node.attrs.language : null);
		const result = highlighter.highlight(code, language);
		let lines;
		if (isPendingHighlight(result)) {
			lines = (highlighter.fallback ?? highlightLines)(code, language);
			result.then(onSettled, () => {});
		} else lines = result;
		decorations.push(...lineDecorations(lines, pos + 1));
		return false;
	});
	return DecorationSet.create(doc, decorations);
}
/** The extension: `highlighter()` is read on every rebuild, so a new highlighter in scope applies on the next redecoration. */
function codeHighlightExtension(highlighter) {
	return Extension.create({
		name: "kitoraCodeHighlight",
		addProseMirrorPlugins() {
			let view = null;
			let queued = false;
			const redecorate = () => {
				if (queued) return;
				queued = true;
				queueMicrotask(() => {
					queued = false;
					if (view && !view.isDestroyed) view.dispatch(view.state.tr.setMeta(codeHighlightKey, true));
				});
			};
			return [new Plugin({
				key: codeHighlightKey,
				state: {
					init: (_, state) => decorate(state.doc, highlighter(), redecorate),
					apply: (tr, previous) => tr.docChanged || tr.getMeta(codeHighlightKey) === true ? decorate(tr.doc, highlighter(), redecorate) : previous
				},
				view: (editorView) => {
					view = editorView;
					return { destroy: () => {
						view = null;
					} };
				},
				props: { decorations: (state) => codeHighlightKey.getState(state) }
			})];
		}
	});
}
//#endregion
export { codeHighlightExtension, codeHighlightKey };
