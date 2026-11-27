//#region src/core/highlight.ts
/** What a token is; the ui maps each kind to a colour token. `plain` is uncoloured text. */
const TOKEN_KINDS = [
	"plain",
	"comment",
	"keyword",
	"string",
	"number",
	"function",
	"type",
	"tag",
	"attr",
	"property",
	"operator",
	"punctuation",
	"variable",
	"inserted",
	"deleted"
];
const rule = (kind, source, flags = "") => ({
	kind,
	re: new RegExp(source, `y${flags}`)
});
const words = (list) => `\\b(?:${list.trim().split(/\s+/).join("|")})\\b`;
const JS_KEYWORDS = words(`
  abstract as async await break case catch class const continue debugger declare default delete do else enum export extends
  false finally for from function get if implements import in infer instanceof interface is keyof let namespace new null
  of private protected public readonly return satisfies set static super switch this throw true try type typeof undefined
  var void while with yield`);
const JS_COMMON = [
	rule("comment", String.raw`\/\/[^\n]*`),
	rule("comment", String.raw`\/\*[\s\S]*?(?:\*\/|$)`),
	rule("string", "`(?:\\\\[\\s\\S]|[^`\\\\])*`?"),
	rule("string", String.raw`"(?:\\.|[^"\\\n])*"?`),
	rule("string", String.raw`'(?:\\.|[^'\\\n])*'?`),
	rule("number", String.raw`\b(?:0x[\da-fA-F_]+|0b[01_]+|\d[\d_]*(?:\.\d[\d_]*)?(?:e[+-]?\d+)?n?)\b`),
	rule("keyword", JS_KEYWORDS),
	rule("type", String.raw`\b[A-Z][A-Za-z0-9_]*\b`),
	rule("function", String.raw`\b[a-zA-Z_$][\w$]*(?=\s*(?:<[^<>()]*>)?\()`),
	rule("property", String.raw`(?<=\.)[a-zA-Z_$][\w$]*`),
	rule("variable", String.raw`[a-zA-Z_$][\w$]*`),
	rule("operator", String.raw`=>|[=!<>]=?=?|&&|\|\||\?\?|\?\.|[+\-*/%&|^~?:]`),
	rule("punctuation", String.raw`[{}()[\];,.]`)
];
/** JSX: a tag opener/closer and attribute names before `=`, tried before the JS rules. */
const JSX_RULES = [rule("tag", String.raw`(?<=<\/?)[A-Za-z][\w.:-]*`), rule("attr", String.raw`(?<=\s)[a-zA-Z_:][\w:-]*(?==)`)];
const JSON_RULES = [
	rule("property", String.raw`"(?:\\.|[^"\\\n])*"(?=\s*:)`),
	rule("string", String.raw`"(?:\\.|[^"\\\n])*"?`),
	rule("number", String.raw`-?\b\d+(?:\.\d+)?(?:[eE][+-]?\d+)?\b`),
	rule("keyword", words("true false null")),
	rule("punctuation", String.raw`[{}[\],:]`)
];
const CSS_RULES = [
	rule("comment", String.raw`\/\*[\s\S]*?(?:\*\/|$)`),
	rule("string", String.raw`"(?:\\.|[^"\\\n])*"?|'(?:\\.|[^'\\\n])*'?`),
	rule("keyword", String.raw`@[\w-]+`),
	rule("property", String.raw`--?[a-zA-Z][\w-]*(?=\s*:)`),
	rule("number", String.raw`#[\da-fA-F]{3,8}\b|-?\b\d+(?:\.\d+)?(?:px|rem|em|%|vh|vw|ms|s|deg|fr)?\b`),
	rule("function", String.raw`[a-zA-Z-]+(?=\()`),
	rule("type", String.raw`[.#][a-zA-Z_][\w-]*`),
	rule("tag", String.raw`\b[a-z][\w-]*(?=[^{};]*\{)`),
	rule("punctuation", String.raw`[{}();:,]`)
];
const HTML_RULES = [
	rule("comment", String.raw`<!--[\s\S]*?(?:-->|$)`),
	rule("tag", String.raw`(?<=<\/?)[A-Za-z][\w:-]*`),
	rule("attr", String.raw`(?<=\s)[a-zA-Z_:@][\w:.-]*(?==|\s|\/?>)`),
	rule("string", String.raw`"[^"]*"?|'[^']*'?`),
	rule("punctuation", String.raw`<\/?|\/?>|=`)
];
const BASH_RULES = [
	rule("comment", String.raw`(?<![\w$])#[^\n]*`),
	rule("string", String.raw`"(?:\\.|[^"\\])*"?|'[^']*'?`),
	rule("variable", String.raw`\$\{[^}]*\}|\$[\w@#?*!$-]+`),
	rule("keyword", words("if then else elif fi for in do done while until case esac function return export local set unset source exit")),
	rule("function", String.raw`(?<=^|[|;&]\s*|\$\s|\n)[a-zA-Z_][\w.-]*`, "m"),
	rule("attr", String.raw`(?<=\s)--?[a-zA-Z][\w-]*`),
	rule("number", String.raw`\b\d+\b`),
	rule("operator", String.raw`&&|\|\||[|>&<;]`)
];
const PYTHON_RULES = [
	rule("comment", String.raw`#[^\n]*`),
	rule("string", String.raw`[rbfu]{0,2}(?:"""[\s\S]*?(?:"""|$)|'''[\s\S]*?(?:'''|$)|"(?:\\.|[^"\\\n])*"?|'(?:\\.|[^'\\\n])*'?)`, "i"),
	rule("keyword", words("and as assert async await break class continue def del elif else except False finally for from global if import in is lambda None nonlocal not or pass raise return True try while with yield self")),
	rule("attr", String.raw`@[\w.]+`),
	rule("number", String.raw`\b\d[\d_]*(?:\.\d+)?(?:e[+-]?\d+)?j?\b`),
	rule("type", String.raw`\b[A-Z][A-Za-z0-9_]*\b`),
	rule("function", String.raw`\b[a-zA-Z_]\w*(?=\s*\()`),
	rule("variable", String.raw`[a-zA-Z_]\w*`),
	rule("operator", String.raw`[=!<>]=?|[+\-*/%&|^~]|->`),
	rule("punctuation", String.raw`[{}()[\];,.:]`)
];
const GO_RULES = [
	rule("comment", String.raw`\/\/[^\n]*|\/\*[\s\S]*?(?:\*\/|$)`),
	rule("string", "`[^`]*`?"),
	rule("string", String.raw`"(?:\\.|[^"\\\n])*"?|'(?:\\.|[^'\\\n])*'?`),
	rule("keyword", words("break case chan const continue default defer else fallthrough for func go goto if import interface map package range return select struct switch type var nil true false iota")),
	rule("type", words("string int int8 int16 int32 int64 uint uint8 uint16 uint32 uint64 float32 float64 bool byte rune error any")),
	rule("number", String.raw`\b\d[\d_]*(?:\.\d+)?\b`),
	rule("type", String.raw`\b[A-Z][A-Za-z0-9_]*\b`),
	rule("function", String.raw`\b[a-zA-Z_]\w*(?=\s*\()`),
	rule("property", String.raw`(?<=\.)[a-zA-Z_]\w*`),
	rule("variable", String.raw`[a-zA-Z_]\w*`),
	rule("operator", String.raw`:=|<-|[=!<>]=?|&&|\|\||[+\-*/%&|^]`),
	rule("punctuation", String.raw`[{}()[\];,.:]`)
];
const RUST_RULES = [
	rule("comment", String.raw`\/\/[^\n]*|\/\*[\s\S]*?(?:\*\/|$)`),
	rule("string", String.raw`b?r#*"[\s\S]*?(?:"#*|$)`),
	rule("string", String.raw`b?"(?:\\.|[^"\\])*"?|b?'(?:\\.|[^'\\\n])'`),
	rule("type", String.raw`'[a-z_]\w*\b(?!')`),
	rule("keyword", words("as async await break const continue crate dyn else enum extern false fn for if impl in let loop match mod move mut pub ref return self Self static struct super trait true type unsafe use where while")),
	rule("type", words("i8 i16 i32 i64 i128 isize u8 u16 u32 u64 u128 usize f32 f64 bool char str")),
	rule("number", String.raw`\b(?:0x[\da-fA-F_]+|0b[01_]+|\d[\d_]*(?:\.\d[\d_]*)?(?:e[+-]?\d+)?)(?:[iu](?:8|16|32|64|128|size)|f32|f64)?\b`),
	rule("attr", String.raw`#!?\[[^\]\n]*\]`),
	rule("function", String.raw`\b[a-zA-Z_]\w*!`),
	rule("type", String.raw`\b[A-Z][A-Za-z0-9_]*\b`),
	rule("function", String.raw`\b[a-zA-Z_]\w*(?=\s*(?:::<[^<>]*>)?\()`),
	rule("property", String.raw`(?<=\.)[a-zA-Z_]\w*`),
	rule("variable", String.raw`[a-zA-Z_]\w*`),
	rule("operator", String.raw`=>|->|::|[=!<>]=?|&&|\|\||[+\-*/%&|^?]`),
	rule("punctuation", String.raw`[{}()[\];,.:]`)
];
const SQL_RULES = [
	rule("comment", String.raw`--[^\n]*|\/\*[\s\S]*?(?:\*\/|$)`),
	rule("string", String.raw`'(?:''|[^'])*'?`),
	rule("keyword", words("select from where and or not in is null as join left right inner outer on group by order having limit offset insert into values update set delete create table index primary key references distinct count sum avg min max with case when then else end asc desc union all returning"), "i"),
	rule("number", String.raw`\b\d+(?:\.\d+)?\b`),
	rule("number", words("true false"), "i"),
	rule("function", String.raw`\b[a-zA-Z_]\w*(?=\s*\()`),
	rule("operator", String.raw`[=<>!]=?|[+\-*/%]`),
	rule("punctuation", String.raw`[(),;.]`)
];
const YAML_RULES = [
	rule("comment", String.raw`#[^\n]*`),
	rule("property", String.raw`[\w.-]+(?=\s*:(?:\s|$))`, "m"),
	rule("string", String.raw`"(?:\\.|[^"\\\n])*"?|'[^'\n]*'?`),
	rule("keyword", words("true false null yes no on off")),
	rule("number", String.raw`-?\b\d+(?:\.\d+)?\b`),
	rule("punctuation", String.raw`[:\-[\]{},|>]`)
];
/** Markdown: line-level structure (headings, quotes, fences, list markers) and inline code, links and emphasis. */
const MARKDOWN_RULES = [
	rule("string", "^ {0,3}(`{3,}|~{3,})[^\\n]*\\n[\\s\\S]*?(?:^ {0,3}\\1[^\\n]*|$(?![\\s\\S]))", "m"),
	rule("keyword", String.raw`^ {0,3}#{1,6}(?=\s|$)[^\n]*`, "m"),
	rule("comment", String.raw`^ {0,3}>[^\n]*`, "m"),
	rule("punctuation", String.raw`^\s*(?:[-*+]|\d+[.)])(?=\s)`, "m"),
	rule("string", "`[^`\\n]+`"),
	rule("attr", String.raw`!?\[[^\]\n]*\]\([^)\n]*\)`),
	rule("type", String.raw`\*\*[^*\n]+\*\*|__[^_\n]+__`),
	rule("type", String.raw`(?<![\w*])\*[^*\s][^*\n]*\*|(?<!\w)_[^_\s][^_\n]*_(?!\w)`)
];
const RULES = {
	ts: JS_COMMON,
	js: JS_COMMON,
	tsx: [...JSX_RULES, ...JS_COMMON],
	jsx: [...JSX_RULES, ...JS_COMMON],
	json: JSON_RULES,
	css: CSS_RULES,
	html: HTML_RULES,
	bash: BASH_RULES,
	python: PYTHON_RULES,
	go: GO_RULES,
	rust: RUST_RULES,
	sql: SQL_RULES,
	yaml: YAML_RULES,
	markdown: MARKDOWN_RULES,
	diff: [],
	text: []
};
/** Tokenises `code` as one stream (so block comments and template strings may span lines). */
function tokenize(code, language) {
	const rules = RULES[language];
	if (rules.length === 0) return code ? [{
		kind: "plain",
		text: code
	}] : [];
	const out = [];
	let plain = "";
	let at = 0;
	while (at < code.length) {
		let matched = null;
		for (const { kind, re } of rules) {
			re.lastIndex = at;
			const m = re.exec(code);
			if (m && m[0].length > 0) {
				matched = {
					kind,
					text: m[0]
				};
				break;
			}
		}
		if (matched) {
			if (plain) out.push({
				kind: "plain",
				text: plain
			});
			plain = "";
			out.push(matched);
			at += matched.text.length;
		} else {
			plain += code[at];
			at += 1;
		}
	}
	if (plain) out.push({
		kind: "plain",
		text: plain
	});
	return out;
}
/** Splits a token stream at newlines into per-line token arrays (a token spanning lines is cut, its kind kept on each piece). */
function splitLines(tokens) {
	const lines = [[]];
	for (const token of tokens) token.text.split("\n").forEach((part, i) => {
		if (i > 0) lines.push([]);
		if (part) lines[lines.length - 1]?.push({
			kind: token.kind,
			text: part
		});
	});
	return lines;
}
/** A diff line's whole-line kind from its first character (`+` inserted, `-` deleted). */
function diffLines(code) {
	return code.split("\n").map((line) => {
		if (!line) return [];
		const head = line[0];
		return [{
			kind: head === "+" ? "inserted" : head === "-" ? "deleted" : head === "@" ? "keyword" : "plain",
			text: line
		}];
	});
}
/** `code` highlighted as `language`, one token array per line. A trailing newline does not add an empty last line. */
function highlightLines(code, language) {
	const trimmed = code.endsWith("\n") ? code.slice(0, -1) : code;
	if (language === "diff") return diffLines(trimmed);
	return splitLines(tokenize(trimmed, language));
}
const KIND_INDEX = /* @__PURE__ */ new Map(TOKEN_KINDS.map((kind, i) => [kind, i]));
/** Lines in transport form, for JSON: a server render's props, a build step's output. */
function packTokenLines(lines) {
	return lines.map((line) => line.map((token) => {
		const kind = KIND_INDEX.get(token.kind) ?? 0;
		if (token.className !== void 0) return [
			kind,
			token.text,
			token.className
		];
		return kind === 0 ? token.text : [kind, token.text];
	}));
}
/** Reads lines back from transport form; an unknown kind index reads as plain text. */
function unpackTokenLines(packed) {
	return packed.map((line) => line.map((token) => {
		if (typeof token === "string") return {
			kind: "plain",
			text: token
		};
		const kind = TOKEN_KINDS[token[0]] ?? "plain";
		return token.length === 3 ? {
			kind,
			text: token[1],
			className: token[2]
		} : {
			kind,
			text: token[1]
		};
	}));
}
//#endregion
export { TOKEN_KINDS, highlightLines, packTokenLines, splitLines, tokenize, unpackTokenLines };
