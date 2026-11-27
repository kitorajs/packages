import { RECORD_KEYS, TIMELINE_LIMIT, countRenders, previewValue, recordDiff, timelineLine } from "./model.js";
import { Suspense, lazy } from "react";
import { jsx } from "react/jsx-runtime";
//#region src/devtools/index.tsx
const Panel = import.meta.env.DEV ? lazy(() => import("./panel.js")) : null;
/** The form inspector (state, events, validation trace, render counts, model JSON). Renders nothing in production. */
function FormDevtools(props) {
	if (Panel === null) return null;
	return /* @__PURE__ */ jsx(Suspense, {
		fallback: null,
		children: /* @__PURE__ */ jsx(Panel, { ...props })
	});
}
/** True when this build includes the inspector (a development build). */
const FORM_DEVTOOLS_ENABLED = Panel !== null;
//#endregion
export { FORM_DEVTOOLS_ENABLED, FormDevtools, RECORD_KEYS, TIMELINE_LIMIT, countRenders, previewValue, recordDiff, timelineLine };
