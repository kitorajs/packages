import { highlightLines } from "../core/highlight.js";
import { KINDS_THEME_NAME, SCOPE_KINDS, kindOfColor, kindsTheme } from "./kinds.js";
//#region src/shiki/index.ts
/** Shiki's own grammar for each kit language (plain text has none), one chunk each. */
const SHIKI_GRAMMARS = {
	ts: {
		name: "typescript",
		load: () => import("shiki/langs/typescript.mjs")
	},
	tsx: {
		name: "tsx",
		load: () => import("shiki/langs/tsx.mjs")
	},
	js: {
		name: "javascript",
		load: () => import("shiki/langs/javascript.mjs")
	},
	jsx: {
		name: "jsx",
		load: () => import("shiki/langs/jsx.mjs")
	},
	json: {
		name: "json",
		load: () => import("shiki/langs/json.mjs")
	},
	css: {
		name: "css",
		load: () => import("shiki/langs/css.mjs")
	},
	html: {
		name: "html",
		load: () => import("shiki/langs/html.mjs")
	},
	bash: {
		name: "shellscript",
		load: () => import("shiki/langs/shellscript.mjs")
	},
	python: {
		name: "python",
		load: () => import("shiki/langs/python.mjs")
	},
	go: {
		name: "go",
		load: () => import("shiki/langs/go.mjs")
	},
	rust: {
		name: "rust",
		load: () => import("shiki/langs/rust.mjs")
	},
	sql: {
		name: "sql",
		load: () => import("shiki/langs/sql.mjs")
	},
	yaml: {
		name: "yaml",
		load: () => import("shiki/langs/yaml.mjs")
	},
	markdown: {
		name: "markdown",
		load: () => import("shiki/langs/markdown.mjs")
	},
	diff: {
		name: "diff",
		load: () => import("shiki/langs/diff.mjs")
	},
	text: null
};
const defaultEngine = () => import("shiki/engine/javascript").then((m) => m.createJavaScriptRegexEngine({ forgiving: true }));
const isRecord = (value) => typeof value === "object" && value !== null;
/** A grammar registration (`{ name, scopeName, patterns, … }`), a list of them, or a getter of either: what `loadLanguage` takes. */
function isLanguageInput(value) {
	if (typeof value === "function") return true;
	const one = (item) => isRecord(item) && typeof item.name === "string" && typeof item.scopeName === "string";
	return Array.isArray(value) ? value.every(one) : one(value);
}
/** A regex engine: what `createHighlighterCore` takes as `engine`. */
function isRegexEngine(value) {
	return isRecord(value) && typeof value.createScanner === "function" && typeof value.createString === "function";
}
/** Strips one trailing newline, as the built-in highlighter does, so both answer the same lines. */
const trimTrailingNewline = (code) => code.endsWith("\n") ? code.slice(0, -1) : code;
/**
* Shiki behind the seam. Each call makes its own Shiki instance (created on first use, shared by every block that uses
* this highlighter), so make one per app, not per render.
*/
function shikiHighlighter(options = {}) {
	const grammars = {
		...SHIKI_GRAMMARS,
		...options.grammars
	};
	const fallback = options.fallback ?? highlightLines;
	let core = null;
	let coreLoad = null;
	const loaded = /* @__PURE__ */ new Set();
	const loading = /* @__PURE__ */ new Map();
	const createCore = () => {
		coreLoad ??= Promise.all([import("shiki/core"), (options.engine ?? defaultEngine)()]).then(async ([shiki, engine]) => {
			if (!isRegexEngine(engine)) throw new TypeError("shikiHighlighter: engine() must resolve a Shiki regex engine");
			const created = await shiki.createHighlighterCore({
				engine,
				themes: [kindsTheme()],
				langs: []
			});
			core = created;
			return created;
		});
		return coreLoad;
	};
	const ready = (language) => grammars[language] === null || core !== null && loaded.has(language);
	const loadOne = (language) => {
		const grammar = grammars[language];
		if (grammar === null || loaded.has(language)) return Promise.resolve();
		let pending = loading.get(language);
		if (!pending) {
			pending = Promise.all([createCore(), grammar.load()]).then(async ([shiki, mod]) => {
				if (!isLanguageInput(mod.default)) throw new TypeError(`shikiHighlighter: the grammar for ${language} is not a Shiki grammar`);
				await shiki.loadLanguage(mod.default);
				loaded.add(language);
			});
			pending.catch(() => loading.delete(language));
			loading.set(language, pending);
		}
		return pending;
	};
	/** Shiki's tokens for `code` as the seam's lines (only once `language` is ready). */
	const tokenize = (code, language) => {
		const grammar = grammars[language];
		if (grammar === null || core === null) return highlightLines(code, language);
		return core.codeToTokensBase(trimTrailingNewline(code), {
			lang: grammar.name,
			theme: KINDS_THEME_NAME
		}).map((line) => line.filter((token) => token.content.length > 0).map((token) => ({
			kind: kindOfColor(token.color),
			text: token.content
		})));
	};
	return {
		lazy: true,
		fallback,
		ready,
		load: async (...languages) => {
			await Promise.all(languages.map(loadOne));
		},
		highlight: (code, language) => ready(language) ? tokenize(code, language) : loadOne(language).then(() => tokenize(code, language))
	};
}
//#endregion
export { KINDS_THEME_NAME, SCOPE_KINDS, SHIKI_GRAMMARS, kindOfColor, kindsTheme, shikiHighlighter };
