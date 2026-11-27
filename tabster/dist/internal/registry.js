import { LIFECYCLE_OF } from "./panel-ops.js";
import { TabsterPanelProvider } from "../panel-context.js";
import { TabsterPanelErrorBoundary } from "../panel-error-boundary.js";
import * as React from "react";
import { jsx } from "react/jsx-runtime";
//#region src/internal/registry.tsx
/**
* Tabster internal — Tabster's panel map as the dock's registry.
*/
/**
* The dock's registry for Tabster's panel map: each entry renders the
* caller's component inside Tabster's panel context, its error boundary
* (with the caller's `panelErrorFallback`) and `<Suspense>` (with
* `panelFallback`), so `React.lazy` entries just work. The registry's
* lifecycle is the default renderer's; a spec's `renderer` overrides it per panel.
*/
function buildRegistry(panels, defaultRenderer, fallback, errorFallback) {
	const lifecycle = LIFECYCLE_OF[defaultRenderer ?? "onlyWhenVisible"];
	const out = {};
	for (const [key, Entry] of Object.entries(panels)) out[key] = {
		lifecycle,
		component: (props) => /* @__PURE__ */ jsx(TabsterPanelProvider, {
			value: props,
			children: /* @__PURE__ */ jsx(TabsterPanelErrorBoundary, {
				panelId: props.id,
				fallback: errorFallback,
				children: /* @__PURE__ */ jsx(React.Suspense, {
					fallback,
					children: /* @__PURE__ */ jsx(Entry, { ...props })
				})
			})
		})
	};
	return out;
}
//#endregion
export { buildRegistry };
