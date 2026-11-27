import { abortError } from "../core/adapter.js";
//#region src/dom/xhr.ts
function defaultParse(xhr) {
	try {
		const body = JSON.parse(xhr.responseText);
		if (typeof body !== "object" || body === null) return {};
		return {
			url: "url" in body && typeof body.url === "string" ? body.url : void 0,
			id: "id" in body && typeof body.id === "string" ? body.id : void 0
		};
	} catch {
		return {};
	}
}
/** A real HTTP adapter: `XMLHttpRequest` because `fetch` still has no upload progress. */
function createXhrAdapter(options) {
	return { upload(file, { signal, onProgress }) {
		return new Promise((resolve, reject) => {
			const xhr = new XMLHttpRequest();
			xhr.open(options.method ?? "POST", options.url);
			xhr.withCredentials = options.withCredentials ?? false;
			for (const [name, value] of Object.entries(options.headers ?? {})) xhr.setRequestHeader(name, value);
			xhr.upload.addEventListener("progress", (e) => onProgress({
				loaded: e.loaded,
				total: e.lengthComputable ? e.total : file.size
			}));
			xhr.addEventListener("load", () => {
				if (xhr.status >= 200 && xhr.status < 300) resolve((options.parse ?? defaultParse)(xhr));
				else reject(/* @__PURE__ */ new Error(`Upload failed: HTTP ${xhr.status}`));
			});
			xhr.addEventListener("error", () => reject(/* @__PURE__ */ new Error("Network error")));
			xhr.addEventListener("abort", () => reject(abortError()));
			signal.addEventListener("abort", () => xhr.abort(), { once: true });
			const body = new FormData();
			body.append(options.fieldName ?? "file", file, file.name);
			xhr.send(body);
		});
	} };
}
//#endregion
export { createXhrAdapter };
