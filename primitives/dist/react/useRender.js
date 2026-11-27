"use client";
import { useRenderElement } from "./useRenderElement.js";
//#region src/react/useRender.ts
/** Render a part's element. See the file comment for the rules. */
function useRender(params) {
	return useRenderElement(params.defaultTagName ?? "div", params, params);
}
//#endregion
export { useRender };
