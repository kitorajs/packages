import { DEVTOOLS_CORNERS, DEVTOOLS_EVENTS, DEVTOOLS_TARGET_ATTR, TIMELINE_LIMIT, appendTimeline, formatOp, modifierTrace, timelineText, traceCollision } from "./model.js";
import { Suspense, lazy } from "react";
import { jsx } from "react/jsx-runtime";
//#region src/devtools/index.tsx
const Panel = import.meta.env.DEV ? lazy(() => import("./panel.js")) : null;
/** The in-page drag inspector (targets, collisions, sensor state, modifier trace, timeline). Renders nothing in production. */
function DndDevtools(props) {
	if (Panel === null) return null;
	return /* @__PURE__ */ jsx(Suspense, {
		fallback: null,
		children: /* @__PURE__ */ jsx(Panel, { ...props })
	});
}
/** True when this build includes the inspector (a development build). */
const DND_DEVTOOLS_ENABLED = Panel !== null;
//#endregion
export { DEVTOOLS_CORNERS, DEVTOOLS_EVENTS, DEVTOOLS_TARGET_ATTR, DND_DEVTOOLS_ENABLED, DndDevtools, TIMELINE_LIMIT, appendTimeline, formatOp, modifierTrace, timelineText, traceCollision };
