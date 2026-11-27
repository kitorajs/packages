import { TOKEN_KINDS } from "../core/highlight.js";
//#region src/shiki/kinds.ts
/** Scopes per kind. A more specific scope wins over a general one in another kind (`keyword.operator` beats `keyword`). */
const SCOPE_KINDS = {
	comment: [
		"comment",
		"punctuation.definition.comment",
		"markup.quote",
		"string.comment"
	],
	keyword: [
		"keyword",
		"storage",
		"storage.type",
		"storage.modifier",
		"keyword.operator.new",
		"keyword.operator.expression",
		"keyword.operator.logical.python",
		"keyword.operator.word",
		"variable.language",
		"markup.heading",
		"entity.name.section",
		"meta.diff.range",
		"meta.diff.header",
		"punctuation.definition.heading"
	],
	string: [
		"string",
		"string.template",
		"string.regexp",
		"punctuation.definition.string",
		"constant.character.escape",
		"markup.inline.raw",
		"markup.fenced_code",
		"markup.raw"
	],
	number: [
		"constant.numeric",
		"constant.language",
		"constant.other.color",
		"keyword.other.unit",
		"constant.character.numeric",
		"support.constant.property-value"
	],
	function: [
		"entity.name.function",
		"support.function",
		"meta.function-call.generic",
		"entity.name.function.macro",
		"support.function.builtin.shell",
		"entity.name.command"
	],
	type: [
		"entity.name.type",
		"entity.name.class",
		"entity.name.namespace",
		"entity.other.inherited-class",
		"support.type",
		"support.class",
		"storage.type.numeric.go",
		"storage.type.string.go",
		"storage.type.boolean.go",
		"storage.type.byte.go",
		"storage.type.error.go",
		"storage.type.rune.go",
		"storage.type.uintptr.go",
		"storage.type.primitive",
		"entity.other.attribute-name.class.css",
		"entity.other.attribute-name.id.css",
		"markup.bold",
		"markup.italic"
	],
	tag: ["entity.name.tag", "support.class.component"],
	attr: [
		"entity.other.attribute-name",
		"meta.decorator",
		"entity.name.function.decorator",
		"punctuation.decorator",
		"constant.other.option",
		"markup.underline.link",
		"string.other.link",
		"meta.attribute.rust"
	],
	property: [
		"variable.other.property",
		"variable.other.object.property",
		"support.variable.property",
		"meta.object-literal.key",
		"support.type.property-name",
		"entity.name.tag.yaml",
		"variable.other.member",
		"meta.property-name"
	],
	operator: [
		"keyword.operator",
		"keyword.operator.assignment",
		"keyword.operator.arithmetic",
		"keyword.operator.comparison",
		"keyword.operator.relational",
		"keyword.operator.type.annotation"
	],
	punctuation: [
		"punctuation",
		"meta.brace",
		"punctuation.separator",
		"punctuation.terminator",
		"punctuation.accessor",
		"punctuation.definition.tag",
		"punctuation.definition.list.begin.markdown",
		"punctuation.definition.block",
		"punctuation.section",
		"meta.delimiter"
	],
	variable: [
		"variable",
		"variable.parameter",
		"variable.other",
		"variable.other.readwrite",
		"variable.other.normal.shell",
		"support.variable"
	],
	inserted: ["markup.inserted", "punctuation.definition.inserted"],
	deleted: ["markup.deleted", "punctuation.definition.deleted"]
};
/** The sentinel colour of each kind (`#000000` is plain, so a token no rule matches reads as plain). */
const SENTINEL = Object.fromEntries(TOKEN_KINDS.map((kind, i) => [kind, `#0000${i.toString(16).padStart(2, "0")}`]));
/** Sentinel colour → kind (upper and lower case: an engine may normalise either way). */
const KIND_OF = /* @__PURE__ */ new Map(TOKEN_KINDS.flatMap((kind) => [[SENTINEL[kind], kind], [SENTINEL[kind].toUpperCase(), kind]]));
/** The kind a Shiki token's colour stands for; plain for anything else. */
function kindOfColor(color) {
	return color && KIND_OF.get(color) || "plain";
}
/** The theme's name, as Shiki registers it. */
const KINDS_THEME_NAME = "kitora-kinds";
/** The Shiki theme (a plain TextMate theme object) that paints each kind's scopes in that kind's sentinel. */
function kindsTheme() {
	return {
		name: KINDS_THEME_NAME,
		type: "light",
		colors: {
			"editor.foreground": SENTINEL.plain,
			"editor.background": "#ffffff"
		},
		fg: SENTINEL.plain,
		bg: "#ffffff",
		settings: [{ settings: {
			foreground: SENTINEL.plain,
			background: "#ffffff"
		} }, ...Object.entries(SCOPE_KINDS).map(([kind, scope]) => ({
			scope: [...scope],
			settings: { foreground: SENTINEL[kind] }
		}))]
	};
}
//#endregion
export { KINDS_THEME_NAME, SCOPE_KINDS, kindOfColor, kindsTheme };
