//#region src/core/language.ts
/** Languages the kit highlights. */
const CODE_LANGUAGES = [
	"typescript",
	"javascript",
	"json",
	"css",
	"html",
	"markdown",
	"python",
	"sql",
	"go",
	"rust",
	"bash",
	"yaml",
	"plaintext"
];
/** Picker labels and the names / extensions that resolve to each language. */
const LANGUAGE_INFO = {
	typescript: {
		label: "TypeScript",
		aliases: ["ts", "tsx"],
		extensions: [
			"ts",
			"tsx",
			"mts",
			"cts"
		]
	},
	javascript: {
		label: "JavaScript",
		aliases: [
			"js",
			"jsx",
			"node"
		],
		extensions: [
			"js",
			"jsx",
			"mjs",
			"cjs"
		]
	},
	json: {
		label: "JSON",
		aliases: ["jsonc", "json5"],
		extensions: ["json", "jsonc"]
	},
	css: {
		label: "CSS",
		aliases: ["scss", "less"],
		extensions: ["css"]
	},
	html: {
		label: "HTML",
		aliases: [
			"xml",
			"svg",
			"vue"
		],
		extensions: [
			"html",
			"htm",
			"svg",
			"xml"
		]
	},
	markdown: {
		label: "Markdown",
		aliases: ["md", "mdx"],
		extensions: [
			"md",
			"mdx",
			"markdown"
		]
	},
	python: {
		label: "Python",
		aliases: ["py"],
		extensions: ["py"]
	},
	sql: {
		label: "SQL",
		aliases: [
			"postgres",
			"postgresql",
			"mysql",
			"sqlite"
		],
		extensions: ["sql"]
	},
	go: {
		label: "Go",
		aliases: ["golang"],
		extensions: ["go"]
	},
	rust: {
		label: "Rust",
		aliases: ["rs"],
		extensions: ["rs"]
	},
	bash: {
		label: "Shell",
		aliases: [
			"sh",
			"shell",
			"zsh",
			"console"
		],
		extensions: [
			"sh",
			"bash",
			"zsh"
		]
	},
	yaml: {
		label: "YAML",
		aliases: ["yml"],
		extensions: ["yaml", "yml"]
	},
	plaintext: {
		label: "Plain text",
		aliases: [
			"text",
			"txt",
			"plain"
		],
		extensions: ["txt"]
	}
};
/** Whether `value` is one of the kit's language ids. */
function isCodeLanguage(value) {
	return CODE_LANGUAGES.some((language) => language === value);
}
/** The language a fence name (```ts) or id names, case-insensitive; `plaintext` when unknown. */
function languageFromName(name) {
	const key = (name ?? "").trim().toLowerCase();
	if (isCodeLanguage(key)) return key;
	return CODE_LANGUAGES.find((language) => LANGUAGE_INFO[language].aliases.includes(key)) ?? "plaintext";
}
/** The language of a file by its extension (`src/app.tsx` → typescript); `plaintext` when unknown. */
function languageFromFilename(filename) {
	const base = filename.split(/[\\/]/).pop() ?? "";
	if (base.startsWith(".")) return base === ".env" || base.endsWith("rc") ? "bash" : "plaintext";
	const dot = base.lastIndexOf(".");
	if (dot <= 0) return "plaintext";
	const ext = base.slice(dot + 1).toLowerCase();
	return CODE_LANGUAGES.find((language) => LANGUAGE_INFO[language].extensions.includes(ext)) ?? "plaintext";
}
//#endregion
export { CODE_LANGUAGES, LANGUAGE_INFO, isCodeLanguage, languageFromFilename, languageFromName };
