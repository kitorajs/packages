import { exportJSON, importJSON } from "./convert.js";
//#region src/core/adapters.ts
/** The default codec: the form engine's JSON definition (`toJSON` out, the `fromJSON` check in). */
function jsonCodec(options = {}) {
	const indent = options.indent ?? 2;
	return {
		label: "JSON",
		fileName: options.fileName ?? "form.json",
		mimeType: "application/json",
		encode(doc) {
			const out = exportJSON(doc);
			return {
				text: indent === 2 ? out.text : JSON.stringify(out.json, null, indent || void 0),
				warnings: out.nonSerializable.map((at) => `Not serializable: ${at}`)
			};
		},
		decode: importJSON
	};
}
/** The shared default instance. */
const JSON_CODEC = jsonCodec();
/** Storage in a variable: for tests, demos, and a page that saves to its own state. */
function memoryStorage(initial = null) {
	let saved = initial;
	return {
		load: () => saved,
		save: (text) => {
			saved = text;
		},
		peek: () => saved
	};
}
//#endregion
export { JSON_CODEC, jsonCodec, memoryStorage };
