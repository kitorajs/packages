"use client";
import { paletteFor } from "../palette.js";
import * as React from "react";
import { cn } from "@kitora/ui/utils";
import { jsx, jsxs } from "react/jsx-runtime";
//#region src/ui/group-label.tsx
/**
* <TabsterGroupLabel> — colored name chip rendered in front of every
* group's tab strip. Pass via `<Tabster groupHeaderPrefix={...}>`.
*
* Use `createTabsterGroupLabel(store)` to bind a `TabsterGroupNamesStore`
* to the component before handing it to Tabster. This indirection
* exists because `groupHeaderPrefix` is a single component type — it
* can't carry the store as a prop from the outside.
*/
/**
* Returns a component bound to the given names store. Wire as
* Tabster's `groupHeaderPrefix`.
*/
function createTabsterGroupLabel(store, options = {}) {
	const fallback = options.fallback ?? "id";
	const Label = ({ api }) => {
		const [, force] = React.useReducer((n) => n + 1, 0);
		React.useEffect(() => store.subscribe(force), []);
		const display = store.getName(api.id) ?? (fallback === "id" ? api.id : "");
		if (!display) return null;
		const palette = paletteFor(api.id);
		return /* @__PURE__ */ jsxs("span", {
			className: cn("mx-1.5 my-1 inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-[10px] font-medium ring-1", palette.chip, options.className),
			children: [/* @__PURE__ */ jsx("span", { className: cn("size-1.5 rounded-full", palette.dot) }), display]
		});
	};
	Label.displayName = "TabsterGroupLabel";
	return Label;
}
//#endregion
export { createTabsterGroupLabel };
