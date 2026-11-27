//#region src/core/languages.ts
/** Languages with rules. Anything else (including `text`) renders plain. */
const CODE_LANGUAGES = [
	"ts",
	"tsx",
	"js",
	"jsx",
	"json",
	"css",
	"html",
	"bash",
	"python",
	"go",
	"rust",
	"sql",
	"yaml",
	"markdown",
	"diff",
	"text"
];
/** Common aliases a host may pass (a file extension, a fence name) → the canonical language. */
const LANGUAGE_ALIASES = {
	typescript: "ts",
	mts: "ts",
	cts: "ts",
	javascript: "js",
	mjs: "js",
	cjs: "js",
	sh: "bash",
	shell: "bash",
	zsh: "bash",
	console: "bash",
	py: "python",
	golang: "go",
	rs: "rust",
	md: "markdown",
	mdx: "markdown",
	yml: "yaml",
	patch: "diff",
	xml: "html",
	svg: "html",
	txt: "text",
	plaintext: "text"
};
function isCodeLanguage(value) {
	return CODE_LANGUAGES.includes(value);
}
/** Resolves a language name, alias or file name (`app.tsx`) to a known language; unknown → `text`. */
function resolveLanguage(nameOrFile) {
	if (!nameOrFile) return "text";
	const lower = nameOrFile.toLowerCase();
	const ext = lower.includes(".") ? lower.slice(lower.lastIndexOf(".") + 1) : lower;
	if (isCodeLanguage(ext)) return ext;
	return LANGUAGE_ALIASES[ext] ?? "text";
}
//#endregion
export { CODE_LANGUAGES, resolveLanguage };
