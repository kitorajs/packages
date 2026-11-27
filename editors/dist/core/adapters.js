//#region src/core/adapters.ts
/** Indentation the default JSON formatter uses. */
const JSON_INDENT = 2;
/** The default formatter: pretty-prints valid JSON, leaves everything else alone. */
const defaultFormatter = (code, language) => {
	if (language !== "json") return code;
	try {
		return `${JSON.stringify(JSON.parse(code), null, JSON_INDENT)}\n`;
	} catch {
		return code;
	}
};
/** The plain highlighter: the whole document as one uncoloured token. */
const plainHighlighter = (code) => [{
	text: code,
	className: null
}];
//#endregion
export { defaultFormatter, plainHighlighter };
